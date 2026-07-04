import messaging from '@react-native-firebase/messaging';
import FastImage from 'react-native-fast-image';

import { tokenStorage } from './tokenStorage';
import { appStorage } from '@utils/storage';
import { logger } from '@utils/logger';
import { MMKV_KEYS } from '@constants/index';
import { useAuthStore } from '@store/authStore';
import { useSubscriptionStore } from '@store/subscriptionStore';
import { useDiscoveryFilterStore } from '@store/discoveryFilterStore';
import { usePendingMutationStore } from '@store/pendingMutationStore';
import { useChatDraftStore } from '@store/chatDraftStore';
import { useNotificationStore } from '@store/notificationStore';

export type LogoutReason = 'manual' | '401_after_refresh' | 'account_suspended' | 'session_revoked' | 'inactivity' | 'tampered_jwt';

/** Central logout — tears down all state layers in the correct order. */
export async function performLogout(reason: LogoutReason = 'manual'): Promise<void> {
  logger.info('Logout', { reason });

  // 1. Deregister FCM
  try { await messaging().deleteToken(); } catch (e) { logger.warn('FCM deregister failed', { e }); }

  // 2. Clear MMKV tokens
  tokenStorage.clearTokens();
  appStorage.delete(MMKV_KEYS.LAST_ACTIVE_TIMESTAMP);

  // 3. Clear React Query cache (lazy import to avoid circular deps)
  const { queryClient } = await import('@utils/providers/queryClient');
  queryClient.clear();

  // 4. Reset all Zustand stores
  useAuthStore.getState().logout();
  useSubscriptionStore.getState().resetToFree();
  useDiscoveryFilterStore.getState().resetFilters();
  usePendingMutationStore.getState().clearAll();
  useChatDraftStore.getState().clearAllDrafts();
  useNotificationStore.getState().markAllRead();

  // 5. Clear FastImage caches
  FastImage.clearMemoryCache();
}
