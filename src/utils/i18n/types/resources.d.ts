import type commonEn from '../locales/en/common.json';
import type authEn from '../locales/en/auth.json';
import type onboardingEn from '../locales/en/onboarding.json';
import type discoveryEn from '../locales/en/discovery.json';
import type profileEn from '../locales/en/profile.json';
import type interestsEn from '../locales/en/interests.json';
import type matchesEn from '../locales/en/matches.json';
import type messagingEn from '../locales/en/messaging.json';
import type notificationsEn from '../locales/en/notifications.json';
import type subscriptionEn from '../locales/en/subscription.json';
import type settingsEn from '../locales/en/settings.json';
import type safetyEn from '../locales/en/safety.json';
import type errorsEn from '../locales/en/errors.json';
import type accessibilityEn from '../locales/en/accessibility.json';

/** TypeScript module augmentation — makes t() fully typed against the en/ source of truth. */
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    returnNull: false;
    resources: {
      common: typeof commonEn;
      auth: typeof authEn;
      onboarding: typeof onboardingEn;
      discovery: typeof discoveryEn;
      profile: typeof profileEn;
      interests: typeof interestsEn;
      matches: typeof matchesEn;
      messaging: typeof messagingEn;
      notifications: typeof notificationsEn;
      subscription: typeof subscriptionEn;
      settings: typeof settingsEn;
      safety: typeof safetyEn;
      errors: typeof errorsEn;
      accessibility: typeof accessibilityEn;
    };
  }
}
