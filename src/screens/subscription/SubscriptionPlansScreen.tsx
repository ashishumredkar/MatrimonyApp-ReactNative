import React from 'react';
import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@theme/index';
import { queryKeys } from '@constants/queryKeys';
import { getSubscriptionPlans, createRazorpayOrder, verifyRazorpayPayment } from '@api/subscriptionApi';
import { useSubscriptionStore } from '@store/subscriptionStore';
import { Button, Badge, Skeleton } from '@components/ui';
import { useTypedTranslation } from '@utils/i18n';
import { toastManager } from '@components/ui/Toast';
import { isDemoDataMode } from '@constants/apiMode';
import type { SubscriptionTier } from '@store/subscriptionStore';

const DEMO_PLANS = [
  {
    id: 'plan_silver', name: 'Silver', priceINR: 499, durationDays: 30, isPopular: false,
    features: ['Send 20 Interests/day', 'View contact numbers (5/month)', 'See who viewed your profile', 'Basic search filters'],
  },
  {
    id: 'plan_gold', name: 'Gold', priceINR: 999, durationDays: 90, isPopular: true,
    features: ['Unlimited Interests', 'View contact numbers (unlimited)', 'Priority in search results', 'Advanced filters (caste, income, etc.)', 'Read receipts in chat', 'Profile boost — 1×/week'],
  },
  {
    id: 'plan_diamond', name: 'Diamond', priceINR: 1799, durationDays: 180, isPopular: false,
    features: ['Everything in Gold', 'Dedicated relationship manager', 'Verified badge on profile', 'Profile boost — 3×/week', 'Access to premium matches only', 'WhatsApp support'],
  },
];

export default function SubscriptionPlansScreen(): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  const { t } = useTypedTranslation('subscription');
  const qc = useQueryClient();
  const setSubscription = useSubscriptionStore((s) => s.setSubscription);

  const { data: plans, isLoading } = useQuery({
    queryKey: queryKeys.subscription.plans(),
    queryFn: isDemoDataMode ? () => Promise.resolve(DEMO_PLANS) : getSubscriptionPlans,
    staleTime: isDemoDataMode ? Infinity : undefined,
  });

  const { mutate: subscribe, isPending } = useMutation({
    mutationFn: async (planId: string) => {
      if (isDemoDataMode) {
        const tierByPlan: Record<string, SubscriptionTier> = {
          plan_silver: 'gold',
          plan_gold: 'gold',
          plan_diamond: 'diamond',
        };
        return {
          tier: tierByPlan[planId] ?? 'gold',
          planId,
          expiryDate: '2026-12-31T00:00:00Z',
          isActive: true,
          autoRenew: false,
        };
      }
      const order = await createRazorpayOrder(planId);
      // TODO: Open Razorpay checkout. For now, simulate success
      return verifyRazorpayPayment({ razorpayOrderId: order.orderId, razorpayPaymentId: 'pay_sim', razorpaySignature: 'sig_sim' });
    },
    onSuccess: (status) => {
      setSubscription(status.tier as SubscriptionTier, status.expiryDate ?? '', status.planId ?? '');
      void qc.invalidateQueries({ queryKey: queryKeys.subscription.current() });
      toastManager.success(t('payment.success'));
    },
    onError: () => toastManager.error(t('payment.failed')),
  });

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.base, gap: spacing.md }}>
      <Text style={[textStyles['displayMd'] as object, { color: colors.textPrimary, marginBottom: spacing.sm }]}>{t('paywall.title')}</Text>
      <Text style={[textStyles['bodyMd'] as object, { color: colors.textSecondary, marginBottom: spacing.xl }]}>{t('paywall.subtitle')}</Text>
      {isLoading ? <Skeleton height={120} /> : plans?.map((plan) => (
        <View key={plan.id} style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: plan.isPopular ? colors.primary : colors.border, borderWidth: plan.isPopular ? 2 : 1, borderRadius: radii.lg, padding: spacing.base }]}>
          {plan.isPopular && <Badge label={t('paywall.chooseYourPlan')} variant="premium" style={{ alignSelf: 'flex-start', marginBottom: spacing.sm }} />}
          <Text style={[textStyles['headingLg'] as object, { color: colors.textPrimary }]}>{plan.name}</Text>
          <Text style={[textStyles['displayMd'] as object, { color: colors.primary }]}>{'₹'}{String(plan.priceINR)}<Text style={[textStyles['bodyMd'] as object, { color: colors.textTertiary }]}>{t('plans.perMonth')}</Text></Text>
          <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginBottom: spacing.md }]}>{t('plans.validFor', { days: String(plan.durationDays) })}</Text>
          {plan.features.map((f, i) => <Text key={i} style={[textStyles['bodySm'] as object, { color: colors.textSecondary }]}>{'✓ '}{f}</Text>)}
          <Button label={t('paywall.subscribeNow')} isLoading={isPending} onPress={() => subscribe(plan.id)} fullWidth style={{ marginTop: spacing.md }} />
        </View>
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({ card: {} });
