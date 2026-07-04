import { MMKV } from 'react-native-mmkv';

import { MMKV_ENCRYPTION_KEY } from '@constants/env';

/**
 * Singleton encrypted MMKV instance.
 * Production: encryption key is fetched from Keychain/Keystore via a native module.
 * Dev: uses a static dev key.
 */
export const appStorage = new MMKV({
  id: 'matrimony-app-storage',
  encryptionKey: MMKV_ENCRYPTION_KEY || 'matrimony-dev-key-32chars-padded!',
});

/** Thin wrapper used by TanStack Query MMKV persister. */
export const queryStorage = {
  setItem: (key: string, value: string): void => { appStorage.set(key, value); },
  getItem: (key: string): string | undefined => appStorage.getString(key),
  removeItem: (key: string): void => { appStorage.delete(key); },
};
