import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Switch, Text, View, StyleSheet } from 'react-native';
import { useTheme } from '@theme/index';
import { toastManager } from '@components/ui/Toast';
import {
  authenticateWithBiometrics,
  getBiometricAvailability,
  type BiometricAvailability,
} from '@native/index';
import { useSecurityStore } from '@store/securityStore';
import { useTypedTranslation } from '@utils/i18n';

function biometryLabel(type: BiometricAvailability['biometryType']): string {
  switch (type) {
    case 'faceId':
      return 'Face ID';
    case 'touchId':
      return 'Touch ID';
    case 'biometric':
      return 'fingerprint or face unlock';
    default:
      return 'biometrics';
  }
}

export default function PrivacySettingsScreen(): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  const { t } = useTypedTranslation('settings');
  const biometricLockEnabled = useSecurityStore((s) => s.biometricLockEnabled);
  const setBiometricLockEnabled = useSecurityStore((s) => s.setBiometricLockEnabled);
  const [availability, setAvailability] = useState<BiometricAvailability | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [isToggling, setIsToggling] = useState(false);

  useEffect(() => {
    let mounted = true;
    void getBiometricAvailability()
      .then((result) => {
        if (mounted) setAvailability(result);
      })
      .finally(() => {
        if (mounted) setIsChecking(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleBiometricToggle = useCallback(
    async (nextValue: boolean) => {
      if (isToggling) return;

      if (nextValue) {
        if (availability?.available !== true) {
          toastManager.error(t('privacy.biometricUnavailable'));
          return;
        }
        setIsToggling(true);
        try {
          const auth = await authenticateWithBiometrics(t('privacy.biometricEnableReason'));
          if (!auth.success) return;
          setBiometricLockEnabled(true);
          toastManager.success(t('privacy.biometricEnabled'));
        } finally {
          setIsToggling(false);
        }
        return;
      }

      setBiometricLockEnabled(false);
      toastManager.info(t('privacy.biometricDisabled'));
    },
    [availability?.available, isToggling, setBiometricLockEnabled, t],
  );

  const switchDisabled = isChecking || isToggling || availability?.available !== true;

  return (
    <View style={[styles.c, { backgroundColor: colors.background }]}>
      <View style={{ padding: spacing.base }}>
        <Text style={[textStyles['bodyMd'] as object, { color: colors.textSecondary, marginBottom: spacing.lg }]}>
          {t('privacy.subtitle')}
        </Text>

        <View
          style={[
            styles.row,
            {
              backgroundColor: colors.cardBackground,
              borderColor: colors.border,
              borderWidth: StyleSheet.hairlineWidth,
              borderRadius: radii.lg,
              padding: spacing.md,
            },
          ]}
        >
          <View style={{ flex: 1, marginRight: spacing.md }}>
            <Text style={[textStyles['bodyMdMedium'] as object, { color: colors.textPrimary }]}>
              {t('privacy.biometricLock')}
            </Text>
            <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginTop: 4 }]}>
              {isChecking
                ? t('privacy.biometricChecking')
                : availability?.available === true
                  ? t('privacy.biometricLockHint', {
                      biometry: biometryLabel(availability.biometryType),
                    })
                  : t('privacy.biometricUnavailable')}
            </Text>
          </View>

          {isToggling ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Switch
              value={biometricLockEnabled}
              onValueChange={(value) => void handleBiometricToggle(value)}
              disabled={switchDisabled}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={biometricLockEnabled ? colors.primary : colors.textTertiary}
              accessibilityLabel={t('privacy.biometricLock')}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  c: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
});
