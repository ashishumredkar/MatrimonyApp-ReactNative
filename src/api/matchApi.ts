import { z } from 'zod';
import { apiClient } from './axiosClient';
import { ProfileSummarySchema } from './profileApi';

export const MatchSchema = z.object({
  id: z.string(), user1Id: z.string(), user2Id: z.string(),
  createdAt: z.string(), lastMessageAt: z.string().optional(),
  lastMessagePreview: z.string().optional(), unreadCount: z.number(),
  isBlocked: z.boolean(), blockedByUserId: z.string().nullable(),
  matchedProfile: ProfileSummarySchema,
});

export type Match = z.infer<typeof MatchSchema>;

const PaginatedMatches = z.object({ data: z.array(MatchSchema), nextCursor: z.string().nullable(), total: z.number() });

export async function getMatches(cursor?: string): Promise<z.infer<typeof PaginatedMatches>> {
  const { data } = await apiClient.get<unknown>('/matches', { params: { cursor } });
  return PaginatedMatches.parse(data);
}

export async function getMatchById(matchId: string): Promise<Match> {
  const { data } = await apiClient.get<unknown>(`/matches/${matchId}`);
  return MatchSchema.parse(data);
}

export async function unmatch(matchId: string): Promise<void> {
  await apiClient.delete(`/matches/${matchId}`);
}

export async function blockUser(userId: string): Promise<void> {
  await apiClient.post(`/users/${userId}/block`);
}

export async function reportUser(userId: string, reason: string, details?: string): Promise<void> {
  await apiClient.post('/reports', { reportedUserId: userId, reason, details });
}
