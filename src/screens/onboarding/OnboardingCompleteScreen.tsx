import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@theme/index';
import { useAuthStore } from '@store/authStore';
import { Button } from '@components/ui';
import { testIds } from '@constants/testIds';
import type { OnboardingStackScreenProps } from '@navigation/types';

type Props = OnboardingStackScreenProps<'OnboardingComplete'>;

export default function OnboardingCompleteScreen({ navigation: _nav }: Props): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  // Celebration pulse animation
  const scale = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 400, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, [scale, opacity]);

  const handleStart = () => {
    // Mark profile as complete → RootNavigator will switch to Main tabs
    if (user != null) {
      setUser({ ...user, isProfileComplete: true, profileId: user.profileId ?? 'new_profile' });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View style={[styles.heroWrap, { opacity, transform: [{ scale }] }]}>
        <Text style={styles.emoji}>{'🎉'}</Text>
      </Animated.View>

      <Text style={[textStyles['displayMd'] as object, { color: colors.textPrimary, textAlign: 'center', marginTop: spacing.xl }]}>
        {'Profile Complete!'}
      </Text>
      <Text style={[textStyles['bodyLg'] as object, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm, paddingHorizontal: spacing.xl }]}>
        {`Welcome to Matrimony, ${user?.displayName?.split(' ')[0] ?? 'there'}! Your profile is live and matches are being calculated right now.`}
      </Text>

      <View style={[styles.statsRow, { marginTop: spacing.xl }]}>
        {[
          { icon: '👀', label: 'Profile is live' },
          { icon: '💌', label: 'Receive interests' },
          { icon: '💬', label: 'Chat with matches' },
        ].map(({ icon, label }) => (
          <View key={label} style={[styles.stat, { backgroundColor: colors.cardBackground, borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: spacing.md }]}>
            <Text style={{ fontSize: 26, textAlign: 'center' }}>{icon}</Text>
            <Text style={[textStyles['caption'] as object, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={{ paddingHorizontal: spacing.xl, marginTop: spacing.xxl ?? spacing.xl * 1.5 }}>
        <Button label="View My Matches →" variant="primary" onPress={handleStart} fullWidth testID={testIds.onboarding.startButton} />
        <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, textAlign: 'center', marginTop: spacing.md }]}>
          {'You can edit your profile anytime from the Profile tab.'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heroWrap:   { alignItems: 'center', justifyContent: 'center' },
  emoji:      { fontSize: 80 },
  statsRow:   { flexDirection: 'row', gap: 10, paddingHorizontal: 16 },
  stat:       { flex: 1, alignItems: 'center' },
});
