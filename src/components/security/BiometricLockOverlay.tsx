import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@components/ui';
import { useTheme } from '@theme/index';

interface Props {
  onUnlock: () => Promise<boolean>;
  isUnlocking: boolean;
}

export function BiometricLockOverlay({ onUnlock, isUnlocking }: Props): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();

  return (
    <View
      style={[styles.overlay, { backgroundColor: colors.background }]}
      accessibilityViewIsModal
      accessibilityLabel="App locked"
    >
      <Text style={{ fontSize: 48, marginBottom: spacing.md }}>{'🔒'}</Text>
      <Text style={[textStyles['headingMd'] as object, { color: colors.textPrimary, textAlign: 'center' }]}>
        {'App Locked'}
      </Text>
      <Text
        style={[
          textStyles['bodySm'] as object,
          { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm, marginBottom: spacing.xl },
        ]}
      >
        {'Use biometrics to unlock and continue browsing profiles.'}
      </Text>

      {isUnlocking ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <Button label="Unlock with Biometrics" variant="primary" onPress={() => void onUnlock()} />
      )}

      <Pressable
        onPress={() => void onUnlock()}
        disabled={isUnlocking}
        style={{ marginTop: spacing.lg }}
        accessibilityRole="button"
        accessibilityLabel="Try again"
      >
        <Text style={[textStyles['bodySm'] as object, { color: colors.primary }]}>{'Try again'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
});
