import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { useTheme } from '@theme/index';
export default function NotificationSettingsScreen(): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  return (<View style={[styles.c, { backgroundColor: colors.background, padding: spacing.base }]}><Text style={[textStyles['headingMd'] as object, { color: colors.textPrimary }]}>{'NotificationSettingsScreen'}</Text></View>);
}
const styles = StyleSheet.create({ c: { flex: 1 } });
