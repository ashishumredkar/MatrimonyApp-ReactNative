import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TextInput as RNTextInput, Text, View, StyleSheet } from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { useTheme } from '@theme/index';
import { useTypedTranslation } from '@utils/i18n';
import { Button } from '@components/ui';
import { loginWithPhone, sendOtp } from '@api/authApi';
import { isDemoDataMode } from '@constants/apiMode';
import { testIds } from '@constants/testIds';
import { useAuthStore } from '@store/authStore';
import { toastManager } from '@components/ui/Toast';
import type { AuthStackScreenProps } from '@navigation/types';
import type { AuthUser } from '@store/authStore';

const OTP_LENGTH = 6;
type Props = AuthStackScreenProps<'OtpVerify'>;

const mockLoginWithPhone = (phone: string): Promise<AuthUser> =>
  new Promise((resolve) =>
    setTimeout(() => resolve({
      id: 'demo_user_001',
      phone,
      email: 'ashish.demo@matrimony.app',
      displayName: 'Ashish Kumar',
      photoUrl: 'https://randomuser.me/api/portraits/men/10.jpg',
      isProfileComplete: false,
      profileId: null,
      firebaseUid: 'demo_firebase_uid',
    }), 900),
  );

const mockResendOtp = (): Promise<{ expiresIn: number }> =>
  new Promise((resolve) => setTimeout(() => resolve({ expiresIn: 60 }), 600));

export default function OtpVerifyScreen({ route }: Props): React.JSX.Element {
  const { phone, expiresIn } = route.params;
  const { colors, spacing, radii, textStyles } = useTheme();
  const { t } = useTypedTranslation('auth');
  const setUser = useAuthStore((s) => s.setUser);
  const [otp, setOtp] = useState('');
  const [seconds, setSeconds] = useState(expiresIn);
  const inputRef = useRef<RNTextInput>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [seconds]);

  const { mutate: verify, isPending } = useMutation({
    mutationFn: async () => {
      if (isDemoDataMode) return mockLoginWithPhone(phone);
      const res = await loginWithPhone(phone, otp);
      return {
        id: res.user.id,
        phone: res.user.phone,
        email: res.user.email,
        displayName: res.user.displayName,
        photoUrl: res.user.photoUrl,
        isProfileComplete: res.user.isProfileComplete,
        profileId: res.user.profileId,
        firebaseUid: res.user.firebaseUid,
      } satisfies AuthUser;
    },
    onSuccess: (user) => setUser(user),
    onError: () => toastManager.error(t('otp.invalidOtp')),
  });

  const { mutate: resend, isPending: isResending } = useMutation({
    mutationFn: () => (isDemoDataMode ? mockResendOtp() : sendOtp(phone)),
    onSuccess: (d) => { setSeconds(d.expiresIn); setOtp(''); toastManager.success('OTP resent!'); },
  });

  const handleChange = useCallback((text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, OTP_LENGTH);
    setOtp(digits);
    if (digits.length === OTP_LENGTH) verify();
  }, [verify]);

  const boxes = Array.from({ length: OTP_LENGTH }, (_, i) => i);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, padding: spacing.base }]}>
      <Text style={[textStyles['displayMd'] as object, { color: colors.primary, marginBottom: spacing.sm }]}>{t('otp.title')}</Text>
      <Text style={[textStyles['bodyMd'] as object, { color: colors.textSecondary, marginBottom: spacing.sm }]}>{t('otp.subtitle', { phone })}</Text>
      <Text style={[textStyles['caption'] as object, { color: colors.primary, marginBottom: spacing.xl2, fontStyle: 'italic' }]}>
        {isDemoDataMode ? 'Demo mode: enter any 6 digits to continue' : 'Study API: any 6-digit OTP works (see server console)'}
      </Text>
      <View style={[styles.row, { gap: spacing.sm }]}>
        {boxes.map((i) => (
          <View key={i} style={[styles.box, { borderColor: otp.length === i ? colors.primary : colors.border, backgroundColor: colors.surface, borderRadius: radii.md }]}>
            <Text style={[textStyles['headingLg'] as object, { color: colors.textPrimary, textAlign: 'center' }]}>{otp[i] ?? ''}</Text>
          </View>
        ))}
      </View>
      <RNTextInput ref={inputRef} value={otp} onChangeText={handleChange} keyboardType="number-pad" maxLength={OTP_LENGTH} style={styles.hidden} caretHidden autoFocus testID={testIds.auth.otpInput} />
      <Button label={t('otp.verify')} onPress={() => verify()} isLoading={isPending} isDisabled={otp.length < OTP_LENGTH} fullWidth style={{ marginTop: spacing.xl }} />
      <View style={[styles.center, { marginTop: spacing.base }]}>
        {seconds > 0
          ? <Text style={[textStyles['bodyMd'] as object, { color: colors.textTertiary }]}>{t('otp.resendIn', { seconds })}</Text>
          : <Button label={t('otp.resendOtp')} variant="ghost" onPress={() => resend()} isLoading={isResending} />}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({ container: { flex: 1 }, row: { flexDirection: 'row', justifyContent: 'center' }, box: { width: 48, height: 56, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' }, hidden: { position: 'absolute', opacity: 0 }, center: { alignItems: 'center' } });
