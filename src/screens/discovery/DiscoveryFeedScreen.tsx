import React, { useCallback, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Animated, { interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useTheme } from '@theme/index';
import { queryKeys } from '@constants/queryKeys';
import { getDiscoveryFeed } from '@api/profileApi';
import { sendInterest } from '@api/interestApi';
import { useDiscoveryFilterStore } from '@store/discoveryFilterStore';
import { ProfileCardSkeleton, EmptyState, Button } from '@components/ui';
import { CachedImage } from '@components/ui/CachedImage';
import { Badge } from '@components/ui/Badge';
import { useTypedTranslation } from '@utils/i18n';
import { toastManager } from '@components/ui/Toast';
import { isDemoDataMode } from '@constants/apiMode';
import { testIds } from '@constants/testIds';
import { DEMO_PROFILES } from '@data/profiles.demo';
import type { ProfileSummary } from '@api/profileApi';

import type { DiscoverStackScreenProps } from '@navigation/types';

const DEMO_PAGE = { data: DEMO_PROFILES, nextCursor: null, total: DEMO_PROFILES.length };
const { width: W, height: H } = Dimensions.get('window');
const SWIPE_THRESHOLD = W * 0.35;

type Props = DiscoverStackScreenProps<'DiscoveryFeed'>;

function ProfileCard({ profile, onSwipeLeft, onSwipeRight, onPress }: {
  profile: ProfileSummary; onSwipeLeft: () => void; onSwipeRight: () => void; onPress: () => void;
}): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  const { t } = useTypedTranslation('discovery');
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const rot = useSharedValue(0);

  // Reanimated v4 + RNGH v3: use Gesture.Pan() worklets instead of useAnimatedGestureHandler
  const pan = Gesture.Pan()
    .onUpdate((e) => {
      'worklet';
      tx.value = e.translationX;
      ty.value = e.translationY * 0.3;
      rot.value = interpolate(e.translationX, [-W, 0, W], [-15, 0, 15]);
    })
    .onEnd((e) => {
      'worklet';
      if (e.translationX > SWIPE_THRESHOLD) {
        tx.value = withTiming(W * 1.5);
        runOnJS(onSwipeRight)();
      } else if (e.translationX < -SWIPE_THRESHOLD) {
        tx.value = withTiming(-W * 1.5);
        runOnJS(onSwipeLeft)();
      } else {
        tx.value = withSpring(0);
        ty.value = withSpring(0);
        rot.value = withSpring(0);
      }
    });

  const aStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { rotate: `${rot.value}deg` }],
  }));

  const likeOp = useAnimatedStyle(() => ({
    opacity: interpolate(tx.value, [0, SWIPE_THRESHOLD], [0, 1]),
    transform: [{ rotate: '-15deg' }],
  }));
  const nopeOp = useAnimatedStyle(() => ({
    opacity: interpolate(tx.value, [-SWIPE_THRESHOLD, 0], [1, 0]),
    transform: [{ rotate: '15deg' }],
  }));

  return (
    <GestureDetector gesture={pan}>
      {/* zIndex: 10 ensures this always renders above the background placeholder cards (zIndex 0, 1) */}
      <Animated.View style={[styles.card, aStyle, { zIndex: 10, borderRadius: radii.xl, backgroundColor: colors.cardBackground }]}>
        <CachedImage uri={profile.profilePhotoUrl} style={styles.photo} containerStyle={{ ...StyleSheet.absoluteFill, borderRadius: radii.xl }} />
        <Animated.View style={[styles.stamp, { borderColor: '#00c853', borderRadius: radii.md }, likeOp]}>
          <Text style={[textStyles['headingXl'] as object, { color: '#00c853' }]}>{t('feed.swipeRight')}</Text>
        </Animated.View>
        <Animated.View style={[styles.stamp, { right: 24, left: undefined, borderColor: colors.error, borderRadius: radii.md }, nopeOp]}>
          <Text style={[textStyles['headingXl'] as object, { color: colors.error }]}>{t('feed.swipeLeft')}</Text>
        </Animated.View>
        <View style={[styles.info, { padding: spacing.base, borderBottomLeftRadius: radii.xl, borderBottomRightRadius: radii.xl }]}>
          <View style={styles.row}>
            <Text style={[textStyles['headingLg'] as object, { color: '#fff', flex: 1 }]}>{profile.firstName}, {profile.ageYears}</Text>
            {profile.isVerified === true && <Badge label={t('card.verifiedBadge')} variant="verified" size="sm" />}
          </View>
          <Text style={[textStyles['bodyMd'] as object, { color: 'rgba(255,255,255,0.85)' }]}>{profile.occupation ?? profile.religion} · {profile.city}</Text>
          {(profile.compatibilityScore ?? 0) > 0 && (
            <Text style={[textStyles['labelSm'] as object, { color: '#FFD700', marginTop: spacing.xs }]}>{t('card.compatibility', { score: String(profile.compatibilityScore ?? 0) })}</Text>
          )}
        </View>
        {/* Tap-to-open overlay */}
        <View style={StyleSheet.absoluteFill} onTouchEnd={onPress} />
      </Animated.View>
    </GestureDetector>
  );
}

export default function DiscoveryFeedScreen({ navigation }: Props): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  const { t } = useTypedTranslation('discovery');
  const qc = useQueryClient();
  const filters = useDiscoveryFilterStore((s) => s.filters);
  const [currentIndex, setCurrentIndex] = useState(0);

  const { data, isLoading, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: queryKeys.discovery.feed(filters as object),
    queryFn: isDemoDataMode
      ? () => Promise.resolve(DEMO_PAGE)
      : ({ pageParam }) => getDiscoveryFeed({ cursor: pageParam as string | undefined, filters: filters as unknown as Record<string, unknown> }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: isDemoDataMode ? Infinity : undefined,
  });

  const profiles: ProfileSummary[] = data?.pages.flatMap((p) => p.data) ?? [];

  const { mutate: interest } = useMutation({
    mutationFn: (id: string) => (isDemoDataMode ? Promise.resolve({ id }) : sendInterest(id)),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: queryKeys.interests.sent() }); },
    onError: () => toastManager.error('Failed to send interest'),
  });

  const handleSwipeRight = useCallback(() => {
    const p = profiles[currentIndex];
    if (p != null) interest(p.id);
    setCurrentIndex((i) => i + 1);
    if (currentIndex >= profiles.length - 3 && Boolean(hasNextPage)) void fetchNextPage();
  }, [currentIndex, profiles, interest, hasNextPage, fetchNextPage]);

  const handleSwipeLeft = useCallback(() => {
    setCurrentIndex((i) => i + 1);
    if (currentIndex >= profiles.length - 3 && Boolean(hasNextPage)) void fetchNextPage();
  }, [currentIndex, profiles.length, hasNextPage, fetchNextPage]);

  if (isLoading) return <View style={styles.fill}><ProfileCardSkeleton /></View>;

  const remaining = profiles.slice(currentIndex, currentIndex + 3);

  if (remaining.length === 0) {
    return (
      <View style={[styles.fill, { backgroundColor: colors.background }]}>
        <EmptyState title={t('feed.noMoreCards')} subtitle={t('feed.checkBackLater')} actionLabel={t('feed.refreshFeed')} onAction={() => { setCurrentIndex(0); void qc.invalidateQueries({ queryKey: queryKeys.discovery.all }); }} />
      </View>
    );
  }

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]} testID={testIds.discover.feed}>
      <Text style={[textStyles['headingLg'] as object, { color: colors.textPrimary, padding: spacing.base }]}>{t('feed.title')}</Text>
      <View style={styles.stack}>
        {remaining.slice(0, 3).reverse().map((p, i) => {
          const isTop = i === remaining.slice(0, 3).length - 1;
          return isTop
            ? <ProfileCard key={p.id} profile={p} onSwipeLeft={handleSwipeLeft} onSwipeRight={handleSwipeRight} onPress={() => navigation.navigate('ProfileDetail', { profileId: p.id })} />
            : <View key={p.id} style={[styles.card, { transform: [{ scale: 0.95 - i * 0.02 }, { translateY: -i * 6 }], borderRadius: 16, backgroundColor: colors.cardBackground, zIndex: i }]} />;
        })}
      </View>
      <View style={[styles.actions, { padding: spacing.base, gap: spacing.md }]}>
        <Button label={t('feed.swipeLeft')} variant="outline" onPress={handleSwipeLeft} />
        <Button label={t('feed.sendInterest')} variant="primary" onPress={handleSwipeRight} testID={testIds.discover.sendInterest} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  stack: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { position: 'absolute', width: W - 32, height: H * 0.62, overflow: 'hidden' },
  photo: { width: '100%', height: '100%', borderRadius: 16 },
  info: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.55)' },
  stamp: { position: 'absolute', top: 40, left: 24, borderWidth: 3, paddingHorizontal: 12, paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actions: { flexDirection: 'row', justifyContent: 'center' },
});
