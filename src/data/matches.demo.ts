import type { Match } from '@api/matchApi';
import { DEMO_PROFILES } from './profiles.demo';

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

/** Mutual matches — these appear in both Matches and Messages tabs. */
export const DEMO_MATCHES: Match[] = [
  {
    id: 'match_001',
    user1Id: 'demo_user_001', user2Id: 'user_002',
    createdAt: daysAgo(4),
    lastMessageAt: hoursAgo(2),
    lastMessagePreview: 'That sounds wonderful! I would love to explore Coorg 😊',
    unreadCount: 2,
    isBlocked: false, blockedByUserId: null,
    matchedProfile: DEMO_PROFILES[1]!,
  },
  {
    id: 'match_002',
    user1Id: 'demo_user_001', user2Id: 'user_007',
    createdAt: daysAgo(5),
    lastMessageAt: daysAgo(1),
    lastMessagePreview: 'Thank you! Looking forward to chatting more 🙂',
    unreadCount: 0,
    isBlocked: false, blockedByUserId: null,
    matchedProfile: DEMO_PROFILES[6]!,
  },
  {
    id: 'match_003',
    user1Id: 'demo_user_001', user2Id: 'user_009',
    createdAt: daysAgo(2),
    lastMessageAt: hoursAgo(1),
    lastMessagePreview: 'Yes, family values matter a lot to me as well!',
    unreadCount: 1,
    isBlocked: false, blockedByUserId: null,
    matchedProfile: DEMO_PROFILES[8]!,
  },
  {
    id: 'match_004',
    user1Id: 'demo_user_001', user2Id: 'user_010',
    createdAt: daysAgo(1),
    lastMessageAt: undefined,
    lastMessagePreview: undefined,
    unreadCount: 0,
    isBlocked: false, blockedByUserId: null,
    matchedProfile: DEMO_PROFILES[9]!,
  },
];

// ─── Per-match chat messages ─────────────────────────────────────────────────

export interface DemoMessage {
  id: string; text: string; sentByMe: boolean; createdAt: string;
}

export const DEMO_CHAT_MESSAGES: Record<string, DemoMessage[]> = {
  match_001: [
    { id: 'm001_01', text: 'Hi Anjali! Your profile is really impressive. Congratulations on the MD 😊', sentByMe: true, createdAt: daysAgo(4) },
    { id: 'm001_02', text: 'Thank you Ashish! I saw your profile too — IIT Bombay is amazing! How are you liking Pune?', sentByMe: false, createdAt: daysAgo(4) },
    { id: 'm001_03', text: 'Pune is great! The weather is perfect and the food is fantastic. Do you visit often?', sentByMe: true, createdAt: daysAgo(3) },
    { id: 'm001_04', text: 'I visit my relatives every Diwali 🪔 I love the vibe there. Have you been to Coorg? I love that place for weekend trips.', sentByMe: false, createdAt: daysAgo(3) },
    { id: 'm001_05', text: 'Not yet! But it is on my list. I usually go to Mahabaleshwar. What do you enjoy doing on weekends?', sentByMe: true, createdAt: daysAgo(2) },
    { id: 'm001_06', text: 'I practice classical music on Saturdays and usually catch up with friends on Sundays. Sometimes I try new recipes too 🍳', sentByMe: false, createdAt: daysAgo(2) },
    { id: 'm001_07', text: 'That is wonderful! I also enjoy cooking. Maybe we can exchange recipes sometime 😄', sentByMe: true, createdAt: hoursAgo(5) },
    { id: 'm001_08', text: 'That sounds wonderful! I would love to explore Coorg 😊', sentByMe: false, createdAt: hoursAgo(2) },
  ],
  match_002: [
    { id: 'm002_01', text: 'Hello Riya! Your design work is very creative. What kind of fashion do you specialize in?', sentByMe: true, createdAt: daysAgo(5) },
    { id: 'm002_02', text: 'Hi Ashish! I mostly work on ethnic fusion wear. Sarees with modern silhouettes are my passion 🧵', sentByMe: false, createdAt: daysAgo(5) },
    { id: 'm002_03', text: 'That sounds very interesting! Do you have your own label?', sentByMe: true, createdAt: daysAgo(3) },
    { id: 'm002_04', text: 'Not yet, but that is the dream! Working towards it. Are you into fashion at all?', sentByMe: false, createdAt: daysAgo(3) },
    { id: 'm002_05', text: 'Haha, not really! I am more of a jeans-and-kurta person 😂 But I appreciate good taste.', sentByMe: true, createdAt: daysAgo(2) },
    { id: 'm002_06', text: 'Thank you! Looking forward to chatting more 🙂', sentByMe: false, createdAt: daysAgo(1) },
  ],
  match_003: [
    { id: 'm003_01', text: 'Namaste Divya! Being an IAS officer is truly inspiring. Which cadre are you from?', sentByMe: true, createdAt: daysAgo(2) },
    { id: 'm003_02', text: 'Namaste Ashish! I am Kerala cadre. It is challenging but very fulfilling work. What do you do at Infosys?', sentByMe: false, createdAt: daysAgo(2) },
    { id: 'm003_03', text: 'I work on cloud infrastructure — building scalable systems. Your work must have a bigger impact on society though!', sentByMe: true, createdAt: hoursAgo(3) },
    { id: 'm003_04', text: 'Every role has its impact 😊 I truly believe in that. Family is my anchor — is that important to you too?', sentByMe: false, createdAt: hoursAgo(2) },
    { id: 'm003_05', text: 'Absolutely! I was raised in a close-knit family. Parents and values come first for me.', sentByMe: true, createdAt: hoursAgo(2) },
    { id: 'm003_06', text: 'Yes, family values matter a lot to me as well!', sentByMe: false, createdAt: hoursAgo(1) },
  ],
};
