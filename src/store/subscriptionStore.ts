import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { MMKV_KEYS } from '@constants/index';
import { createMmkvStorage } from './createMMKVStorage';

export type SubscriptionTier = 'free' | 'gold' | 'platinum' | 'diamond';

export interface Entitlements {
  canSendUnlimitedInterests: boolean;
  canViewContacts: boolean;
  canMessageAnyone: boolean;
  canSeeWhoViewedMe: boolean;
  canUseAdvancedFilters: boolean;
  canBoostProfile: boolean;
  maxFreeInterests: number;
  canViewBlurredPhotos: boolean;
  superLikesPerDay: number;
}

const FREE: Entitlements = { canSendUnlimitedInterests: false, canViewContacts: false, canMessageAnyone: false, canSeeWhoViewedMe: false, canUseAdvancedFilters: false, canBoostProfile: false, maxFreeInterests: 5, canViewBlurredPhotos: false, superLikesPerDay: 0 };
const GOLD: Entitlements = { ...FREE, canSendUnlimitedInterests: true, canViewContacts: true, canSeeWhoViewedMe: true, canUseAdvancedFilters: true, maxFreeInterests: Infinity, canViewBlurredPhotos: true, superLikesPerDay: 5 };
const PLATINUM: Entitlements = { ...GOLD, canMessageAnyone: true, canBoostProfile: true, superLikesPerDay: 10 };
const DIAMOND: Entitlements = { ...PLATINUM, superLikesPerDay: Infinity };

export const TIER_ENTITLEMENTS: Record<SubscriptionTier, Entitlements> = { free: FREE, gold: GOLD, platinum: PLATINUM, diamond: DIAMOND };

interface SubscriptionState {
  tier: SubscriptionTier;
  entitlements: Entitlements;
  expiryDate: string | null;
  planId: string | null;
  freeInterestsUsed: number;
}

interface SubscriptionActions {
  setSubscription: (tier: SubscriptionTier, expiryDate: string, planId: string) => void;
  resetToFree: () => void;
  incrementFreeInterestUsed: () => void;
}

export const useSubscriptionStore = create<SubscriptionState & SubscriptionActions>()(
  devtools(
    persist(
      immer((set) => ({
        tier: 'free', entitlements: FREE, expiryDate: null, planId: null, freeInterestsUsed: 0,
        setSubscription: (tier, expiryDate, planId) => set((s) => { s.tier = tier; s.entitlements = TIER_ENTITLEMENTS[tier]; s.expiryDate = expiryDate; s.planId = planId; }),
        resetToFree: () => set((s) => { s.tier = 'free'; s.entitlements = FREE; s.expiryDate = null; s.planId = null; }),
        incrementFreeInterestUsed: () => set((s) => { s.freeInterestsUsed += 1; }),
      })),
      { name: MMKV_KEYS.STORE_SUBSCRIPTION, storage: createMmkvStorage(MMKV_KEYS.STORE_SUBSCRIPTION) },
    ),
    { name: 'SubscriptionStore', enabled: __DEV__ },
  ),
);
