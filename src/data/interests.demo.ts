import type { Interest } from '@api/interestApi';
import { DEMO_PROFILES } from './profiles.demo';

const p = (i: number) => DEMO_PROFILES[i]!;
const now = new Date().toISOString();
const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

/** Interests received by the demo user (sent by other women). */
export const DEMO_RECEIVED_INTERESTS: Interest[] = [
  {
    id: 'int_r_001', senderId: 'user_001', receiverId: 'demo_user_001',
    status: 'pending', createdAt: daysAgo(1), updatedAt: daysAgo(1),
    senderProfile: p(0), receiverProfile: undefined,
  },
  {
    id: 'int_r_002', senderId: 'user_002', receiverId: 'demo_user_001',
    status: 'accepted', createdAt: daysAgo(4), updatedAt: daysAgo(3),
    senderProfile: p(1), receiverProfile: undefined,
  },
  {
    id: 'int_r_003', senderId: 'user_003', receiverId: 'demo_user_001',
    status: 'pending', createdAt: daysAgo(2), updatedAt: daysAgo(2),
    senderProfile: p(2), receiverProfile: undefined,
  },
  {
    id: 'int_r_004', senderId: 'user_004', receiverId: 'demo_user_001',
    status: 'pending', createdAt: now, updatedAt: now,
    senderProfile: p(3), receiverProfile: undefined,
  },
  {
    id: 'int_r_005', senderId: 'user_005', receiverId: 'demo_user_001',
    status: 'declined', createdAt: daysAgo(7), updatedAt: daysAgo(6),
    senderProfile: p(4), receiverProfile: undefined,
  },
];

/** Interests sent by the demo user. */
export const DEMO_SENT_INTERESTS: Interest[] = [
  {
    id: 'int_s_001', senderId: 'demo_user_001', receiverId: 'user_006',
    status: 'pending', createdAt: daysAgo(1), updatedAt: daysAgo(1),
    senderProfile: undefined, receiverProfile: p(5),
  },
  {
    id: 'int_s_002', senderId: 'demo_user_001', receiverId: 'user_007',
    status: 'accepted', createdAt: daysAgo(5), updatedAt: daysAgo(4),
    senderProfile: undefined, receiverProfile: p(6),
  },
  {
    id: 'int_s_003', senderId: 'demo_user_001', receiverId: 'user_008',
    status: 'pending', createdAt: daysAgo(3), updatedAt: daysAgo(3),
    senderProfile: undefined, receiverProfile: p(7),
  },
];
