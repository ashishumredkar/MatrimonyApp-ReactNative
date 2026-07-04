import { useEffect, useState } from 'react';

import { MMKV_KEYS } from '@constants/index';
import { isDemoDataMode } from '@constants/apiMode';
import { seedDemoData } from '@data/seedDemoData';
import { useAuthStore } from '@store/authStore';
import { queryClient } from '@utils/providers/queryClient';
import { appStorage } from '@utils/storage';
import { logger } from '@utils/logger';
import { tokenStorage } from '@api/tokenStorage';

const DEMO_AUTH_FLOW_KEY = 'app.demoAuthFlowV1';

/**
 * Seeds the React Query cache with demo fixtures after Zustand rehydration.
 * Does not auto-login — user goes through Login → OTP → Onboarding in demo mode.
 */
export function useDemoBootstrap(): boolean {
  const [ready, setReady] = useState(!isDemoDataMode);

  useEffect(() => {
    if (!isDemoDataMode) {
      setReady(true);
      return;
    }

    const finish = () => {
      // One-time reset for older builds that auto-logged in and skipped the login screen.
      if (!appStorage.getBoolean(DEMO_AUTH_FLOW_KEY)) {
        useAuthStore.getState().logout();
        tokenStorage.clearTokens();
        appStorage.delete(MMKV_KEYS.LAST_ACTIVE_TIMESTAMP);
        appStorage.set(DEMO_AUTH_FLOW_KEY, true);
      }

      seedDemoData(queryClient);
      logger.info('Demo mode active — using in-app fixtures (no API)');
      setReady(true);
    };

    if (useAuthStore.persist.hasHydrated()) {
      finish();
      return;
    }

    return useAuthStore.persist.onFinishHydration(finish);
  }, []);

  return ready;
}
