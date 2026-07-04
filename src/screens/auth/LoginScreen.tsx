import React, { useCallback, useEffect } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useTheme } from '@theme/index';
import { useTypedTranslation } from '@utils/i18n';
import { Button, TextInput, Divider } from '@components/ui';
import { toastManager } from '@components/ui/Toast';
import { sendOtp } from '@api/authApi';
import { isApiError, isNetworkError } from '@api/errors';
import { tokenStorage } from '@api/tokenStorage';
import { isDemoDataMode } from '@constants/apiMode';
import { testIds } from '@constants/testIds';
import { useAuthStore } from '@store/authStore';
import type { AuthStackScreenProps } from '@navigation/types';

const schema = z.object({ phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number') });
type FormData = z.infer<typeof schema>;
type Props = AuthStackScreenProps<'Login'>;

const mockSendOtp = (_phone: string): Promise<{ expiresIn: number }> =>
  new Promise((resolve) => setTimeout(() => resolve({ expiresIn: 60 }), 800));

function resolveSendOtpError(
  error: unknown,
  t: (key: 'login.sendOtpFailed' | 'login.sendOtpNetworkError' | 'login.sendOtpTimeout' | 'otp.tooManyAttempts') => string,
): string {
  if (isNetworkError(error)) {
    return error.isOffline ? t('login.sendOtpNetworkError') : t('login.sendOtpTimeout');
  }
  if (isApiError(error) && error.statusCode === 429) {
    return t('otp.tooManyAttempts');
  }
  return t('login.sendOtpFailed');
}

export default function LoginScreen({ navigation }: Props): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  const { t } = useTypedTranslation('auth');
  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (!useAuthStore.getState().isAuthenticated) {
      tokenStorage.clearTokens();
    }
  }, []);

  const { mutate, isPending } = useMutation({
    mutationFn: (phone: string) => (isDemoDataMode ? mockSendOtp(phone) : sendOtp(`+91${phone}`)),
    onSuccess: (data, phone) => navigation.navigate('OtpVerify', { phone: `+91${phone}`, expiresIn: data.expiresIn }),
    onError: (error) => toastManager.error(resolveSendOtpError(error, t)),
  });

  const onSubmit = useCallback((data: FormData) => mutate(data.phone), [mutate]);

  return (
    <KeyboardAvoidingView style={[styles.kav, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: spacing.base }]} keyboardShouldPersistTaps="handled">
        <Text style={[textStyles['displayMd'] as object, { color: colors.primary, marginBottom: spacing.sm }]}>{t('login.title')}</Text>
        <Text style={[textStyles['bodyMd'] as object, { color: colors.textSecondary, marginBottom: spacing.xl2 }]}>{t('login.subtitle')}</Text>
        <Controller control={control} name="phone" render={({ field: { value, onChange, onBlur, ref } }) => (
          <TextInput ref={ref} label={t('login.phoneLabel')} placeholder={t('login.phonePlaceholder')} value={value} onChangeText={onChange} onBlur={onBlur} keyboardType="phone-pad" maxLength={10} leftIcon={<Text style={{ color: colors.textSecondary }}>{'🇮🇳 +91'}</Text>} error={errors.phone?.message} isRequired testID={testIds.auth.phoneInput} />
        )} />
        <Button label={t('login.sendOtp')} onPress={handleSubmit(onSubmit)} isLoading={isPending} fullWidth style={{ marginTop: spacing.xl }} testID={testIds.auth.sendOtpButton} />
        <Divider label={t('login.orContinueWith')} style={{ marginVertical: spacing.xl }} />
        <Button label={t('login.googleSignIn')} variant="outline" fullWidth onPress={() => { /* Google SSO */ }} />
        {Platform.OS === 'ios' && <Button label={t('login.appleSignIn')} variant="secondary" fullWidth style={{ marginTop: spacing.md }} onPress={() => { /* Apple SSO */ }} />}
        <View style={[styles.terms, { marginTop: spacing.xl2 }]}>
          <Text style={[textStyles['caption'] as object, { color: colors.textTertiary, textAlign: 'center' }]}>{t('login.termsPrefix')}{' '}<Text style={{ color: colors.primary }}>{t('login.termsLink')}</Text>{' '}{t('login.andText')}{' '}<Text style={{ color: colors.primary }}>{t('login.privacyLink')}</Text></Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ kav: { flex: 1 }, scroll: { flexGrow: 1, justifyContent: 'center' }, terms: {} });
