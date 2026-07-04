import React from 'react';
import { Text, View } from 'react-native';
import type { ViewStyle } from 'react-native';
import { useTheme } from '@theme/index';

export const Divider = React.memo(function Divider({ label, style }: { label?: string; style?: ViewStyle }): React.JSX.Element {
  const { colors, textStyles } = useTheme();
  if (label != null) {
    return (<View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.divider }} />
      <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginHorizontal: 12 }]}>{label}</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.divider }} />
    </View>);
  }
  return <View style={[{ height: 1, backgroundColor: colors.divider }, style]} />;
});
