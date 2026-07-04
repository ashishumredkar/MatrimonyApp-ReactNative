import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { languageDetector } from './languageDetector';

// ─── English (source of truth) ────────────────────────────────────────────────
import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';
import enOnboarding from './locales/en/onboarding.json';
import enDiscovery from './locales/en/discovery.json';
import enProfile from './locales/en/profile.json';
import enInterests from './locales/en/interests.json';
import enMatches from './locales/en/matches.json';
import enMessaging from './locales/en/messaging.json';
import enNotifications from './locales/en/notifications.json';
import enSubscription from './locales/en/subscription.json';
import enSettings from './locales/en/settings.json';
import enSafety from './locales/en/safety.json';
import enErrors from './locales/en/errors.json';
import enAccessibility from './locales/en/accessibility.json';

// ─── Hindi ────────────────────────────────────────────────────────────────────
import hiCommon from './locales/hi/common.json';
import hiAuth from './locales/hi/auth.json';
import hiOnboarding from './locales/hi/onboarding.json';
import hiDiscovery from './locales/hi/discovery.json';
import hiProfile from './locales/hi/profile.json';
import hiInterests from './locales/hi/interests.json';
import hiMatches from './locales/hi/matches.json';
import hiMessaging from './locales/hi/messaging.json';
import hiNotifications from './locales/hi/notifications.json';
import hiSubscription from './locales/hi/subscription.json';
import hiSettings from './locales/hi/settings.json';
import hiSafety from './locales/hi/safety.json';
import hiErrors from './locales/hi/errors.json';
import hiAccessibility from './locales/hi/accessibility.json';

// ─── Marathi ──────────────────────────────────────────────────────────────────
import mrCommon from './locales/mr/common.json';
import mrAuth from './locales/mr/auth.json';
import mrOnboarding from './locales/mr/onboarding.json';
import mrDiscovery from './locales/mr/discovery.json';
import mrProfile from './locales/mr/profile.json';
import mrInterests from './locales/mr/interests.json';
import mrMatches from './locales/mr/matches.json';
import mrMessaging from './locales/mr/messaging.json';
import mrNotifications from './locales/mr/notifications.json';
import mrSubscription from './locales/mr/subscription.json';
import mrSettings from './locales/mr/settings.json';
import mrSafety from './locales/mr/safety.json';
import mrErrors from './locales/mr/errors.json';
import mrAccessibility from './locales/mr/accessibility.json';

const NS = [
  'common','auth','onboarding','discovery','profile',
  'interests','matches','messaging','notifications',
  'subscription','settings','safety','errors','accessibility',
] as const;

/** Synchronous init — no Suspense / loading state needed on first render. */
void i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { common: enCommon, auth: enAuth, onboarding: enOnboarding, discovery: enDiscovery, profile: enProfile, interests: enInterests, matches: enMatches, messaging: enMessaging, notifications: enNotifications, subscription: enSubscription, settings: enSettings, safety: enSafety, errors: enErrors, accessibility: enAccessibility },
      hi: { common: hiCommon, auth: hiAuth, onboarding: hiOnboarding, discovery: hiDiscovery, profile: hiProfile, interests: hiInterests, matches: hiMatches, messaging: hiMessaging, notifications: hiNotifications, subscription: hiSubscription, settings: hiSettings, safety: hiSafety, errors: hiErrors, accessibility: hiAccessibility },
      mr: { common: mrCommon, auth: mrAuth, onboarding: mrOnboarding, discovery: mrDiscovery, profile: mrProfile, interests: mrInterests, matches: mrMatches, messaging: mrMessaging, notifications: mrNotifications, subscription: mrSubscription, settings: mrSettings, safety: mrSafety, errors: mrErrors, accessibility: mrAccessibility },
    },
    ns: NS,
    defaultNS: 'common',
    fallbackLng: 'en',
    supportedLngs: ['en', 'hi', 'mr'],
    interpolation: { escapeValue: false },
    returnNull: false,
    returnEmptyString: false,
    // v3 matches our `_one` / `_other` key suffixes; RN Hermes lacks Intl.PluralRules (required by v4).
    compatibilityJSON: 'v3',
    react: { useSuspense: false },
  });

export default i18n;
