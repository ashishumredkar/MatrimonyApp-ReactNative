import React, { useState } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@theme/index';
import { queryKeys } from '@constants/queryKeys';
import { getReceivedInterests, getSentInterests, acceptInterest, declineInterest } from '@api/interestApi';
import { Avatar, Badge, Button, EmptyState, Skeleton } from '@components/ui';
import { useTypedTranslation } from '@utils/i18n';
import { toastManager } from '@components/ui/Toast';
import { isDemoDataMode } from '@constants/apiMode';
import { testIds } from '@constants/testIds';
import { DEMO_RECEIVED_INTERESTS, DEMO_SENT_INTERESTS } from '@data/interests.demo';
import type { Interest } from '@api/interestApi';

const demoPage = <T,>(items: T[]) => ({ data: items, nextCursor: null, total: items.length });

export default function InterestsTabsScreen(): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  const { t } = useTypedTranslation('interests');
  const [tab, setTab] = useState<'received' | 'sent'>('received');
  const qc = useQueryClient();

  const { data: receivedData, isLoading: loadingR } = useInfiniteQuery({
    queryKey: queryKeys.interests.received(),
    queryFn: isDemoDataMode
      ? () => Promise.resolve(demoPage(DEMO_RECEIVED_INTERESTS))
      : ({ pageParam }) => getReceivedInterests(pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: isDemoDataMode ? Infinity : undefined,
  });

  const { data: sentData, isLoading: loadingS } = useInfiniteQuery({
    queryKey: queryKeys.interests.sent(),
    queryFn: isDemoDataMode
      ? () => Promise.resolve(demoPage(DEMO_SENT_INTERESTS))
      : ({ pageParam }) => getSentInterests(pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: isDemoDataMode ? Infinity : undefined,
  });

  const { mutate: accept } = useMutation({
    mutationFn: (id: string) => (isDemoDataMode ? Promise.resolve({ id }) : acceptInterest(id)),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: queryKeys.interests.received() }); toastManager.success(t('actions.acceptSuccess')); },
  });
  const { mutate: decline } = useMutation({
    mutationFn: (id: string) => (isDemoDataMode ? Promise.resolve({ id }) : declineInterest(id)),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: queryKeys.interests.received() }); },
  });

  const interests: Interest[] = tab === 'received'
    ? receivedData?.pages.flatMap((p) => p.data) ?? []
    : sentData?.pages.flatMap((p) => p.data) ?? [];

  const isLoading = tab === 'received' ? loadingR : loadingS;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Text style={[textStyles['headingLg'] as object, { color: colors.textPrimary, padding: spacing.base }]}>
        {t('tabs.received')}
      </Text>
      <View style={[styles.tabs, { borderBottomColor: colors.border }]}>
        {(['received', 'sent'] as const).map((k) => (
          <Button key={k} label={t(`tabs.${k}`)} variant={tab === k ? 'primary' : 'ghost'} size="sm" onPress={() => setTab(k)} style={{ flex: 1 }} />
        ))}
      </View>
      {isLoading ? <Skeleton height={80} style={{ margin: spacing.base }} /> : (
        <FlashList data={interests} estimatedItemSize={80} keyExtractor={(i) => i.id}
          ListEmptyComponent={<EmptyState title={t(`${tab}.empty`)} />}
          renderItem={({ item }) => (
            <View style={[styles.card, { backgroundColor: colors.cardBackground, marginHorizontal: spacing.base, marginBottom: spacing.sm, borderRadius: 12, padding: spacing.base }]}>
              <Avatar uri={item.senderProfile?.profilePhotoUrl ?? item.receiverProfile?.profilePhotoUrl} name={item.senderProfile?.firstName ?? item.receiverProfile?.firstName} size="md" />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={[textStyles['bodyMdMedium'] as object, { color: colors.textPrimary }]}>{item.senderProfile?.firstName ?? item.receiverProfile?.firstName}, {item.senderProfile?.ageYears ?? item.receiverProfile?.ageYears}</Text>
                <Badge label={t(`status.${item.status}`)} variant={item.status === 'accepted' ? 'success' : item.status === 'declined' ? 'error' : 'default'} size="sm" style={{ marginTop: 4 }} />
              </View>
              {tab === 'received' && item.status === 'pending' && (
                <View style={styles.row}>
                  <Button label={t('actions.accept')} size="sm" onPress={() => accept(item.id)} testID={testIds.interests.accept(item.id)} />
                  <Button label={t('actions.decline')} size="sm" variant="outline" onPress={() => decline(item.id)} />
                </View>
              )}
            </View>
          )} />
      )}
    </View>
  );
}
const styles = StyleSheet.create({ tabs: { flexDirection: 'row', borderBottomWidth: 1, paddingHorizontal: 16, gap: 8 }, card: { flexDirection: 'row', alignItems: 'center' }, row: { gap: 8 } });
