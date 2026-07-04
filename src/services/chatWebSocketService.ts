/**
 * chatWebSocketService — singleton that manages the real-time chat WebSocket.
 *
 * Responsibilities:
 *  - Open / close the connection, attached to the user's auth token.
 *  - Auto-reconnect with exponential back-off on unexpected closure.
 *  - Send periodic ping frames to keep the connection alive through proxies.
 *  - Fan out incoming messages to all registered subscribers.
 *
 * Demo / dev mode:
 *  - When `__DEV__` is true the service is completely inert; `connect()` and
 *    `sendMessage()` become no-ops. The `useChatSocket` hook handles demo
 *    simulation independently so demo data is never broken.
 */

import { tokenStorage } from '@api/tokenStorage';
import { WS_BASE_URL } from '@constants/env';
import { isDemoDataMode } from '@constants/apiMode';
import { logger } from '@utils/logger';

const WS_BASE = WS_BASE_URL || 'wss://api.matrimonyapp.com/v1';
const WS_ENDPOINT = `${WS_BASE}/ws/chat`;

const PING_INTERVAL_MS = 25_000;
const RECONNECT_BASE_MS = 1_000;
const RECONNECT_MAX_MS = 30_000;
const MAX_RECONNECT_ATTEMPTS = 10;

// ─── Public types ─────────────────────────────────────────────────────────────

export type WsStatus = 'idle' | 'connecting' | 'connected' | 'disconnected';

/** Shape of a chat message event delivered by the server. */
export interface IncomingChatMessage {
  type: 'message';
  id: string;
  matchId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

type WsServerEvent =
  | IncomingChatMessage
  | { type: 'auth_ok' }
  | { type: 'pong' }
  | { type: 'ack'; id: string }
  | { type: 'error'; code: string; message?: string };

type MessageCallback = (msg: IncomingChatMessage) => void;
type StatusCallback = (status: WsStatus) => void;

// ─── Service class ────────────────────────────────────────────────────────────

class ChatWebSocketService {
  private ws: WebSocket | null = null;
  private _status: WsStatus = 'idle';
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempts = 0;
  private shouldReconnect = false;

  private readonly messageListeners = new Set<MessageCallback>();
  private readonly statusListeners = new Set<StatusCallback>();

  // ─── Public API ────────────────────────────────────────────────────────────

  /** Open the connection. No-op in demo-data mode. */
  connect(): void {
    if (isDemoDataMode) return;
    if (this._status === 'connecting' || this._status === 'connected') return;

    const token = tokenStorage.getAccessToken();
    if (!token) {
      logger.warn('[ChatWS] No access token — skipping connect');
      return;
    }

    this.shouldReconnect = true;
    this.reconnectAttempts = 0;
    this._open(token);
  }

  /** Cleanly close the connection and suppress auto-reconnect. */
  disconnect(): void {
    if (isDemoDataMode) return;
    this.shouldReconnect = false;
    this._stopPing();
    this._clearReconnectTimer();
    if (this.ws !== null) {
      this.ws.onclose = null; // prevent onclose firing the reconnect path
      this.ws.close(1000, 'user_logout');
      this.ws = null;
    }
    this._setStatus('idle');
  }

  /**
   * Send a chat message frame over the socket.
   * `tempId` is the client-generated ID so the server can ack it.
   */
  sendMessage(matchId: string, text: string, tempId: string): void {
    if (isDemoDataMode) return;
    if (this.ws?.readyState !== WebSocket.OPEN) {
      logger.warn('[ChatWS] Cannot send — socket not open');
      return;
    }
    this.ws.send(JSON.stringify({ type: 'message', matchId, text, id: tempId }));
  }

  getStatus(): WsStatus {
    return this._status;
  }

  /** Subscribe to incoming chat messages. Returns an unsubscribe function. */
  onMessage(cb: MessageCallback): () => void {
    this.messageListeners.add(cb);
    return () => { this.messageListeners.delete(cb); };
  }

  /** Subscribe to connection status changes. Returns an unsubscribe function. */
  onStatus(cb: StatusCallback): () => void {
    this.statusListeners.add(cb);
    return () => { this.statusListeners.delete(cb); };
  }

  // ─── Internal helpers ───────────────────────────────────────────────────────

  private _open(token: string): void {
    this._setStatus('connecting');
    // Security: do NOT pass the JWT as a URL query parameter.
    // Query strings appear in server access logs, proxy logs, browser history,
    // and Referer headers. Instead, we connect with no credentials in the URL
    // and send the token in the first WebSocket message frame after the
    // connection is established (see onopen below).
    const ws = new WebSocket(WS_ENDPOINT);
    this.ws = ws;

    ws.onopen = () => {
      logger.info('[ChatWS] Connected — sending auth frame');
      // Send the auth handshake as the very first frame.
      ws.send(JSON.stringify({ type: 'auth', token }));
      // Status remains 'connecting' until the server responds with auth_ok.
    };

    ws.onmessage = (e: MessageEvent<string>) => {
      try {
        const event = JSON.parse(e.data) as WsServerEvent;
        if (event.type === 'auth_ok') {
          // Auth handshake complete — now the connection is fully usable.
          logger.info('[ChatWS] Authenticated');
          this.reconnectAttempts = 0;
          this._setStatus('connected');
          this._startPing();
        } else if (event.type === 'message') {
          this.messageListeners.forEach((cb) => { cb(event); });
        } else if (event.type === 'error') {
          logger.warn('[ChatWS] Server error frame', event.code, event.message);
        }
      } catch {
        logger.warn('[ChatWS] Unparseable frame', e.data);
      }
    };

    ws.onerror = () => {
      logger.error('[ChatWS] Socket error');
    };

    ws.onclose = (e: CloseEvent) => {
      logger.info(`[ChatWS] Closed (code=${e.code})`);
      this._stopPing();
      this.ws = null;
      this._setStatus('disconnected');
      if (this.shouldReconnect && this.reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
        this._scheduleReconnect();
      }
    };
  }

  private _scheduleReconnect(): void {
    const delay = Math.min(
      RECONNECT_BASE_MS * Math.pow(2, this.reconnectAttempts),
      RECONNECT_MAX_MS,
    );
    this.reconnectAttempts += 1;
    logger.info(`[ChatWS] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
    this.reconnectTimer = setTimeout(() => {
      const token = tokenStorage.getAccessToken();
      if (token !== undefined && this.shouldReconnect) {
        this._open(token);
      }
    }, delay);
  }

  private _startPing(): void {
    this._stopPing();
    this.pingTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, PING_INTERVAL_MS);
  }

  private _stopPing(): void {
    if (this.pingTimer !== null) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private _clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private _setStatus(s: WsStatus): void {
    this._status = s;
    this.statusListeners.forEach((cb) => { cb(s); });
  }
}

/** Application-wide singleton. Import this anywhere you need WS access. */
export const chatWsService = new ChatWebSocketService();
