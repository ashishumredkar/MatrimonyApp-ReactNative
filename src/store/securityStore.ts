import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { MMKV_KEYS } from '@constants/index';
import { createMmkvStorage } from './createMMKVStorage';

interface SecurityStore {
  biometricLockEnabled: boolean;
  setBiometricLockEnabled: (enabled: boolean) => void;
}

export const useSecurityStore = create<SecurityStore>()(
  devtools(
    persist(
      immer((set) => ({
        biometricLockEnabled: false,
        setBiometricLockEnabled: (enabled) =>
          set((s) => {
            s.biometricLockEnabled = enabled;
          }),
      })),
      {
        name: MMKV_KEYS.STORE_SECURITY,
        storage: createMmkvStorage(MMKV_KEYS.STORE_SECURITY),
      },
    ),
    { name: 'SecurityStore', enabled: __DEV__ },
  ),
);
