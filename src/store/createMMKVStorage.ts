import { createJSONStorage } from 'zustand/middleware';
import { appStorage } from '@utils/storage';

/**
 * Creates a Zustand v5 persist storage adapter backed by MMKV.
 * Zustand v5 `persist` passes StorageValue<T> objects to `setItem`, not raw
 * strings. `createJSONStorage` handles JSON serialisation so MMKV only ever
 * receives primitive string values.
 */
export function createMmkvStorage(storageKey: string) {
  return createJSONStorage(() => ({
    getItem: (_name: string): string | null => appStorage.getString(storageKey) ?? null,
    setItem: (_name: string, value: string): void => { appStorage.set(storageKey, value); },
    removeItem: (_name: string): void => { appStorage.delete(storageKey); },
  }));
}
