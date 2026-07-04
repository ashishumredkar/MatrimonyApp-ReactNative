export { MMKV_KEYS } from './mmkvKeys';
export type { MmkvKey } from './mmkvKeys';
export { queryKeys } from './queryKeys';

export const APP_VERSION = '1.0.0';
export const FREE_TIER_INTEREST_LIMIT = 5;
export const INACTIVITY_TIMEOUT_DEFAULT_MS = 30 * 60 * 1000;
export const TOKEN_REFRESH_BUFFER_MS = 60 * 1000;
export const IMAGE_CACHE_MAX_MB = 200;
export const MAX_PHOTOS = 10;
export const MIN_PHOTOS = 1;
export const DISCOVERY_PRELOAD_COUNT = 5;
export const TOAST_DURATION_MS = 3000;
export const NETWORK_BANNER_AUTO_DISMISS_MS = 3000;
export const DEEP_LINK_SCHEME = 'matrimonyapp';

export const QUERY_STALE_TIME = {
  LIST: 5 * 60 * 1000,
  PROFILE: 10 * 60 * 1000,
  STATIC: Infinity,
} as const;

export const QUERY_GC_TIME = 30 * 60 * 1000;
