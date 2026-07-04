import React from 'react';
import { Text, View } from 'react-native';
import type { ViewStyle } from 'react-native';
import { useTheme } from '@theme/index';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'premium' | 'verified';

export const Badge = React.memo(function Badge({ label, variant = 'default', size = 'md', style }: { label: string; variant?: BadgeVariant; size?: 'sm' | 'md'; style?: ViewStyle }): React.JSX.Element {
  const { colors, radii, spacing, textStyles } = useTheme();
  const { bg, fg } = (() => {
    switch (variant) {
      case 'success': case 'verified': return { bg: colors.successBackground, fg: colors.success };
      case 'warning': return { bg: colors.warningBackground, fg: colors.warning };
      case 'error': return { bg: colors.errorBackground, fg: colors.error };
      case 'info': return { bg: colors.infoBackground, fg: colors.info };
      case 'premium': return { bg: colors.accent, fg: colors.textOnAccent };
      default: return { bg: colors.primaryLight, fg: colors.primary };
    }
  })();
  return (
    <View style={[{ backgroundColor: bg, borderRadius: radii.full, paddingHorizontal: size === 'sm' ? spacing.sm : spacing.md, paddingVertical: size === 'sm' ? 2 : spacing.xs, alignSelf: 'flex-start' }, style]}>
      <Text style={[size === 'sm' ? textStyles['caption'] as object : textStyles['labelSm'] as object, { color: fg }]}>{label}</Text>
    </View>
  );
});
