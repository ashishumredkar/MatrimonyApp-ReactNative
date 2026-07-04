import { getLocales } from 'react-native-localize';
import type { LanguageDetectorModule } from 'i18next';

import { MMKV_KEYS } from '@constants/index';
import { appStorage } from '@utils/storage';

export const SUPPORTED_LANGUAGES = ['en', 'hi', 'mr'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export function isSupportedLanguage(lang: string): lang is SupportedLanguage {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(lang);
}

function detectDeviceLanguage(): SupportedLanguage {
  try {
    const deviceLang = getLocales()[0]?.languageCode ?? 'en';
    if (isSupportedLanguage(deviceLang)) return deviceLang;
  } catch { /* fall through */ }
  return 'en';
}

export function getPersistedLanguage(): SupportedLanguage {
  const stored = appStorage.getString(MMKV_KEYS.APP_LANGUAGE);
  if (stored !== undefined && isSupportedLanguage(stored)) return stored;
  return detectDeviceLanguage();
}

export function persistLanguage(lang: SupportedLanguage): void {
  appStorage.set(MMKV_KEYS.APP_LANGUAGE, lang);
}

export const languageDetector: LanguageDetectorModule = {
  type: 'languageDetector',
  detect: () => getPersistedLanguage(),
  init: () => undefined,
  cacheUserLanguage: (lang: string) => {
    if (isSupportedLanguage(lang)) persistLanguage(lang);
  },
};
