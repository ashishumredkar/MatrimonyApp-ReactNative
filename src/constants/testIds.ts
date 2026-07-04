/** Stable test identifiers shared by screens and E2E helpers. */
export const testIds = {
  language: {
    optionEn: 'language.option.en',
  },
  auth: {
    phoneInput: 'auth.phoneInput',
    sendOtpButton: 'auth.sendOtpButton',
    otpInput: 'auth.otpInput',
  },
  onboarding: {
    continueButton: 'onboarding.continueButton',
    firstName: 'onboarding.firstName',
    dob: 'onboarding.dob',
    city: 'onboarding.city',
    state: 'onboarding.state',
    startButton: 'onboarding.startButton',
  },
  tabs: {
    discover: 'tab.discover',
    interests: 'tab.interests',
    matches: 'tab.matches',
    messages: 'tab.messages',
    profile: 'tab.profile',
  },
  discover: {
    feed: 'discover.feed',
    sendInterest: 'discover.sendInterest',
  },
  interests: {
    accept: (id: string) => `interests.accept.${id}`,
  },
  matches: {
    list: 'matches.list',
    card: (id: string) => `matches.card.${id}`,
  },
  messages: {
    conversation: (matchId: string) => `messages.conversation.${matchId}`,
    chatInput: 'messages.chatInput',
    chatSend: 'messages.chatSend',
    chatMessage: (id: string) => `messages.chatMessage.${id}`,
  },
} as const;
