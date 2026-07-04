import React, { useEffect } from 'react';
import { View } from 'react-native';
import type { ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '@theme/index';

export interface ProgressBarProps { progress: number; height?: number; trackColor?: string; fillColor?: string; animated?: boolean; style?: ViewStyle; accessibilityLabel?: string }

export const ProgressBar = React.memo(function ProgressBar({ progress, height = 4, trackColor, fillColor, animated = true, style, accessibilityLabel }: ProgressBarProps): React.JSX.Element {
  const { colors, radii } = useTheme();
  const w = useSharedValue(Math.min(Math.max(progress, 0), 1));
  useEffect(() => {
    const v = Math.min(Math.max(progress, 0), 1);
    w.value = animated ? withTiming(v, { duration: 400 }) : v;
  }, [progress, animated, w]);
  const aStyle = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View style={[{ height, backgroundColor: trackColor ?? colors.skeleton, borderRadius: radii.full, overflow: 'hidden' }, style]} accessibilityRole="progressbar" accessibilityLabel={accessibilityLabel} accessibilityValue={{ min: 0, max: 1, now: progress }}>
      <Animated.View style={[aStyle, { height: '100%', backgroundColor: fillColor ?? colors.primary, borderRadius: radii.full }]} />
    </View>
  );
});
