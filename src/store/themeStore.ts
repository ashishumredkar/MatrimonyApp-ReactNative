import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import i18n from 'i18next';

import { MMKV_KEYS } from '@constants/index';
import { persistLanguage, isSupportedLanguage } from '@utils/i18n';
import type { SupportedLanguage } from '@utils/i18n';
import type { ColorSchemeName } from '@theme/index';
import { createMmkvStorage } from './createMMKVStorage';

interface State { colorScheme: ColorSchemeName; selectedLanguage: SupportedLanguage; fontSize: 'small' | 'medium' | 'large' }
interface Actions {
  setColorScheme: (s: ColorSchemeName) => void;
  toggleColorScheme: () => void;
  setLanguage: (l: SupportedLanguage) => void;
  setFontSize: (f: 'small' | 'medium' | 'large') => void;
}

export const useThemeStore = create<State & Actions>()(
  devtools(
    persist(
      immer((set) => ({
        colorScheme: 'system', selectedLanguage: 'en', fontSize: 'medium',
        setColorScheme: (s) => set((st) => { st.colorScheme = s; }),
        toggleColorScheme: () => set((st) => { st.colorScheme = st.colorScheme === 'light' ? 'dark' : 'light'; }),
        setLanguage: (l) => {
          if (!isSupportedLanguage(l)) return;
          set((st) => { st.selectedLanguage = l; });
          persistLanguage(l);
          void i18n.changeLanguage(l);
        },
        setFontSize: (f) => set((st) => { st.fontSize = f; }),
      })),
      { name: MMKV_KEYS.STORE_THEME, storage: createMmkvStorage(MMKV_KEYS.STORE_THEME) },
    ),
    { name: 'ThemeStore', enabled: __DEV__ },
  ),
);
