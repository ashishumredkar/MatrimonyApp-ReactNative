import React, { useCallback } from 'react';
import { Alert, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useTheme } from '@theme/index';
import { Button, Divider } from '@components/ui';
import { useTypedTranslation } from '@utils/i18n';
import { useAuthStore } from '@store/authStore';
import { performLogout } from '@api/logout';
import type { ProfileStackScreenProps } from '@navigation/types';

type Props = ProfileStackScreenProps<'Settings'>;

export default function SettingsScreen({ navigation }: Props): React.JSX.Element {
  const { colors, spacing, textStyles } = useTheme();
  const { t } = useTypedTranslation('settings');
  const user = useAuthStore((s) => s.user);

  const handleLogout = useCallback(() => {
    Alert.alert(t('logout.confirmTitle'), t('logout.confirmMessage'), [
      { text: t('logout.cancel'), style: 'cancel' },
      { text: t('logout.confirm'), style: 'destructive', onPress: () => void performLogout('manual') },
    ]);
  }, [t]);

  const row = (label: string, onPress: () => void): React.JSX.Element => (
    <View key={label} onTouchEnd={onPress} style={[styles.row, { borderBottomColor: colors.border, borderBottomWidth: 1, padding: spacing.base }]}>
      <Text style={[textStyles['bodyMd'] as object, { color: colors.textPrimary, flex: 1 }]}>{label}</Text>
      <Text style={{ color: colors.textTertiary }}>{'›'}</Text>
    </View>
  );

  return (
    <ScrollView style={{ backgroundColor: colors.background }}>
      <Text style={[textStyles['headingLg'] as object, { color: colors.textPrimary, padding: spacing.base }]}>{t('screen.title')}</Text>
      <Divider />
      {row(t('screen.privacy'), () => navigation.navigate('PrivacySettings'))}
      {row(t('screen.notifications'), () => navigation.navigate('NotificationSettings'))}
      {row(t('screen.appearance'), () => navigation.navigate('AppearanceSettings'))}
      {row(t('screen.language'), () => navigation.navigate('LanguageSettings'))}
      {row(t('screen.subscription'), () => navigation.navigate('Subscription'))}
      <Divider style={{ marginVertical: 8 }} />
      {row(t('screen.helpSupport'), () => navigation.navigate('HelpSupport'))}
      {row(t('screen.deleteAccount'), () => navigation.navigate('DeleteAccount'))}
      <View style={{ padding: spacing.base }}>
        <Button label={t('screen.logout')} variant="danger" onPress={handleLogout} fullWidth />
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center' } });
