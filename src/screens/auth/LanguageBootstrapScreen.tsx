import React, { useCallback } from 'react';
import { View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import type { ListRenderItem } from 'react-native';
import { useTheme } from '@theme/index';
import { useThemeStore } from '@store/themeStore';
import { useTypedTranslation } from '@utils/i18n';
import type { SupportedLanguage } from '@utils/i18n';
import type { AuthStackScreenProps } from '@navigation/types';

const LANGUAGES: { code: SupportedLanguage; name: string; native: string; greet: string }[] = [
  { code: 'en', name: 'English',   native: 'English', greet: 'Welcome!' },
  { code: 'hi', name: 'Hindi',     native: 'हिंदी',   greet: 'स्वागत है!' },
  { code: 'mr', name: 'Marathi',   native: 'मराठी',   greet: 'स्वागत आहे!' },
];

type Props = AuthStackScreenProps<'LanguageBootstrap'>;

export default function LanguageBootstrapScreen({ navigation }: Props): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  const { t } = useTypedTranslation('settings');
  const setLanguage = useThemeStore((s) => s.setLanguage);

  const select = useCallback((code: SupportedLanguage) => {
    setLanguage(code);
    navigation.replace('Login');
  }, [setLanguage, navigation]);

  const renderItem = useCallback<ListRenderItem<typeof LANGUAGES[number]>>(({ item }) => (
    <Pressable style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.border, borderRadius: radii.lg }]} onPress={() => select(item.code)} accessibilityRole="button" accessibilityLabel={t('language.currentLanguage', { language: item.name })} testID={`language.option.${item.code}`}>
      <Text style={[textStyles['headingLg'] as object, { color: colors.textPrimary }]}>{item.greet}</Text>
      <Text style={[textStyles['displayMd'] as object, { color: colors.primary, marginTop: spacing.xs }]}>{item.native}</Text>
      <Text style={[textStyles['bodyMd'] as object, { color: colors.textSecondary, marginTop: spacing.xs }]}>{item.name}</Text>
    </Pressable>
  ), [colors, radii, textStyles, spacing, select, t]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingHorizontal: spacing.base }]}>
      <Text style={[textStyles['displayMd'] as object, { color: colors.primary, textAlign: 'center', marginBottom: spacing.xl2 }]}>
        {'Choose Language / भाषा चुनें / भाषा निवडा'}
      </Text>
      <FlatList data={LANGUAGES} renderItem={renderItem} keyExtractor={(i) => i.code} contentContainerStyle={{ gap: spacing.md }} />
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, justifyContent: 'center' }, card: { padding: 24, borderWidth: 1, alignItems: 'center' } });
