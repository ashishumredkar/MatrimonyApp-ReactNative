import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { MMKV_KEYS } from '@constants/index';
import { createMmkvStorage } from './createMMKVStorage';

export interface OnboardingDraft {
  step1?: { firstName: string; lastName: string; dob: string; gender: 'male' | 'female' | 'other'; aboutMe?: string; heightCm: number; maritalStatus: string };
  step2?: { religion: string; caste?: string; motherTongue: string; manglikStatus: string };
  step3?: { highestQualification: string; employmentStatus: string; occupation?: string; annualIncome?: string; workLocation?: string };
  step4?: { fatherOccupation?: string; motherOccupation?: string; siblings?: number; familyType?: string; familyValues?: string };
  step5?: { diet: string; smoking: string; drinking: string; hobbies: string[]; languagesKnown: string[] };
  step6?: { partnerAgeMin: number; partnerAgeMax: number; partnerReligions: string[]; openToAllReligions: boolean; openToAllCastes: boolean };
  step7?: { photoUrls: string[]; profilePhotoUrl: string };
  step8?: { city: string; state: string; country: string; rashi?: string; nakshatra?: string };
  currentStep: number;
  completedSteps: number[];
}

interface State { draft: OnboardingDraft }
interface Actions {
  updateStep: <K extends keyof OnboardingDraft>(k: K, v: OnboardingDraft[K]) => void;
  markStepComplete: (step: number) => void;
  setCurrentStep: (step: number) => void;
  clearDraft: () => void;
}

const INITIAL: OnboardingDraft = { currentStep: 1, completedSteps: [] };

export const useOnboardingStore = create<State & Actions>()(
  devtools(
    persist(
      immer((set) => ({
        draft: INITIAL,
        updateStep: (k, v) => set((s) => { (s.draft as Record<string, unknown>)[k as string] = v; }),
        markStepComplete: (step) => set((s) => { if (!s.draft.completedSteps.includes(step)) s.draft.completedSteps.push(step); }),
        setCurrentStep: (step) => set((s) => { s.draft.currentStep = step; }),
        clearDraft: () => set((s) => { s.draft = INITIAL; }),
      })),
      { name: MMKV_KEYS.STORE_ONBOARDING, storage: createMmkvStorage(MMKV_KEYS.STORE_ONBOARDING) },
    ),
    { name: 'OnboardingStore', enabled: __DEV__ },
  ),
);
