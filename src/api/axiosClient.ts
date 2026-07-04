import axios from 'axios';
import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';

import { APP_VERSION } from '@constants/index';
import { API_BASE_URL, API_TIMEOUT_MS, API_UPLOAD_TIMEOUT_MS } from '@constants/env';
import { tokenStorage } from './tokenStorage';
import { NetworkError, ApiError } from './errors';
import { logger } from '@utils/logger';

const BASE_URL = API_BASE_URL || 'https://api.matrimonyapp.com/v1';
const TIMEOUT = Number(API_TIMEOUT_MS || 15000);
const UPLOAD_TIMEOUT = Number(API_UPLOAD_TIMEOUT_MS || 30000);

/** Login/OTP routes must not send stale tokens or trigger session refresh. */
const PUBLIC_AUTH_PATHS = [
  '/auth/otp/send',
  '/auth/login/phone',
  '/auth/login/google',
  '/auth/login/apple',
] as const;

function isPublicAuthRequest(url: string | undefined): boolean {
  if (url == null) return false;
  return PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
}

let isRefreshing = false;
let reqId = 0;
type QueueItem = { resolve: (t: string) => void; reject: (e: unknown) => void };
let queue: QueueItem[] = [];

function flushQueue(error: unknown, token: string | null): void {
  queue.forEach((item) => { error !== null ? item.reject(error) : item.resolve(token as string); });
  queue = [];
}

async function refreshAccessToken(): Promise<string> {
  const rt = tokenStorage.getRefreshToken();
  if (rt === undefined || !tokenStorage.isRefreshTokenValid()) throw new Error('Refresh token expired');
  const res = await axios.post<{ accessToken: string; expiresAt: number }>(`${BASE_URL}/auth/refresh`, { refreshToken: rt }, { timeout: TIMEOUT });
  const { accessToken, expiresAt } = res.data;
  tokenStorage.saveTokens({ accessToken, refreshToken: rt, accessTokenExpiresAt: expiresAt, refreshTokenExpiresAt: tokenStorage.getRefreshTokenExpiry() });
  return accessToken;
}

function build(upload = false): AxiosInstance {
  const instance = axios.create({ baseURL: BASE_URL, timeout: upload ? UPLOAD_TIMEOUT : TIMEOUT, headers: { 'Content-Type': 'application/json', 'X-App-Version': APP_VERSION } });

  instance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    if (!isPublicAuthRequest(config.url)) {
      const token = tokenStorage.getAccessToken();
      if (token !== undefined) config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers['X-Request-ID'] = `req_${Date.now()}_${++reqId}`;
    return config;
  });

  instance.interceptors.response.use(
    (r) => r,
    async (error: AxiosError) => {
      const orig = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
      const status = error.response?.status;

      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) return Promise.reject(new NetworkError('Timeout', false, true));
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') return Promise.reject(new NetworkError('Offline', true, false));

      const data = error.response?.data as Record<string, unknown> | undefined;
      const code = (data?.['code'] as string | undefined) ?? 'UNKNOWN';
      const msg = (data?.['message'] as string | undefined) ?? error.message;

      if (status === 401 && !(orig._retry === true)) {
        if (isPublicAuthRequest(orig.url)) {
          return Promise.reject(new ApiError(msg, 401, code, false));
        }
        if (isRefreshing) {
          return new Promise<string>((resolve, reject) => { queue.push({ resolve, reject }); })
            .then((t) => { orig.headers.Authorization = `Bearer ${t}`; return instance(orig); })
            .catch((e: unknown) => Promise.reject(e));
        }
        orig._retry = true; isRefreshing = true;
        try {
          const t = await refreshAccessToken();
          flushQueue(null, t); orig.headers.Authorization = `Bearer ${t}`; return instance(orig);
        } catch (e) {
          flushQueue(e, null);
          const { performLogout } = await import('./logout');
          await performLogout('401_after_refresh');
          return Promise.reject(e);
        } finally { isRefreshing = false; }
      }

      if (status === 403) {
        if (code === 'ACCOUNT_SUSPENDED') {
          const { performLogout } = await import('./logout');
          await performLogout('account_suspended');
        }
        return Promise.reject(new ApiError(msg, 403, code, false));
      }
      if (status === 429) { logger.warn('Rate limited'); return Promise.reject(new ApiError(msg, 429, 'TOO_MANY_REQUESTS', true)); }
      if (status !== undefined && status >= 500) return Promise.reject(new ApiError(msg, status, code, true));
      return Promise.reject(new ApiError(msg, status ?? 0, code, false));
    },
  );
  return instance;
}

export const apiClient = build(false);
export const uploadClient = build(true);
