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
import type { MessageStackScreenProps } from '@navigation/types';

type Props = MessageStackScreenProps<'ConversationList'>;

export default function ConversationListScreen({ navigation }: Props): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  const { t } = useTypedTranslation('messaging');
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
  const withMessages = matches.filter((m) => m.lastMessagePreview != null);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[textStyles['headingLg'] as object, { color: colors.textPrimary, padding: spacing.base }]}>{t('list.title')}</Text>
      {isLoading ? <Skeleton height={80} style={{ margin: spacing.base }} /> : (
        <FlashList data={withMessages} estimatedItemSize={80} keyExtractor={(m) => m.id}
          ListEmptyComponent={<EmptyState title={t('list.empty')} subtitle={t('list.emptySubtitle')} />}
          renderItem={({ item }: { item: Match }) => (
            <View style={[styles.card, { backgroundColor: colors.cardBackground, marginHorizontal: spacing.base, marginBottom: 1, padding: spacing.base }]}
              testID={testIds.messages.conversation(item.id)}
              onTouchEnd={() => navigation.navigate('ChatRoom', { matchId: item.id, recipientName: item.matchedProfile.firstName, recipientPhoto: item.matchedProfile.profilePhotoUrl })}>
              <Avatar uri={item.matchedProfile.profilePhotoUrl} name={item.matchedProfile.firstName} size="md" />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={[textStyles['bodyMdMedium'] as object, { color: colors.textPrimary }]}>{item.matchedProfile.firstName}</Text>
                <Text style={[textStyles['caption'] as object, { color: item.unreadCount > 0 ? colors.primary : colors.textTertiary }]} numberOfLines={1}>{item.lastMessagePreview}</Text>
              </View>
            </View>
          )} />
      )}
    </View>
  );
}
const styles = StyleSheet.create({ container: { flex: 1 }, card: { flexDirection: 'row', alignItems: 'center' } });
