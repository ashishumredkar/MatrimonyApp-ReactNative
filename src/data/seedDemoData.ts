/**
 * Seed the React Query cache and Zustand auth store with demo data so all
 * screens show realistic content in development without a running backend.
 *
 * Call once at app startup (before the first render) in __DEV__ mode.
 * Note: DiscoveryFeedScreen/InterestsTabsScreen/MatchListScreen/ConversationListScreen
 * override their queryFn directly in __DEV__ mode, so the discovery cache entry is
 * kept here only as an additional fallback for any component using the same key.
 */
import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@constants/queryKeys';
import { useDiscoveryFilterStore } from '@store/discoveryFilterStore';
import { DEMO_PROFILES, DEMO_MY_PROFILE, DEMO_PROFILE_DETAILS } from './profiles.demo';
import { DEMO_RECEIVED_INTERESTS, DEMO_SENT_INTERESTS } from './interests.demo';
import { DEMO_MATCHES } from './matches.demo';

/** Wraps a flat array into the InfiniteQuery page structure React Query expects. */
function toInfiniteData<T>(items: T[]) {
  return {
    pages: [{ data: items, nextCursor: null, total: items.length }],
    pageParams: [undefined],
  };
}

export function seedDemoData(queryClient: QueryClient): void {
  if (!__DEV__) return;

  // ── Discovery feed ──────────────────────────────────────────────────────────
  // Use the live filter state so the key matches exactly what DiscoveryFeedScreen uses.
  const liveFilters = useDiscoveryFilterStore.getState().filters;
  queryClient.setQueryData(
    queryKeys.discovery.feed(liveFilters as object),
    toInfiniteData(DEMO_PROFILES),
  );

  // ── Individual profile details ──────────────────────────────────────────────
  Object.entries(DEMO_PROFILE_DETAILS).forEach(([id, detail]) => {
    queryClient.setQueryData(queryKeys.profiles.detail(id), detail);
  });
  // Fallback: any profile from the feed without a full detail record uses summary-only
  DEMO_PROFILES.forEach((p) => {
    if (DEMO_PROFILE_DETAILS[p.id] == null) {
      queryClient.setQueryData(queryKeys.profiles.detail(p.id), {
        ...p,
        aboutMe: `${p.firstName} is a wonderful person from ${p.city}.`,
        weightKg: 55,
        highestQualification: p.occupation ?? 'Graduate',
        employmentStatus: 'Employed - Private Sector',
        manglikStatus: 'no' as const,
        diet: 'Vegetarian',
        smoking: 'No',
        drinking: 'No',
        hobbies: ['Reading', 'Travel', 'Music'],
        languagesKnown: [p.motherTongue, 'Hindi', 'English'],
        siblings: 1,
        familyType: 'Nuclear',
        familyValues: 'Moderate',
        verificationStatus: (p.isVerified ? 'verified' : 'unverified') as 'verified' | 'unverified',
        createdAt: '2024-06-01T10:00:00Z',
        updatedAt: new Date().toISOString(),
        photos: [{ id: `ph_${p.id}_1`, url: p.profilePhotoUrl ?? '', blurhash: undefined, isProfile: true, order: 1 }],
        partnerPreferences: { ageMin: 25, ageMax: 33, religions: [p.religion], castes: [], educations: [], professions: [], maritalStatuses: ['Never Married'], openToAllReligions: false, openToAllCastes: true },
      });
    }
  });

  // ── My own profile ──────────────────────────────────────────────────────────
  queryClient.setQueryData(
    queryKeys.profiles.byUser('demo_user_001'),
    DEMO_MY_PROFILE,
  );
  queryClient.setQueryData(
    queryKeys.profiles.detail('prof_me'),
    DEMO_MY_PROFILE,
  );

  // ── Interests ───────────────────────────────────────────────────────────────
  queryClient.setQueryData(
    queryKeys.interests.received(),
    toInfiniteData(DEMO_RECEIVED_INTERESTS),
  );
  queryClient.setQueryData(
    queryKeys.interests.sent(),
    toInfiniteData(DEMO_SENT_INTERESTS),
  );

  // ── Matches & conversations ─────────────────────────────────────────────────
  queryClient.setQueryData(
    queryKeys.matches.list(),
    toInfiniteData(DEMO_MATCHES),
  );
  DEMO_MATCHES.forEach((m) => {
    queryClient.setQueryData(queryKeys.matches.detail(m.id), m);
  });
}
