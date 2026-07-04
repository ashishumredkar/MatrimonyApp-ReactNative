import React, { useState } from 'react';
import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useTheme } from '@theme/index';
import { Button, Badge } from '@components/ui';
import { toastManager } from '@components/ui/Toast';
import type { ProfileStackScreenProps } from '@navigation/types';

type Props = ProfileStackScreenProps<'VerifyProfile'>;

interface VerificationStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  status: 'verified' | 'pending' | 'not_started';
  benefit: string;
}

const STEPS: VerificationStep[] = [
  {
    id: 'phone',
    title: 'Mobile Number',
    description: 'Your mobile number has been verified via OTP.',
    icon: '📱',
    status: 'verified',
    benefit: 'Builds trust with matches',
  },
  {
    id: 'aadhaar',
    title: 'Aadhaar Card',
    description: 'Verify with your 12-digit Aadhaar number. Your details stay private.',
    icon: '🪪',
    status: 'pending',
    benefit: 'Get Verified badge on profile',
  },
  {
    id: 'photo',
    title: 'Photo Verification',
    description: 'Take a live selfie to confirm your profile photos are genuine.',
    icon: '🤳',
    status: 'not_started',
    benefit: 'Appear higher in search results',
  },
  {
    id: 'income',
    title: 'Income Proof',
    description: 'Upload your salary slip or ITR to verify your annual income.',
    icon: '💼',
    status: 'not_started',
    benefit: 'Verified income shown on profile',
  },
  {
    id: 'education',
    title: 'Education Certificate',
    description: 'Upload your degree certificate to verify your qualifications.',
    icon: '🎓',
    status: 'not_started',
    benefit: 'Verified education shown on profile',
  },
];

export default function VerifyProfileScreen({ navigation }: Props): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  const [steps, setSteps] = useState<VerificationStep[]>(STEPS);

  const verifiedCount = steps.filter((s) => s.status === 'verified').length;

  const handleVerify = (stepId: string) => {
    if (stepId === 'aadhaar') {
      toastManager.info('Aadhaar verification — redirecting to DigiLocker');
      setTimeout(() => {
        setSteps((prev) => prev.map((s) => s.id === stepId ? { ...s, status: 'verified' } : s));
        toastManager.success('Aadhaar verified successfully!');
      }, 1500);
    } else if (stepId === 'photo') {
      toastManager.info('Opening camera for selfie verification…');
      setTimeout(() => {
        setSteps((prev) => prev.map((s) => s.id === stepId ? { ...s, status: 'verified' } : s));
        toastManager.success('Photo verified successfully!');
      }, 2000);
    } else {
      toastManager.info(`${stepId} verification — coming soon`);
    }
  };

  const statusBadge = (status: VerificationStep['status']) => {
    if (status === 'verified') return <Badge label="Verified" variant="verified" size="sm" />;
    if (status === 'pending') return <Badge label="In Review" variant="default" size="sm" />;
    return null;
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.base, paddingBottom: 40 }}>
      {/* Hero */}
      <Text style={[textStyles['headingXl'] as object, { color: colors.textPrimary, marginBottom: spacing.xs }]}>{'Verify Your Profile'}</Text>
      <Text style={[textStyles['bodyMd'] as object, { color: colors.textSecondary, marginBottom: spacing.lg }]}>
        {'Verified profiles get 3× more interest. Complete all steps to earn the Verified badge.'}
      </Text>

      {/* Progress bar */}
      <View style={[styles.progressWrap, { backgroundColor: colors.skeleton, borderRadius: radii.full, marginBottom: spacing.xl }]}>
        <View style={[styles.progressFill, { backgroundColor: colors.primary, borderRadius: radii.full, width: `${(verifiedCount / steps.length) * 100}%` as `${number}%` }]} />
      </View>
      <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, marginTop: -spacing.md, marginBottom: spacing.xl }]}>
        {verifiedCount} of {steps.length} verifications complete
      </Text>

      {/* Steps */}
      {steps.map((step) => (
        <View key={step.id} style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: step.status === 'verified' ? colors.success ?? '#00c853' : colors.border, borderWidth: 1, borderRadius: radii.lg, padding: spacing.base, marginBottom: spacing.md }]}>
          <View style={styles.row}>
            <Text style={{ fontSize: 28, marginRight: spacing.sm }}>{step.icon}</Text>
            <View style={{ flex: 1 }}>
              <View style={[styles.row, { marginBottom: 2 }]}>
                <Text style={[textStyles['bodyMdMedium'] as object, { color: colors.textPrimary, flex: 1 }]}>{step.title}</Text>
                {statusBadge(step.status)}
              </View>
              <Text style={[textStyles['bodySm'] as object, { color: colors.textSecondary }]}>{step.description}</Text>
              <Text style={[textStyles['caption'] as object, { color: colors.primary, marginTop: spacing.xs }]}>{'✓ '}{step.benefit}</Text>
            </View>
          </View>
          {step.status !== 'verified' && (
            <Button
              label={step.status === 'pending' ? 'View Status' : 'Verify Now'}
              variant={step.status === 'pending' ? 'secondary' : 'outline'}
              size="sm"
              style={{ marginTop: spacing.md }}
              onPress={() => handleVerify(step.id)}
            />
          )}
        </View>
      ))}

      {verifiedCount === steps.length && (
        <View style={[styles.successBanner, { backgroundColor: colors.success ?? '#00c853', borderRadius: radii.lg, padding: spacing.lg, marginTop: spacing.md }]}>
          <Text style={[textStyles['headingMd'] as object, { color: '#fff', textAlign: 'center' }]}>{'🎉 Fully Verified!'}</Text>
          <Text style={[textStyles['bodyMd'] as object, { color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginTop: spacing.xs }]}>
            {'Your profile now shows the Verified badge and ranks higher in search.'}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  progressWrap: { height: 8 },
  progressFill: { height: 8 },
  card: {},
  row: { flexDirection: 'row', alignItems: 'center' },
  successBanner: {},
});
