import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import type { AppStateStatus } from 'react-native';
import remoteConfig from '@react-native-firebase/remote-config';

import { appStorage } from '@utils/storage';
import { MMKV_KEYS, INACTIVITY_TIMEOUT_DEFAULT_MS } from '@constants/index';
import { isDemoDataMode } from '@constants/apiMode';
import { performLogout } from '@api/logout';
import { useAuthStore } from '@store/authStore';
import { logger } from '@utils/logger';

const INTERVAL = 60_000;

export function useInactivityLogout(): void {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const appStateRef = useRef<AppStateStatus>('active');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const timeout = useCallback((): number => {
    try {
      const v = Number(remoteConfig().getValue('inactivity_timeout_ms').asString());
      return isNaN(v) || v <= 0 ? INACTIVITY_TIMEOUT_DEFAULT_MS : v;
    } catch { return INACTIVITY_TIMEOUT_DEFAULT_MS; }
  }, []);

  const recordActivity = useCallback(() => { appStorage.set(MMKV_KEYS.LAST_ACTIVE_TIMESTAMP, Date.now()); }, []);

  const check = useCallback(() => {
    if (isDemoDataMode || appStateRef.current !== 'active' || !isAuthenticated) return;
    const last = appStorage.getNumber(MMKV_KEYS.LAST_ACTIVE_TIMESTAMP) ?? Date.now();
    if (Date.now() - last >= timeout()) {
      logger.info('Inactivity timeout reached');
      void performLogout('inactivity');
    }
  }, [isAuthenticated, timeout]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s: AppStateStatus) => {
      appStateRef.current = s;
      if (s === 'active') { recordActivity(); check(); }
    });
    return () => sub.remove();
  }, [recordActivity, check]);

  useEffect(() => {
    if (!isAuthenticated || isDemoDataMode) return;
    recordActivity();
    intervalRef.current = setInterval(check, INTERVAL);
    return () => { if (intervalRef.current !== null) clearInterval(intervalRef.current); };
  }, [isAuthenticated, check, recordActivity]);
}
