import React, { useCallback, useMemo } from 'react';
import { ActivityIndicator, Pressable, Text, View, StyleSheet } from 'react-native';
import type { PressableProps, ViewStyle, TextStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '@theme/index';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  isDisabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
}

export const Button = React.memo(function Button({ label, variant = 'primary', size = 'md', isLoading = false, isDisabled = false, disabled, leftIcon, rightIcon, fullWidth = false, style, textStyle, onPress, accessibilityLabel, ...rest }: ButtonProps): React.JSX.Element {
  const { colors, radii, spacing, textStyles } = useTheme();
  const inactive = isDisabled || disabled === true;
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const onPressIn = useCallback(() => { scale.value = withSpring(0.96, { damping: 15 }); }, [scale]);
  const onPressOut = useCallback(() => { scale.value = withSpring(1, { damping: 15 }); }, [scale]);

  const cStyle = useMemo((): ViewStyle => {
    const base: ViewStyle = { borderRadius: radii.md, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' };
    if (size === 'sm') { base.paddingHorizontal = spacing.md; base.paddingVertical = spacing.sm; base.minHeight = 36; }
    else if (size === 'lg') { base.paddingHorizontal = spacing.xl; base.paddingVertical = spacing.base; base.minHeight = 56; }
    else { base.paddingHorizontal = spacing.xl; base.paddingVertical = spacing.md; base.minHeight = 48; }
    if (fullWidth) base.width = '100%';
    switch (variant) {
      case 'primary': base.backgroundColor = inactive ? colors.primaryLight : colors.primary; break;
      case 'secondary': base.backgroundColor = inactive ? colors.skeleton : colors.surfaceElevated; break;
      case 'outline': base.backgroundColor = 'transparent'; base.borderWidth = 1.5; base.borderColor = inactive ? colors.border : colors.primary; break;
      case 'ghost': base.backgroundColor = 'transparent'; break;
      case 'danger': base.backgroundColor = inactive ? colors.errorBackground : colors.error; break;
    }
    return base;
  }, [variant, size, inactive, fullWidth, colors, radii, spacing]);

  const lStyle = useMemo((): TextStyle => {
    const base: TextStyle = { ...textStyles['button'] as TextStyle };
    if (size === 'sm') base.fontSize = 13;
    else if (size === 'lg') base.fontSize = 17;
    switch (variant) {
      case 'primary': case 'danger': base.color = colors.textOnPrimary; break;
      case 'secondary': base.color = inactive ? colors.textDisabled : colors.textPrimary; break;
      case 'outline': case 'ghost': base.color = inactive ? colors.textDisabled : colors.primary; break;
    }
    return base;
  }, [variant, size, inactive, colors, textStyles]);

  return (
    <AnimatedPressable style={[animStyle, cStyle, style]} onPress={inactive || isLoading ? undefined : onPress}
      onPressIn={onPressIn} onPressOut={onPressOut}
      accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: inactive || isLoading, busy: isLoading }} {...rest}>
      {isLoading
        ? <ActivityIndicator size="small" color={variant === 'primary' || variant === 'danger' ? colors.textOnPrimary : colors.primary} />
        : (<>
          {leftIcon != null && <View style={styles.il}>{leftIcon}</View>}
          <Text style={[lStyle, textStyle]}>{label}</Text>
          {rightIcon != null && <View style={styles.ir}>{rightIcon}</View>}
        </>)}
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({ il: { marginRight: 8 }, ir: { marginLeft: 8 } });
