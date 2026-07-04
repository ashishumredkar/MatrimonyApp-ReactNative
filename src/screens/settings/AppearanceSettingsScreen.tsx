import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet, Switch } from 'react-native';
import { useTheme, useThemeControls } from '@theme/index';
import type { ColorSchemeName } from '@theme/index';

type Option = { value: ColorSchemeName; label: string; icon: string; description: string };

const OPTIONS: Option[] = [
  { value: 'light',  icon: '☀️',  label: 'Light',        description: 'Always use light background' },
  { value: 'dark',   icon: '🌙',  label: 'Dark',         description: 'Always use dark background' },
  { value: 'system', icon: '📱',  label: 'System',       description: 'Follow your device setting' },
];

export default function AppearanceSettingsScreen(): React.JSX.Element {
  const { colors, spacing, radii, textStyles, isDark } = useTheme();
  const { colorSchemeName, setColorScheme } = useThemeControls();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ padding: spacing.base }}>
        <Text style={[textStyles['bodyMd'] as object, { color: colors.textSecondary, marginBottom: spacing.lg }]}>
          {'Choose how Matrimony looks on this device.'}
        </Text>

        {/* Theme picker */}
        {OPTIONS.map((opt) => {
          const selected = colorSchemeName === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              activeOpacity={0.75}
              onPress={() => setColorScheme(opt.value)}
              style={[
                styles.row,
                {
                  backgroundColor: selected ? colors.primaryLight : colors.cardBackground,
                  borderColor: selected ? colors.primary : colors.border,
                  borderWidth: selected ? 2 : StyleSheet.hairlineWidth,
                  borderRadius: radii.lg,
                  padding: spacing.md,
                  marginBottom: spacing.sm,
                },
              ]}
            >
              <Text style={{ fontSize: 26, marginRight: spacing.md }}>{opt.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[textStyles['bodyMdMedium'] as object, { color: colors.textPrimary }]}>{opt.label}</Text>
                <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginTop: 2 }]}>{opt.description}</Text>
              </View>
              <View style={[styles.radio, { borderColor: selected ? colors.primary : colors.borderStrong }]}>
                {selected && <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Preview strip */}
        <View style={[styles.preview, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: radii.lg, marginTop: spacing.lg, padding: spacing.md }]}>
          <Text style={[textStyles['labelSm'] as object, { color: colors.textTertiary, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 1 }]}>{'Live Preview'}</Text>
          <View style={[styles.previewBar, { backgroundColor: colors.primary, borderRadius: radii.sm, padding: spacing.sm, marginBottom: spacing.sm }]}>
            <Text style={[textStyles['bodyMdMedium'] as object, { color: colors.textOnPrimary }]}>{'Primary colour — Saffron'}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {[colors.background, colors.surface, colors.cardBackground, colors.border, colors.skeleton].map((c, i) => (
              <View key={i} style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: c, borderWidth: 1, borderColor: colors.border }} />
            ))}
          </View>
          <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginTop: spacing.sm }]}>
            {isDark ? '🌙 Dark mode active' : '☀️ Light mode active'}
          </Text>
        </View>

        <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginTop: spacing.lg, textAlign: 'center' }]}>
          {'Theme change takes effect immediately.\nFont and accent colour customisation — coming soon.'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row:      { flexDirection: 'row', alignItems: 'center' },
  radio:    { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  preview:  {},
  previewBar: {},
});
