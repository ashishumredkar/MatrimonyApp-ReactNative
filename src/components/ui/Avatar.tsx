import React from 'react';
import { View, StyleSheet } from 'react-native';
import type { ViewStyle } from 'react-native';
import { useTheme } from '@theme/index';
import { CachedImage } from './CachedImage';
import { getInitials } from '@utils/formatters';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
const SIZES: Record<AvatarSize, number> = { xs: 24, sm: 32, md: 40, lg: 56, xl: 80, '2xl': 112 };

export interface AvatarProps { uri?: string | null; name?: string; size?: AvatarSize; isOnline?: boolean; style?: ViewStyle; accessibilityLabel?: string }

export const Avatar = React.memo(function Avatar({ uri, name, size = 'md', isOnline, style, accessibilityLabel }: AvatarProps): React.JSX.Element {
  const { colors, radii } = useTheme();
  const d = SIZES[size];
  const initials = name != null ? getInitials(name) : '?';
  const dotSize = Math.max(8, d * 0.2);
  return (
    <View style={[styles.container, style]}>
      <CachedImage uri={uri} style={{ width: d, height: d, borderRadius: radii.full }} fallbackInitials={initials} fallbackBackgroundColor={colors.primaryLight} cacheControl="immutable" priority="high" accessibilityLabel={accessibilityLabel ?? `Avatar of ${name ?? 'user'}`} />
      {isOnline === true && <View style={[styles.dot, { width: dotSize, height: dotSize, borderRadius: dotSize / 2, backgroundColor: colors.success, borderColor: colors.background }]} />}
    </View>
  );
});

const styles = StyleSheet.create({ container: { position: 'relative' }, dot: { position: 'absolute', bottom: 0, right: 0, borderWidth: 2 } });
