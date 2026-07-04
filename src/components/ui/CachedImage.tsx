import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ImageStyle, ViewStyle } from 'react-native';
import FastImage from 'react-native-fast-image';
import type { Source } from 'react-native-fast-image';
import * as Sentry from '@sentry/react-native';
import { useTheme } from '@theme/index';

export interface CachedImageProps {
  uri: string | null | undefined;
  style?: ImageStyle;
  containerStyle?: ViewStyle;
  cacheControl?: 'immutable' | 'web';
  priority?: 'low' | 'normal' | 'high';
  resizeMode?: 'contain' | 'cover' | 'stretch' | 'center';
  fallbackInitials?: string;
  fallbackBackgroundColor?: string;
  onLoad?: () => void;
  onError?: () => void;
  accessibilityLabel?: string;
}

export const CachedImage = React.memo(function CachedImage({ uri, style, containerStyle, cacheControl = 'immutable', priority = 'normal', resizeMode = 'cover', fallbackInitials, fallbackBackgroundColor, onLoad, onError, accessibilityLabel }: CachedImageProps): React.JSX.Element {
  const { colors, textStyles } = useTheme();
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const handleError = useCallback(() => {
    setHasError(true); onError?.();
    if (uri != null) Sentry.addBreadcrumb({ category: 'image', message: `Image load failed: ${uri}`, level: 'warning' });
  }, [uri, onError]);

  const handleLoad = useCallback(() => { setLoaded(true); onLoad?.(); }, [onLoad]);

  if (hasError || uri == null) {
    if (fallbackInitials != null) {
      return (<View style={[style as ViewStyle, containerStyle, { backgroundColor: fallbackBackgroundColor ?? colors.primaryLight, alignItems: 'center', justifyContent: 'center' }]} accessibilityLabel={accessibilityLabel}>
        <Text style={[textStyles['headingMd'] as object, { color: colors.primary }]}>{fallbackInitials.slice(0, 2).toUpperCase()}</Text>
      </View>);
    }
    return <View style={[style as ViewStyle, containerStyle, { backgroundColor: colors.skeleton }]} accessibilityLabel={accessibilityLabel} />;
  }

  const source: Source = { uri, priority: FastImage.priority[priority], cache: FastImage.cacheControl[cacheControl] };
  const rmMap = { contain: FastImage.resizeMode.contain, cover: FastImage.resizeMode.cover, stretch: FastImage.resizeMode.stretch, center: FastImage.resizeMode.center } as const;

  return (
    <View style={[containerStyle, { overflow: 'hidden' }]}>
      {!loaded && <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.skeleton }]} />}
      <FastImage source={source} style={style} resizeMode={rmMap[resizeMode]} onLoad={handleLoad} onError={handleError} accessibilityLabel={accessibilityLabel ?? 'Image'} />
    </View>
  );
});
