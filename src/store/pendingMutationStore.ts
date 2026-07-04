import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { MMKV_KEYS } from '@constants/index';
import { createMmkvStorage } from './createMMKVStorage';

export interface PendingMutation {
  id: string;
  type: 'SEND_INTEREST' | 'ACCEPT_INTEREST' | 'DECLINE_INTEREST' | 'SHORTLIST' | 'REMOVE_SHORTLIST';
  payload: Record<string, unknown>;
  createdAt: number;
  retryCount: number;
}

interface State { queue: PendingMutation[] }
interface Actions {
  enqueue: (m: Omit<PendingMutation, 'createdAt' | 'retryCount'>) => void;
  dequeue: (id: string) => void;
  incrementRetry: (id: string) => void;
  clearAll: () => void;
}

export const usePendingMutationStore = create<State & Actions>()(
  devtools(
    persist(
      immer((set) => ({
        queue: [],
        enqueue: (m) => set((s) => { s.queue.push({ ...m, createdAt: Date.now(), retryCount: 0 }); }),
        dequeue: (id) => set((s) => { s.queue = s.queue.filter((m) => m.id !== id); }),
        incrementRetry: (id) => set((s) => { const m = s.queue.find((x) => x.id === id); if (m !== undefined) m.retryCount += 1; }),
        clearAll: () => set((s) => { s.queue = []; }),
      })),
      { name: MMKV_KEYS.STORE_PENDING_MUTATIONS, storage: createMmkvStorage(MMKV_KEYS.STORE_PENDING_MUTATIONS) },
    ),
    { name: 'PendingMutationStore', enabled: __DEV__ },
  ),
);
