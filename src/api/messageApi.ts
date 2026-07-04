import { z } from 'zod';
import { apiClient } from './axiosClient';

const MessageSchema = z.object({
  id: z.string(),
  matchId: z.string(),
  senderId: z.string(),
  body: z.string(),
  createdAt: z.string(),
  status: z.enum(['sent', 'delivered', 'read']),
  type: z.enum(['text', 'image', 'system']),
});

export type ApiMessage = z.infer<typeof MessageSchema>;

export async function getMatchMessages(matchId: string): Promise<ApiMessage[]> {
  const { data } = await apiClient.get<unknown>(`/matches/${matchId}/messages`);
  return z.array(MessageSchema).parse(data);
}
