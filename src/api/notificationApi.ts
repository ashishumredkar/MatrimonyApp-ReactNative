import { z } from 'zod';
import { apiClient } from './axiosClient';

const NotificationSchema = z.object({
  id: z.string(),
  type: z.enum(['newInterest','interestAccepted','interestDeclined','newMatch','newMessage','profileView','subscriptionExpiring','verificationApproved','verificationRejected','system']),
  title: z.string(), body: z.string(),
  data: z.record(z.unknown()).optional(),
  isRead: z.boolean(), createdAt: z.string(),
});

export type AppNotification = z.infer<typeof NotificationSchema>;
const Paginated = z.object({ data: z.array(NotificationSchema), nextCursor: z.string().nullable(), unreadCount: z.number() });

export async function getNotifications(cursor?: string): Promise<z.infer<typeof Paginated>> {
  const { data } = await apiClient.get<unknown>('/notifications', { params: { cursor } });
  return Paginated.parse(data);
}

export async function markAllNotificationsRead(): Promise<void> {
  await apiClient.post('/notifications/mark-all-read');
}

export async function markNotificationRead(id: string): Promise<void> {
  await apiClient.patch(`/notifications/${id}/read`);
}

export async function registerFcmToken(token: string): Promise<void> {
  await apiClient.post('/notifications/fcm-token', { token });
}
