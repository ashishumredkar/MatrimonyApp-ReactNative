/**
 * React Query key factories.
 * Using factory functions ensures type-safety and makes invalidation predictable.
 */
export const queryKeys = {
  // Discovery
  discovery: {
    all: ['discovery'] as const,
    feed: (filters: object) => ['discovery', 'feed', filters] as const,
  },

  // Profiles
  profiles: {
    all: ['profiles'] as const,
    detail: (id: string) => ['profiles', id] as const,
    byUser: (userId: string) => ['profiles', 'user', userId] as const,
  },

  // Interests
  interests: {
    all: ['interests'] as const,
    received: () => ['interests', 'received'] as const,
    sent: () => ['interests', 'sent'] as const,
    shortlisted: () => ['interests', 'shortlisted'] as const,
  },

  // Matches
  matches: {
    all: ['matches'] as const,
    list: () => ['matches', 'list'] as const,
    detail: (matchId: string) => ['matches', matchId] as const,
  },

  // Messages
  messages: {
    all: ['messages'] as const,
    conversation: (matchId: string) => ['messages', matchId] as const,
  },

  // Notifications
  notifications: {
    all: ['notifications'] as const,
    list: () => ['notifications', 'list'] as const,
    unreadCount: () => ['notifications', 'unreadCount'] as const,
  },

  // Subscription
  subscription: {
    all: ['subscription'] as const,
    current: () => ['subscription', 'current'] as const,
    plans: () => ['subscription', 'plans'] as const,
  },

  // Auth
  auth: {
    currentUser: () => ['auth', 'currentUser'] as const,
  },
} as const;
