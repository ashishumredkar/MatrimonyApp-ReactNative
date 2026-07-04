import React, { useEffect } from 'react';
import { View } from 'react-native';
import type { ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming, interpolateColor } from 'react-native-reanimated';
import { useTheme } from '@theme/index';

export const Skeleton = React.memo(function Skeleton({ width = '100%', height = 16, borderRadius, style }: { width?: number | `${number}%`; height?: number; borderRadius?: number; style?: ViewStyle }): React.JSX.Element {
  const { colors, radii } = useTheme();
  const p = useSharedValue(0);
  useEffect(() => { p.value = withRepeat(withTiming(1, { duration: 1000 }), -1, true); }, [p]);
  const aStyle = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(p.value, [0, 1], [colors.skeleton, colors.skeletonHighlight]) }));
  return <Animated.View style={[aStyle, { width: width as number, height, borderRadius: borderRadius ?? radii.sm }, style]} />;
});

export const ProfileCardSkeleton = React.memo(function ProfileCardSkeleton({ style }: { style?: ViewStyle }): React.JSX.Element {
  const { spacing } = useTheme();
  return (<View style={[{ padding: spacing.base, gap: spacing.sm }, style]}>
    <Skeleton height={280} borderRadius={12} />
    <Skeleton width="60%" height={20} />
    <Skeleton width="40%" height={16} />
    <Skeleton width="80%" height={16} />
  </View>);
});
