import { z } from 'zod';
import { apiClient } from './axiosClient';
import { ProfileSummarySchema } from './profileApi';

const InterestSchema = z.object({
  id: z.string(), senderId: z.string(), receiverId: z.string(),
  status: z.enum(['pending', 'accepted', 'declined', 'blocked', 'expired']),
  createdAt: z.string(), updatedAt: z.string(),
  senderProfile: ProfileSummarySchema.optional(),
  receiverProfile: ProfileSummarySchema.optional(),
});

const PaginatedInterests = z.object({ data: z.array(InterestSchema), nextCursor: z.string().nullable(), total: z.number() });

export type Interest = z.infer<typeof InterestSchema>;

export async function sendInterest(receiverId: string): Promise<Interest> {
  const { data } = await apiClient.post<unknown>('/interests', { receiverId });
  return InterestSchema.parse(data);
}

export async function acceptInterest(interestId: string): Promise<Interest> {
  const { data } = await apiClient.patch<unknown>(`/interests/${interestId}/accept`);
  return InterestSchema.parse(data);
}

export async function declineInterest(interestId: string): Promise<Interest> {
  const { data } = await apiClient.patch<unknown>(`/interests/${interestId}/decline`);
  return InterestSchema.parse(data);
}

export async function getReceivedInterests(cursor?: string): Promise<z.infer<typeof PaginatedInterests>> {
  const { data } = await apiClient.get<unknown>('/interests/received', { params: { cursor } });
  return PaginatedInterests.parse(data);
}

export async function getSentInterests(cursor?: string): Promise<z.infer<typeof PaginatedInterests>> {
  const { data } = await apiClient.get<unknown>('/interests/sent', { params: { cursor } });
  return PaginatedInterests.parse(data);
}

export async function shortlistProfile(profileId: string): Promise<void> {
  await apiClient.post(`/interests/shortlist/${profileId}`);
}

export async function removeShortlist(profileId: string): Promise<void> {
  await apiClient.delete(`/interests/shortlist/${profileId}`);
}
