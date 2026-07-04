/**
 * Shared chrome for every onboarding step.
 */
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@theme/index';
import { Button } from '@components/ui';
import { testIds } from '@constants/testIds';

export const ONBOARDING_TOTAL = 8;

interface ShellProps {
  step: number;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onBack?: () => void;
  onContinue: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  isLoading?: boolean;
}

export function OnboardingShell({
  step, title, subtitle, children, onBack, onContinue,
  continueLabel = 'Continue', continueDisabled = false, isLoading = false,
}: ShellProps): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  const insets = useSafeAreaInsets();
  const pct = Math.round((step / ONBOARDING_TOTAL) * 100);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Progress header */}
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: spacing.base, paddingBottom: spacing.md, backgroundColor: colors.surface, borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }}>
        <View style={[styles.row, { marginBottom: 8 }]}>
          {onBack != null && (
            <TouchableOpacity onPress={onBack} hitSlop={12} style={{ marginRight: spacing.sm }}>
              <Text style={{ fontSize: 22, color: colors.primary }}>{'←'}</Text>
            </TouchableOpacity>
          )}
          <Text style={[textStyles['labelSm'] as object, { color: colors.textTertiary, flex: 1 }]}>{`Step ${step} of ${ONBOARDING_TOTAL}`}</Text>
          <Text style={[textStyles['labelSm'] as object, { color: colors.primary }]}>{`${pct}%`}</Text>
        </View>
        <View style={[styles.barTrack, { backgroundColor: colors.skeleton, borderRadius: radii.full }]}>
          <View style={{ height: 6, borderRadius: radii.full, backgroundColor: colors.primary, width: `${pct}%` as `${number}%` }} />
        </View>
        <Text style={[textStyles['headingLg'] as object, { color: colors.textPrimary, marginTop: spacing.md }]}>{title}</Text>
        {subtitle != null && (
          <Text style={[textStyles['bodyMd'] as object, { color: colors.textSecondary, marginTop: spacing.xs }]}>{subtitle}</Text>
        )}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.base, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>

      <View style={{ backgroundColor: colors.surface, borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: spacing.base, paddingTop: spacing.md, paddingBottom: Math.max(insets.bottom, spacing.md) }}>
        <Button label={continueLabel} variant="primary" onPress={onContinue} isLoading={isLoading} isDisabled={continueDisabled} fullWidth testID={testIds.onboarding.continueButton} />
      </View>
    </KeyboardAvoidingView>
  );
}

// ── Field label wrapper ─────────────────────────────────────────────────────────
export function Field({ label, children }: { label: string; children: React.ReactNode }): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={[textStyles['labelSm'] as object, { color: colors.textTertiary, marginBottom: spacing.xs }]}>{label}</Text>
      {children}
    </View>
  );
}

// ── Simple text input ───────────────────────────────────────────────────────────
export function TInput({ value, onChangeText, placeholder, keyboardType, multiline, maxLength, testID }: {
  value: string; onChangeText: (v: string) => void;
  placeholder?: string; keyboardType?: 'default' | 'numeric' | 'number-pad' | 'email-address' | 'phone-pad';
  multiline?: boolean; maxLength?: number; testID?: string;
}): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textTertiary}
      keyboardType={keyboardType}
      multiline={multiline}
      maxLength={maxLength}
      numberOfLines={multiline ? 3 : 1}
      testID={testID}
      style={[
        textStyles['bodyMd'] as object,
        {
          color: colors.textPrimary,
          backgroundColor: colors.inputBackground,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radii.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          minHeight: multiline ? 72 : 44,
          textAlignVertical: multiline ? 'top' : 'center',
        },
      ]}
    />
  );
}

// ── Chip group (single or multi-select) ────────────────────────────────────────
export function ChipGroup({ options, selected, onToggle }: {
  options: string[]; selected: string[]; onToggle: (val: string) => void;
}): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  return (
    <View style={styles.chipWrap}>
      {options.map((opt) => {
        const active = selected.includes(opt);
        return (
          <TouchableOpacity key={opt} activeOpacity={0.75} onPress={() => onToggle(opt)}
            style={[styles.chip, { borderColor: active ? colors.primary : colors.border, backgroundColor: active ? colors.primaryLight : colors.surface, borderRadius: radii.full, paddingHorizontal: spacing.md, paddingVertical: spacing.sm }]}>
            <Text style={[textStyles['bodySm'] as object, { color: active ? colors.primary : colors.textSecondary, fontWeight: active ? '600' : '400' }]}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  barTrack: { height: 6 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1.5 },
});
