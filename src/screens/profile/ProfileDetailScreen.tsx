import React, { useCallback, useRef, useState } from 'react';
import {
  Dimensions, FlatList, NativeScrollEvent, NativeSyntheticEvent,
  ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@theme/index';
import { queryKeys } from '@constants/queryKeys';
import { getProfileById } from '@api/profileApi';
import { sendInterest, shortlistProfile } from '@api/interestApi';
import { blockUser } from '@api/matchApi';
import { isDemoDataMode } from '@constants/apiMode';
import { DEMO_PROFILE_DETAILS, DEMO_PROFILES } from '@data/profiles.demo';
import { QUERY_STALE_TIME } from '@constants/index';
import { Button, Badge, CachedImage, Divider, Skeleton } from '@components/ui';
import { useTypedTranslation } from '@utils/i18n';
import { toastManager } from '@components/ui/Toast';
import type { DiscoverStackScreenProps } from '@navigation/types';

const { width: W } = Dimensions.get('window');
const PHOTO_H = W * 1.1;

type Props = DiscoverStackScreenProps<'ProfileDetail'>;

function getDemoProfileById(profileId: string) {
  const detail = DEMO_PROFILE_DETAILS[profileId];
  if (detail != null) return Promise.resolve(detail);
  const summary = DEMO_PROFILES.find((p) => p.id === profileId);
  if (summary == null) return Promise.reject(new Error('Profile not found'));
  return Promise.resolve({
    ...summary,
    aboutMe: `${summary.firstName} is from ${summary.city}.`,
    weightKg: 55,
    highestQualification: summary.occupation ?? 'Graduate',
    employmentStatus: 'Employed - Private Sector',
    manglikStatus: 'no' as const,
    diet: 'Vegetarian',
    smoking: 'No',
    drinking: 'No',
    hobbies: ['Reading', 'Travel'],
    languagesKnown: [summary.motherTongue, 'Hindi', 'English'],
    siblings: 1,
    familyType: 'Nuclear',
    familyValues: 'Moderate',
    verificationStatus: (summary.isVerified ? 'verified' : 'unverified') as 'verified' | 'unverified',
    createdAt: '2024-06-01T10:00:00Z',
    updatedAt: new Date().toISOString(),
    photos: [{ id: `ph_${summary.id}_1`, url: summary.profilePhotoUrl ?? '', blurhash: undefined, isProfile: true, order: 1 }],
    partnerPreferences: {
      ageMin: 25,
      ageMax: 33,
      religions: [summary.religion],
      castes: [],
      educations: [],
      professions: [],
      maritalStatuses: ['Never Married'],
      openToAllReligions: false,
      openToAllCastes: true,
    },
  });
}

// ── dot indicators ─────────────────────────────────────────────────────────────
function Dots({ count, active, colors }: { count: number; active: number; colors: { primary: string; textOnPrimary: string } }) {
  if (count <= 1) return null;
  return (
    <View style={styles.dotsRow}>
      {Array.from({ length: count }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            { backgroundColor: i === active ? '#fff' : 'rgba(255,255,255,0.45)', width: i === active ? 16 : 6 },
          ]}
        />
      ))}
    </View>
  );
}

// ── info chip ──────────────────────────────────────────────────────────────────
function InfoChip({ icon, text, colors, textStyles }: { icon: string; text: string; colors: { surface: string; textPrimary: string; border: string }; textStyles: Record<string, object> }) {
  return (
    <View style={[styles.chip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={{ fontSize: 14, marginRight: 4 }}>{icon}</Text>
      <Text style={[textStyles['bodySm'] as object, { color: colors.textPrimary }]}>{text}</Text>
    </View>
  );
}

export default function ProfileDetailScreen({ route, navigation }: Props): React.JSX.Element {
  const { profileId } = route.params;
  const { colors, spacing, radii, textStyles } = useTheme();
  const { t } = useTypedTranslation('profile');
  const qc = useQueryClient();
  const flatRef = useRef<FlatList>(null);
  const [photoIdx, setPhotoIdx] = useState(0);

  const { data: profile, isLoading } = useQuery({
    queryKey: queryKeys.profiles.detail(profileId),
    queryFn: () => (isDemoDataMode ? getDemoProfileById(profileId) : getProfileById(profileId)),
    staleTime: isDemoDataMode ? Infinity : QUERY_STALE_TIME.PROFILE,
  });

  const invalidate = useCallback(() => {
    void qc.invalidateQueries({ queryKey: queryKeys.profiles.detail(profileId) });
  }, [qc, profileId]);

  const { mutate: doInterest, isPending: sending } = useMutation({
    mutationFn: () => (isDemoDataMode ? Promise.resolve({ id: profileId }) : sendInterest(profileId)),
    onSuccess: () => { toastManager.success(t('actions.interestSent')); invalidate(); },
    onError: () => toastManager.error('Could not send interest. Try again.'),
  });
  const { mutate: doShortlist, isPending: shortlisting } = useMutation({
    mutationFn: () => (isDemoDataMode ? Promise.resolve({ id: profileId }) : shortlistProfile(profileId)),
    onSuccess: () => { toastManager.success('Added to shortlist ♥'); invalidate(); },
  });
  const { mutate: doBlock } = useMutation({
    mutationFn: () => (isDemoDataMode ? Promise.resolve(undefined) : blockUser(profileId)),
    onSuccess: () => navigation.goBack(),
  });

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / W);
    setPhotoIdx(idx);
  };

  const openPhotos = (index: number) => {
    if (profile == null) return;
    navigation.navigate('FullScreenPhotos', {
      photoUrls: profile.photos.map((p) => p.url),
      initialIndex: index,
    });
  };

  // ── loading skeleton ────────────────────────────────────────────────────────
  if (isLoading || profile == null) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Skeleton height={PHOTO_H} style={{ borderRadius: 0 }} />
        <View style={{ padding: spacing.base }}>
          <Skeleton width="55%" height={26} style={{ marginBottom: spacing.sm }} />
          <Skeleton width="75%" height={16} style={{ marginBottom: spacing.xs }} />
          <Skeleton width="40%" height={14} />
        </View>
      </View>
    );
  }

  const photos = profile.photos;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>

        {/* ── Photo pager ───────────────────────────────────────────────────── */}
        <View style={{ height: PHOTO_H, backgroundColor: '#000' }}>
          <FlatList
            ref={flatRef}
            data={photos}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(p) => p.id}
            onScroll={onScroll}
            scrollEventThrottle={16}
            renderItem={({ item, index }) => (
              <TouchableOpacity activeOpacity={0.95} onPress={() => openPhotos(index)}>
                <CachedImage
                  uri={item.url}
                  style={{ width: W, height: PHOTO_H }}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            )}
          />

          {/* Dot indicators */}
          <Dots count={photos.length} active={photoIdx} colors={{ primary: colors.primary, textOnPrimary: colors.textOnPrimary }} />

          {/* Counter badge */}
          {photos.length > 1 && (
            <View style={[styles.counter, { backgroundColor: 'rgba(0,0,0,0.45)' }]}>
              <Text style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>{`${photoIdx + 1} / ${photos.length}`}</Text>
            </View>
          )}

          {/* Tap to expand hint */}
          <TouchableOpacity style={styles.expandBtn} onPress={() => openPhotos(photoIdx)}>
            <View style={[styles.expandBadge, { backgroundColor: 'rgba(0,0,0,0.45)' }]}>
              <Text style={{ color: '#fff', fontSize: 11 }}>{'⛶  View all'}</Text>
            </View>
          </TouchableOpacity>

          {/* Gradient overlay at bottom for name */}
          <View style={styles.nameOverlay} pointerEvents="none">
            <Text style={[textStyles['headingXl'] as object, { color: '#fff' }]}>
              {profile.firstName} {profile.lastName}, {profile.ageYears}
            </Text>
            <View style={styles.badgeRow}>
              {profile.isVerified === true && <Badge label="Verified ✓" variant="verified" size="sm" />}
              {profile.isPremium === true && <Badge label="Premium" variant="premium" size="sm" style={{ marginLeft: 6 }} />}
            </View>
            <Text style={[textStyles['bodyMd'] as object, { color: 'rgba(255,255,255,0.85)', marginTop: 2 }]}>
              {[profile.occupation, profile.city].filter(Boolean).join(' · ')}
            </Text>
          </View>
        </View>

        {/* ── Info chips row ─────────────────────────────────────────────────── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.base, paddingVertical: spacing.md, gap: 8 }}>
          <InfoChip icon="🎂" text={`${profile.ageYears} yrs`} colors={colors} textStyles={textStyles} />
          <InfoChip icon="📏" text={`${profile.heightCm} cm`} colors={colors} textStyles={textStyles} />
          <InfoChip icon="🙏" text={profile.religion} colors={colors} textStyles={textStyles} />
          {profile.caste != null && <InfoChip icon="🏡" text={profile.caste} colors={colors} textStyles={textStyles} />}
          <InfoChip icon="💼" text={profile.maritalStatus} colors={colors} textStyles={textStyles} />
          {profile.motherTongue != null && <InfoChip icon="🗣️" text={profile.motherTongue} colors={colors} textStyles={textStyles} />}
          {profile.lastActiveAt != null && <InfoChip icon="🕐" text={profile.lastActiveAt} colors={colors} textStyles={textStyles} />}
        </ScrollView>

        <View style={{ paddingHorizontal: spacing.base }}>
          <Divider style={{ marginBottom: spacing.base }} />

          {/* About */}
          {profile.aboutMe != null && (
            <>
              <Text style={[textStyles['headingMd'] as object, { color: colors.textPrimary, marginBottom: spacing.sm }]}>{t('detail.about')}</Text>
              <Text style={[textStyles['bodyMd'] as object, { color: colors.textSecondary, lineHeight: 22, marginBottom: spacing.lg }]}>{profile.aboutMe}</Text>
            </>
          )}

          {/* Details grid */}
          <Text style={[textStyles['headingMd'] as object, { color: colors.textPrimary, marginBottom: spacing.sm }]}>{t('detail.basicInfo')}</Text>
          <View style={[styles.detailGrid, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg }]}>
            {[
              ['Religion', profile.religion],
              ['Caste', profile.caste ?? '-'],
              ['Mother Tongue', profile.motherTongue],
              ['Height', `${profile.heightCm} cm`],
              ['Marital Status', profile.maritalStatus],
              ['Education', profile.highestQualification ?? '-'],
              ['Profession', profile.occupation ?? '-'],
              ['Employment', profile.employmentStatus ?? '-'],
              ['Annual Income', profile.annualIncome ?? '-'],
              ['Diet', profile.diet ?? '-'],
            ].map(([k, v], i, arr) => (
              <View key={k} style={[styles.detailRow, { borderBottomColor: colors.border, borderBottomWidth: i < arr.length - 1 ? StyleSheet.hairlineWidth : 0, paddingVertical: spacing.sm, paddingHorizontal: spacing.md }]}>
                <Text style={[textStyles['labelSm'] as object, { color: colors.textTertiary, width: 120 }]}>{k}</Text>
                <Text style={[textStyles['bodyMd'] as object, { color: colors.textPrimary, flex: 1 }]}>{v}</Text>
              </View>
            ))}
          </View>

          {/* Hobbies */}
          {(profile.hobbies?.length ?? 0) > 0 && (
            <View style={{ marginTop: spacing.lg }}>
              <Text style={[textStyles['headingMd'] as object, { color: colors.textPrimary, marginBottom: spacing.sm }]}>{'Hobbies & Interests'}</Text>
              <View style={styles.hobbiesRow}>
                {profile.hobbies?.map((h) => (
                  <View key={h} style={[styles.hobbyChip, { backgroundColor: colors.primaryLight, borderRadius: radii.full }]}>
                    <Text style={[textStyles['caption'] as object, { color: colors.primary, fontWeight: '600' }]}>{h}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* ── Sticky CTA bar ────────────────────────────────────────────────────── */}
      <View style={[styles.cta, { backgroundColor: colors.surface, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, padding: spacing.base, gap: spacing.sm }]}>
        {profile.interestStatus === 'none' && (
          <Button label={t('detail.sendInterest')} isLoading={sending} onPress={() => doInterest()} fullWidth />
        )}
        {profile.interestStatus === 'received' && (
          <View style={[styles.row, { gap: spacing.sm }]}>
            <Button label={t('detail.acceptInterest')} variant="primary" style={{ flex: 1 }} onPress={() => toastManager.info('Accept interest')} />
            <Button label={t('detail.declineInterest')} variant="outline" style={{ flex: 1 }} onPress={() => toastManager.info('Declined')} />
          </View>
        )}
        {profile.interestStatus === 'matched' && (
          <Button label="💬  Send a Message" variant="primary" onPress={() => toastManager.info('Navigate to chat')} fullWidth />
        )}
        <View style={[styles.row, { gap: spacing.sm }]}>
          <Button label="♡  Shortlist" variant="secondary" isLoading={shortlisting} onPress={() => doShortlist()} style={{ flex: 1 }} />
          <Button label="⊘  Block" variant="ghost" onPress={() => doBlock()} style={{ flex: 1 }} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dotsRow:     { position: 'absolute', bottom: 80, alignSelf: 'center', flexDirection: 'row', gap: 5, alignItems: 'center' },
  dot:         { height: 6, borderRadius: 3 },
  counter:     { position: 'absolute', top: 14, right: 14, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  expandBtn:   { position: 'absolute', bottom: 14, right: 14 },
  expandBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16 },
  nameOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, paddingBottom: 20, backgroundColor: 'rgba(0,0,0,0)', backgroundImage: undefined },
  badgeRow:    { flexDirection: 'row', marginTop: 4 },
  chip:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  detailGrid:  { borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  detailRow:   { flexDirection: 'row', alignItems: 'center' },
  hobbiesRow:  { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  hobbyChip:   { paddingHorizontal: 12, paddingVertical: 5 },
  cta:         { position: 'absolute', bottom: 0, left: 0, right: 0 },
  row:         { flexDirection: 'row', alignItems: 'center' },
});
