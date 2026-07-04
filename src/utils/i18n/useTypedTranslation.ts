import { useTranslation } from 'react-i18next';
import type { UseTranslationResponse } from 'react-i18next';

type Namespace =
  | 'common' | 'auth' | 'onboarding' | 'discovery' | 'profile'
  | 'interests' | 'matches' | 'messaging' | 'notifications'
  | 'subscription' | 'settings' | 'safety' | 'errors' | 'accessibility';

/**
 * Typed wrapper — TypeScript errors at compile-time if a key doesn't exist in en/ source.
 */
export function useTypedTranslation<N extends Namespace>(
  ns: N,
): UseTranslationResponse<N, undefined> {
  return useTranslation(ns);
}

export function useCommonT(): UseTranslationResponse<'common', undefined> {
  return useTranslation('common');
}
