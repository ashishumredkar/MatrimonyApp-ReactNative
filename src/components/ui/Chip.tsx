import React from 'react';
import { Pressable, Text } from 'react-native';
import type { ViewStyle } from 'react-native';
import { useTheme } from '@theme/index';

export interface ChipProps { label: string; isSelected?: boolean; onPress?: () => void; style?: ViewStyle; isDisabled?: boolean }

export const Chip = React.memo(function Chip({ label, isSelected = false, onPress, style, isDisabled = false }: ChipProps): React.JSX.Element {
  const { colors, radii, spacing, textStyles } = useTheme();
  const bg = isSelected ? colors.primary : colors.surface;
  const fg = isSelected ? colors.textOnPrimary : colors.textSecondary;
  const border = isSelected ? colors.primary : colors.border;
  return (
    <Pressable onPress={isDisabled ? undefined : onPress} accessibilityRole="checkbox" accessibilityState={{ checked: isSelected, disabled: isDisabled }}
      style={[{ backgroundColor: bg, borderColor: border, borderWidth: 1, borderRadius: radii.full, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, opacity: isDisabled ? 0.5 : 1, alignSelf: 'flex-start' }, style]}>
      <Text style={[textStyles['labelMd'] as object, { color: fg }]}>{label}</Text>
    </Pressable>
  );
});
