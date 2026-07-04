import React from 'react';
import { Text, View } from 'react-native';
import type { ViewStyle } from 'react-native';
import { useTheme } from '@theme/index';
import { Button } from './Button';

export interface EmptyStateProps { title: string; subtitle?: string; icon?: React.ReactNode; actionLabel?: string; onAction?: () => void; style?: ViewStyle }

export const EmptyState = React.memo(function EmptyState({ title, subtitle, icon, actionLabel, onAction, style }: EmptyStateProps): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  return (
    <View style={[{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl2 }, style]}>
      {icon != null && <View style={{ marginBottom: spacing.base }}>{icon}</View>}
      <Text style={[textStyles['headingMd'] as object, { color: colors.textPrimary, textAlign: 'center', marginBottom: spacing.sm }]}>{title}</Text>
      {subtitle != null && <Text style={[textStyles['bodyMd'] as object, { color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.xl }]}>{subtitle}</Text>}
      {actionLabel != null && onAction != null && <Button label={actionLabel} onPress={onAction} variant="outline" />}
    </View>
  );
});
