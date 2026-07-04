import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { MMKV_KEYS } from '@constants/index';
import { createMmkvStorage } from './createMMKVStorage';

export interface DiscoveryFilters {
  ageRange: { min: number; max: number };
  heightRange: { min: number; max: number };
  religions: string[];
  castes: string[];
  motherTongues: string[];
  maritalStatuses: string[];
  educations: string[];
  professions: string[];
  incomeRange: { min: number; max: number };
  manglikStatus: 'any' | 'yes' | 'no' | 'partial';
  diet: string[];
  onlyVerified: boolean;
  onlyWithPhotos: boolean;
  nearMeEnabled: boolean;
  nearMeRadiusKm: number;
  activeInLast30Days: boolean;
}

const DEFAULT: DiscoveryFilters = {
  ageRange: { min: 18, max: 45 }, heightRange: { min: 150, max: 200 },
  religions: [], castes: [], motherTongues: [], maritalStatuses: [], educations: [],
  professions: [], incomeRange: { min: 0, max: Infinity },
  manglikStatus: 'any', diet: [], onlyVerified: false, onlyWithPhotos: true,
  nearMeEnabled: false, nearMeRadiusKm: 50, activeInLast30Days: false,
};

function countActive(f: DiscoveryFilters): number {
  let n = 0;
  if (f.ageRange.min !== 18 || f.ageRange.max !== 45) n++;
  if (f.heightRange.min !== 150 || f.heightRange.max !== 200) n++;
  if (f.religions.length > 0) n++;
  if (f.castes.length > 0) n++;
  if (f.motherTongues.length > 0) n++;
  if (f.maritalStatuses.length > 0) n++;
  if (f.educations.length > 0) n++;
  if (f.professions.length > 0) n++;
  if (f.manglikStatus !== 'any') n++;
  if (f.diet.length > 0) n++;
  if (f.onlyVerified) n++;
  if (f.nearMeEnabled) n++;
  if (f.activeInLast30Days) n++;
  return n;
}

interface State { filters: DiscoveryFilters; activeCount: number }
interface Actions {
  applyFilters: (f: DiscoveryFilters) => void;
  setFilter: <K extends keyof DiscoveryFilters>(k: K, v: DiscoveryFilters[K]) => void;
  resetFilters: () => void;
}

export const useDiscoveryFilterStore = create<State & Actions>()(
  devtools(
    persist(
      immer((set) => ({
        filters: DEFAULT, activeCount: 0,
        applyFilters: (f) => set((s) => { s.filters = f; s.activeCount = countActive(f); }),
        setFilter: (k, v) => set((s) => { (s.filters as Record<string, unknown>)[k] = v; s.activeCount = countActive(s.filters); }),
        resetFilters: () => set((s) => { s.filters = DEFAULT; s.activeCount = 0; }),
      })),
      { name: MMKV_KEYS.STORE_FILTERS, storage: createMmkvStorage(MMKV_KEYS.STORE_FILTERS) },
    ),
    { name: 'DiscoveryFilterStore', enabled: __DEV__ },
  ),
);
