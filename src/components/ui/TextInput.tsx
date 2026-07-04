import React, { forwardRef, useCallback, useState } from 'react';
import { Text, TextInput as RNTextInput, View, StyleSheet } from 'react-native';
import type { TextInputProps as RNProps, ViewStyle } from 'react-native';
import { useTheme } from '@theme/index';

export interface TextInputProps extends RNProps {
  label?: string; error?: string; hint?: string;
  leftIcon?: React.ReactNode; rightIcon?: React.ReactNode;
  isRequired?: boolean; containerStyle?: ViewStyle;
}

export const TextInput = forwardRef<RNTextInput, TextInputProps>(function TextInput({ label, error, hint, leftIcon, rightIcon, isRequired = false, containerStyle, onFocus, onBlur, style, ...rest }, ref) {
  const { colors, radii, spacing, textStyles } = useTheme();
  const [focused, setFocused] = useState(false);
  const hF = useCallback((e: Parameters<NonNullable<RNProps['onFocus']>>[0]) => { setFocused(true); onFocus?.(e); }, [onFocus]);
  const hB = useCallback((e: Parameters<NonNullable<RNProps['onBlur']>>[0]) => { setFocused(false); onBlur?.(e); }, [onBlur]);
  const hasError = error !== undefined && error.length > 0;
  const borderColor = hasError ? colors.error : focused ? colors.borderFocus : colors.border;

  return (
    <View style={[styles.container, containerStyle]}>
      {label != null && <Text style={[textStyles['labelMd'] as object, { color: colors.textSecondary, marginBottom: spacing.xs }]}>{label}{isRequired && <Text style={{ color: colors.error }}>{' *'}</Text>}</Text>}
      <View style={[styles.row, { borderColor, borderRadius: radii.md, backgroundColor: colors.inputBackground, paddingHorizontal: spacing.base, borderWidth: focused ? 1.5 : 1 }]}>
        {leftIcon != null && <View style={styles.li}>{leftIcon}</View>}
        <RNTextInput ref={ref} style={[textStyles['bodyMd'] as object, { flex: 1, color: colors.textPrimary, paddingVertical: spacing.md, minHeight: 48 }, style]} placeholderTextColor={colors.textTertiary} onFocus={hF} onBlur={hB} {...rest} />
        {rightIcon != null && <View style={styles.ri}>{rightIcon}</View>}
      </View>
      {hasError && <Text style={[textStyles['caption'] as object, { color: colors.error, marginTop: spacing.xs }]} accessibilityRole="alert">{error}</Text>}
      {hint != null && !hasError && <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginTop: spacing.xs }]}>{hint}</Text>}
    </View>
  );
});

const styles = StyleSheet.create({ container: {}, row: { flexDirection: 'row', alignItems: 'center' }, li: { marginRight: 8 }, ri: { marginLeft: 8 } });
