import { useCallback, useEffect, useRef, useState } from 'react';

import { authenticateWithBiometrics } from '@native/index';
import { useAuthStore } from '@store/authStore';
import { useSecurityStore } from '@store/securityStore';

import { useAppState } from './useAppState';

const UNLOCK_REASON = 'Unlock MatrimonyApp to continue';

export function useBiometricAppLock(): {
  isLocked: boolean;
  isUnlocking: boolean;
  unlock: () => Promise<boolean>;
} {
  const biometricLockEnabled = useSecurityStore((s) => s.biometricLockEnabled);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [isLocked, setIsLocked] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const wentToBackground = useRef(false);
  const authInFlight = useRef(false);

  useAppState({
    onBackground: () => {
      wentToBackground.current = true;
    },
    onForeground: () => {
      if (biometricLockEnabled && isAuthenticated && wentToBackground.current) {
        setIsLocked(true);
      }
    },
  });

  const unlock = useCallback(async (): Promise<boolean> => {
    if (authInFlight.current) return false;
    authInFlight.current = true;
    setIsUnlocking(true);
    try {
      const result = await authenticateWithBiometrics(UNLOCK_REASON);
      if (result.success) {
        setIsLocked(false);
        wentToBackground.current = false;
      }
      return result.success;
    } finally {
      authInFlight.current = false;
      setIsUnlocking(false);
    }
  }, []);

  useEffect(() => {
    if (isLocked) void unlock();
  }, [isLocked, unlock]);

  useEffect(() => {
    if (!biometricLockEnabled || !isAuthenticated) {
      setIsLocked(false);
      wentToBackground.current = false;
    }
  }, [biometricLockEnabled, isAuthenticated]);

  return { isLocked, isUnlocking, unlock };
}
