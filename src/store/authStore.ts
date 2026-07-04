import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { MMKV_KEYS } from '@constants/index';
import { createMmkvStorage } from './createMMKVStorage';

export interface AuthUser {
  id: string;
  phone: string;
  email: string | null;
  displayName: string | null;
  photoUrl: string | null;
  isProfileComplete: boolean;
  profileId: string | null;
  firebaseUid: string;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  setUser: (user: AuthUser) => void;
  logout: () => void;
  setLoading: (v: boolean) => void;
  updateUser: (partial: Partial<AuthUser>) => void;
}

export type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      immer((set) => ({
        user: null,
        isAuthenticated: false,
        isLoading: false,

        setUser: (user) => set((s) => { s.user = user; s.isAuthenticated = true; s.isLoading = false; }),
        logout: () => set((s) => { s.user = null; s.isAuthenticated = false; s.isLoading = false; }),
        setLoading: (v) => set((s) => { s.isLoading = v; }),
        updateUser: (partial) => set((s) => { if (s.user !== null) Object.assign(s.user, partial); }),
      })),
      {
        name: MMKV_KEYS.STORE_AUTH,
        storage: createMmkvStorage(MMKV_KEYS.STORE_AUTH),
        partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }),
      },
    ),
    { name: 'AuthStore', enabled: __DEV__ },
  ),
);
