import { z } from 'zod';
import { apiClient } from './axiosClient';

const PlanSchema = z.object({
  id: z.string(), tier: z.enum(['gold', 'platinum', 'diamond']),
  name: z.string(), priceINR: z.number(), durationDays: z.number(),
  features: z.array(z.string()), isPopular: z.boolean(), isBestValue: z.boolean(),
});

const SubscriptionStatusSchema = z.object({
  tier: z.enum(['free', 'gold', 'platinum', 'diamond']),
  planId: z.string().nullable(), expiryDate: z.string().nullable(),
  isActive: z.boolean(), autoRenew: z.boolean(),
});

export type Plan = z.infer<typeof PlanSchema>;
export type SubscriptionStatus = z.infer<typeof SubscriptionStatusSchema>;

export async function getSubscriptionPlans(): Promise<Plan[]> {
  const { data } = await apiClient.get<unknown>('/subscriptions/plans');
  return z.array(PlanSchema).parse(data);
}

export async function getSubscriptionStatus(): Promise<SubscriptionStatus> {
  const { data } = await apiClient.get<unknown>('/subscriptions/status');
  return SubscriptionStatusSchema.parse(data);
}

export async function createRazorpayOrder(planId: string): Promise<{ orderId: string; amount: number; currency: string; keyId: string }> {
  const { data } = await apiClient.post<{ orderId: string; amount: number; currency: string; keyId: string }>('/subscriptions/orders', { planId });
  return data;
}

export async function verifyRazorpayPayment(payload: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }): Promise<SubscriptionStatus> {
  const { data } = await apiClient.post<unknown>('/subscriptions/verify', payload);
  return SubscriptionStatusSchema.parse(data);
}

export async function restorePurchases(): Promise<SubscriptionStatus> {
  const { data } = await apiClient.post<unknown>('/subscriptions/restore');
  return SubscriptionStatusSchema.parse(data);
}

export async function cancelSubscription(): Promise<void> {
  await apiClient.post('/subscriptions/cancel');
}
