import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { MMKV_KEYS } from '@constants/index';
import { createMmkvStorage } from './createMMKVStorage';

interface State { drafts: Record<string, string> }
interface Actions {
  setDraft: (matchId: string, text: string) => void;
  clearDraft: (matchId: string) => void;
  clearAllDrafts: () => void;
}

export const useChatDraftStore = create<State & Actions>()(
  devtools(
    persist(
      immer((set) => ({
        drafts: {},
        setDraft: (id, text) => set((s) => { if (text.length === 0) { delete s.drafts[id]; } else { s.drafts[id] = text; } }),
        clearDraft: (id) => set((s) => { delete s.drafts[id]; }),
        clearAllDrafts: () => set((s) => { s.drafts = {}; }),
      })),
      { name: MMKV_KEYS.STORE_CHAT_DRAFTS, storage: createMmkvStorage(MMKV_KEYS.STORE_CHAT_DRAFTS) },
    ),
    { name: 'ChatDraftStore', enabled: __DEV__ },
  ),
);
