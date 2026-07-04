import React from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '@theme/index';
import { queryKeys } from '@constants/queryKeys';
import { getMyProfile } from '@api/profileApi';
import { Avatar, Badge, ProgressBar, Skeleton } from '@components/ui';
import { useTypedTranslation } from '@utils/i18n';
import { useAuthStore } from '@store/authStore';
import { performLogout } from '@api/logout';
import { isDemoDataMode } from '@constants/apiMode';
import { DEMO_MY_PROFILE } from '@data/profiles.demo';
import type { ProfileStackScreenProps } from '@navigation/types';

type Props = ProfileStackScreenProps<'MyProfile'>;

type MenuRow = { label: string; icon: string; onPress: () => void; danger?: boolean };

export default function MyProfileScreen({ navigation }: Props): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  const { t } = useTypedTranslation('profile');
  const user = useAuthStore((s) => s.user);

  const { data: profile, isLoading } = useQuery({
    queryKey: queryKeys.profiles.byUser(user?.id ?? ''),
    queryFn: isDemoDataMode ? () => Promise.resolve(DEMO_MY_PROFILE) : getMyProfile,
    enabled: user != null,
    staleTime: isDemoDataMode ? Infinity : undefined,
  });

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: () => void performLogout('manual') },
    ]);
  };

  const accountMenus: MenuRow[] = [
    { icon: '✏️', label: 'Edit Profile',        onPress: () => navigation.navigate('EditProfile') },
    { icon: '✅', label: 'Verify Profile',       onPress: () => navigation.navigate('VerifyProfile') },
    { icon: '💎', label: 'Upgrade Plan',         onPress: () => navigation.navigate('SubscriptionPlans') },
  ];

  const settingsMenus: MenuRow[] = [
    { icon: '🔔', label: 'Notification Settings', onPress: () => navigation.navigate('NotificationSettings') },
    { icon: '👁️', label: 'Privacy Settings',       onPress: () => navigation.navigate('PrivacySettings') },
    { icon: '🌙', label: 'Appearance',             onPress: () => navigation.navigate('AppearanceSettings') },
    { icon: '🌐', label: 'Language',               onPress: () => navigation.navigate('LanguageSettings') },
    { icon: '🛡️', label: 'Blocked Users',          onPress: () => navigation.navigate('BlockedUsers') },
    { icon: '❓', label: 'Help & Support',          onPress: () => navigation.navigate('HelpSupport') },
  ];

  const dangerMenus: MenuRow[] = [
    { icon: '🚪', label: 'Log Out',              onPress: handleLogout,                                danger: true },
    { icon: '🗑️', label: 'Delete Account',       onPress: () => navigation.navigate('DeleteAccount'), danger: true },
  ];

  const renderMenu = (item: MenuRow) => (
    <TouchableOpacity
      key={item.label}
      onPress={item.onPress}
      activeOpacity={0.7}
      style={[styles.menuRow, { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: spacing.base, paddingVertical: spacing.md }]}
    >
      <Text style={{ fontSize: 18, marginRight: spacing.sm, width: 28 }}>{item.icon}</Text>
      <Text style={[textStyles['bodyMd'] as object, { flex: 1, color: item.danger === true ? colors.error : colors.textPrimary }]}>{item.label}</Text>
      <Text style={{ color: colors.textTertiary, fontSize: 16 }}>{'›'}</Text>
    </TouchableOpacity>
  );

  const sectionCard = (children: React.ReactNode) => (
    <View style={[styles.section, { backgroundColor: colors.cardBackground, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: radii.lg, marginHorizontal: spacing.base, marginBottom: spacing.md, overflow: 'hidden' }]}>
      {children}
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: 40 }}>

      {/* ── Profile header card ─────────────────────────────────────────────── */}
      <View style={[styles.headerCard, { backgroundColor: colors.surface, padding: spacing.lg, borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
        <Avatar uri={profile?.profilePhotoUrl} name={profile?.firstName} size="xl" />
        <View style={{ flex: 1, marginLeft: spacing.base }}>
          {isLoading
            ? <Skeleton width={140} height={20} />
            : <Text style={[textStyles['headingLg'] as object, { color: colors.textPrimary }]}>{profile?.firstName ?? ''} {profile?.lastName ?? ''}</Text>
          }
          {profile != null && (
            <Text style={[textStyles['bodySm'] as object, { color: colors.textSecondary, marginTop: 2 }]}>
              {profile.occupation ?? ''}{profile.occupation != null && profile.city != null ? ' · ' : ''}{profile.city ?? ''}
            </Text>
          )}
          <View style={[styles.badgeRow, { marginTop: spacing.xs }]}>
            {profile?.isVerified === true && <Badge label="Verified" variant="verified" size="sm" />}
            {profile?.isPremium === true && <Badge label="Premium" variant="premium" size="sm" style={{ marginLeft: 4 }} />}
          </View>
        </View>
      </View>

      {/* ── Profile completeness ────────────────────────────────────────────── */}
      {profile != null && (
        <View style={{ paddingHorizontal: spacing.base, paddingVertical: spacing.md }}>
          <View style={[styles.row, { marginBottom: spacing.xs }]}>
            <Text style={[textStyles['labelMd'] as object, { color: colors.textTertiary, flex: 1 }]}>{t('completeness.title')}</Text>
            <Text style={[textStyles['labelMd'] as object, { color: colors.primary }]}>{profile.completenessPercent}%</Text>
          </View>
          <ProgressBar progress={profile.completenessPercent / 100} />
        </View>
      )}

      {/* ── Quick info ──────────────────────────────────────────────────────── */}
      {profile != null && (
        <View style={[styles.infoGrid, { marginHorizontal: spacing.base, marginBottom: spacing.md, backgroundColor: colors.cardBackground, borderRadius: radii.lg, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, padding: spacing.md }]}>
          {[
            ['🎂', `${profile.ageYears} yrs`],
            ['📏', `${profile.heightCm} cm`],
            ['🙏', profile.religion],
            ['💼', profile.employmentStatus?.split(' – ')[0] ?? profile.occupation ?? '-'],
          ].map(([icon, val]) => (
            <View key={icon} style={styles.infoChip}>
              <Text style={{ fontSize: 16 }}>{icon}</Text>
              <Text style={[textStyles['caption'] as object, { color: colors.textSecondary, marginLeft: 4 }]}>{val}</Text>
            </View>
          ))}
        </View>
      )}

      {/* ── Account ─────────────────────────────────────────────────────────── */}
      <Text style={[textStyles['labelSm'] as object, { color: colors.textTertiary, paddingHorizontal: spacing.base, marginBottom: spacing.xs, textTransform: 'uppercase', letterSpacing: 1 }]}>{'Account'}</Text>
      {sectionCard(accountMenus.map(renderMenu))}

      {/* ── Settings ────────────────────────────────────────────────────────── */}
      <Text style={[textStyles['labelSm'] as object, { color: colors.textTertiary, paddingHorizontal: spacing.base, marginBottom: spacing.xs, textTransform: 'uppercase', letterSpacing: 1 }]}>{'Settings'}</Text>
      {sectionCard(settingsMenus.map(renderMenu))}

      {/* ── Danger zone ─────────────────────────────────────────────────────── */}
      {sectionCard(dangerMenus.map(renderMenu))}

      <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, textAlign: 'center', marginTop: spacing.sm }]}>
        {'Matrimony App v1.0.0'}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerCard: { flexDirection: 'row', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  infoChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'transparent' },
  section: {},
  menuRow: { flexDirection: 'row', alignItems: 'center' },
});
