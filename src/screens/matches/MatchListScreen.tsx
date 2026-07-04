import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTheme } from '@theme/index';
import { queryKeys } from '@constants/queryKeys';
import { getMatches } from '@api/matchApi';
import { Avatar, EmptyState, Skeleton } from '@components/ui';
import { useTypedTranslation } from '@utils/i18n';
import { isDemoDataMode } from '@constants/apiMode';
import { testIds } from '@constants/testIds';
import { DEMO_MATCHES } from '@data/matches.demo';
import type { Match } from '@api/matchApi';
import type { MatchStackScreenProps } from '@navigation/types';

type Props = MatchStackScreenProps<'MatchList'>;

export default function MatchListScreen({ navigation }: Props): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  const { t } = useTypedTranslation('matches');
  const { data, isLoading } = useInfiniteQuery({
    queryKey: queryKeys.matches.list(),
    queryFn: isDemoDataMode
      ? () => Promise.resolve({ data: DEMO_MATCHES, nextCursor: null, total: DEMO_MATCHES.length })
      : ({ pageParam }) => getMatches(pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: isDemoDataMode ? Infinity : undefined,
  });
  const matches: Match[] = data?.pages.flatMap((p) => p.data) ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[textStyles['headingLg'] as object, { color: colors.textPrimary, padding: spacing.base }]}>{t('screen.title')}</Text>
      {isLoading ? <Skeleton height={80} style={{ margin: spacing.base }} /> : (
        <FlashList data={matches} estimatedItemSize={80} keyExtractor={(m) => m.id} testID={testIds.matches.list}
          ListEmptyComponent={<EmptyState title={t('screen.empty')} subtitle={t('screen.emptySubtitle')} />}
          renderItem={({ item }: { item: Match }) => (
            <View style={[styles.card, { backgroundColor: colors.cardBackground, marginHorizontal: spacing.base, marginBottom: spacing.sm, borderRadius: 12, padding: spacing.base }]}
              testID={testIds.matches.card(item.id)}
              onTouchEnd={() => navigation.navigate('ProfileDetail', { profileId: item.matchedProfile.id })}>
              <Avatar uri={item.matchedProfile.profilePhotoUrl} name={item.matchedProfile.firstName} size="lg" />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={[textStyles['bodyMdMedium'] as object, { color: colors.textPrimary }]}>{item.matchedProfile.firstName}, {item.matchedProfile.ageYears}</Text>
                <Text style={[textStyles['caption'] as object, { color: colors.textTertiary }]}>{item.lastMessagePreview ?? t('card.startConversation')}</Text>
              </View>
              {item.unreadCount > 0 && (
                <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                  <Text style={[textStyles['caption'] as object, { color: '#fff' }]}>{String(item.unreadCount)}</Text>
                </View>
              )}
            </View>
          )} />
      )}
    </View>
  );
}
const styles = StyleSheet.create({ container: { flex: 1 }, card: { flexDirection: 'row', alignItems: 'center' }, badge: { minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 } });

type MatchStackScreenProps<T extends 'MatchList' | 'ProfileDetail'> = import('@navigation/types').MatchStackScreenProps<T>;
