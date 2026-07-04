/** All MMKV storage keys — single source of truth to prevent typos and collisions. */
export const MMKV_KEYS = {
  // Auth tokens (encrypted in MMKV)
  ACCESS_TOKEN: 'auth.accessToken',
  REFRESH_TOKEN: 'auth.refreshToken',
  TOKEN_EXPIRY: 'auth.tokenExpiry',
  REFRESH_EXPIRY: 'auth.refreshExpiry',

  // App preferences
  APP_LANGUAGE: 'app.language',
  COLOR_SCHEME: 'app.colorScheme',
  FONT_SIZE: 'app.fontSize',
  FIRST_LAUNCH: 'app.firstLaunch',
  LANGUAGE_PROMPT_SHOWN: 'app.languagePromptShown',

  // Session
  LAST_ACTIVE_TIMESTAMP: 'session.lastActive',

  // React Query offline cache
  REACT_QUERY_CACHE: 'rq.cache',

  // Zustand persisted stores
  STORE_AUTH: 'store.auth',
  STORE_THEME: 'store.theme',
  STORE_FILTERS: 'store.filters',
  STORE_SUBSCRIPTION: 'store.subscription',
  STORE_PENDING_MUTATIONS: 'store.pendingMutations',
  STORE_CHAT_DRAFTS: 'store.chatDrafts',
  STORE_ONBOARDING: 'store.onboarding',
  STORE_SECURITY: 'store.security',
} as const;

export type MmkvKey = (typeof MMKV_KEYS)[keyof typeof MMKV_KEYS];
