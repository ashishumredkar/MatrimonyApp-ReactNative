/**
 * useChatSocket — real-time chat hook.
 *
 * Behaviour:
 *  - __DEV__ (demo mode): seeds from DEMO_CHAT_MESSAGES, simulates a bot reply
 *    ~1-2 s after every message the user sends. No real WS connection is made.
 *  - Production: subscribes to the global chatWsService singleton, filters
 *    events by matchId, and calls sendMessage() over the WS.
 *
 * The hook is intentionally side-effect-free with respect to the service in
 * dev mode so that demo data is never mutated or lost.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

import { getMatchMessages } from '@api/messageApi';
import { isDemoDataMode } from '@constants/apiMode';
import { chatWsService } from '@services/chatWebSocketService';
import type { WsStatus } from '@services/chatWebSocketService';
import { DEMO_CHAT_MESSAGES } from '@data/matches.demo';
import { useAuthStore } from '@store/authStore';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string;
  text: string;
  sentByMe: boolean;
  createdAt: string;
}

// ─── Demo bot replies ─────────────────────────────────────────────────────────

const DEMO_REPLIES: Record<string, string[]> = {
  match_001: [
    "I'll let you know when I'm free this weekend! 😊",
    'How has your day been?',
    "That's so lovely to hear! 🌸",
    'Tell me more about that!',
  ],
  match_002: [
    "Yes, definitely! Let's plan something 🙂",
    'Fashion week is coming up soon too!',
    "That's such a thoughtful thing to say.",
  ],
  match_003: [
    'Absolutely agree! Family first always 🙏',
    "That's wonderful to know about you.",
    'I feel the same way completely!',
  ],
};
const DEMO_REPLIES_DEFAULT = [
  'Interesting! Tell me more 😊',
  "That's wonderful! 🌟",
  'I completely agree.',
  'Ha, that made me smile 😄',
];

function pickDemoReply(matchId: string, index: number): string {
  const pool = DEMO_REPLIES[matchId] ?? DEMO_REPLIES_DEFAULT;
  return pool[index % pool.length] ?? DEMO_REPLIES_DEFAULT[0]!;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useChatSocket(matchId: string): {
  messages: ChatMessage[];
  sendMessage: (text: string) => void;
  status: WsStatus;
} {
  const demoSeed = (DEMO_CHAT_MESSAGES[matchId] ?? []) as ChatMessage[];

  const [messages, setMessages] = useState<ChatMessage[]>(
    isDemoDataMode ? demoSeed : [],
  );
  const [status, setStatus] = useState<WsStatus>(
    isDemoDataMode ? 'connected' : chatWsService.getStatus(),
  );

  const myUserId = useAuthStore((s) => s.user?.id);
  const replyIndexRef = useRef(0);

  // ─── Load history + wire WS when using local/production API ────────────────
  useEffect(() => {
    if (isDemoDataMode) return;

    void getMatchMessages(matchId).then((history) => {
      setMessages(
        history.map((m) => ({
          id: m.id,
          text: m.body,
          sentByMe: m.senderId === myUserId,
          createdAt: m.createdAt,
        })),
      );
    }).catch(() => { /* empty history */ });

    const unsubStatus = chatWsService.onStatus(setStatus);

    const unsubMsg = chatWsService.onMessage((msg) => {
      if (msg.matchId !== matchId) return;
      setMessages((prev) => [
        ...prev,
        {
          id: msg.id,
          text: msg.text,
          sentByMe: msg.senderId === myUserId,
          createdAt: msg.createdAt,
        },
      ]);
    });

    chatWsService.connect();

    return () => {
      unsubStatus();
      unsubMsg();
    };
  }, [matchId, myUserId]);

  // ─── Send ────────────────────────────────────────────────────────────────────
  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (trimmed.length === 0) return;

      const tempId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const outgoing: ChatMessage = {
        id: tempId,
        text: trimmed,
        sentByMe: true,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, outgoing]);

      if (isDemoDataMode) {
        // Simulate a natural-feeling reply delay in demo mode.
        const delay = 1000 + Math.random() * 800;
        const idx = replyIndexRef.current;
        replyIndexRef.current += 1;

        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            {
              id: `bot_${Date.now()}`,
              text: pickDemoReply(matchId, idx),
              sentByMe: false,
              createdAt: new Date().toISOString(),
            },
          ]);
        }, delay);
      } else {
        chatWsService.sendMessage(matchId, trimmed, tempId);
      }
    },
    [matchId],
  );

  return { messages, sendMessage, status };
}
