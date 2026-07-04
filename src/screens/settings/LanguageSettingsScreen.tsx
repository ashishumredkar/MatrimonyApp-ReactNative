import React, { useCallback } from 'react';
import { FlatList, Pressable, Text, View, StyleSheet } from 'react-native';
import { useTheme } from '@theme/index';
import { useTypedTranslation } from '@utils/i18n';
import { useThemeStore } from '@store/themeStore';
import { toastManager } from '@components/ui/Toast';
import type { SupportedLanguage } from '@utils/i18n';

const LANGS: { code: SupportedLanguage; nativeName: string; name: string }[] = [
  { code: 'en', nativeName: 'English',  name: 'English' },
  { code: 'hi', nativeName: 'हिंदी',   name: 'Hindi' },
  { code: 'mr', nativeName: 'मराठी',   name: 'Marathi' },
];

export default function LanguageSettingsScreen(): React.JSX.Element {
  const { colors, spacing, radii, textStyles } = useTheme();
  const { t } = useTypedTranslation('settings');
  const { selectedLanguage, setLanguage } = useThemeStore();

  const select = useCallback((code: SupportedLanguage) => {
    setLanguage(code);
    const n = LANGS.find((l) => l.code === code)?.name ?? code;
    toastManager.success(t('language.changed', { language: n }));
  }, [setLanguage, t]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing.base }}>
      <Text style={[textStyles['headingLg'] as object, { color: colors.textPrimary, marginBottom: spacing.xl }]}>{t('language.title')}</Text>
      <FlatList data={LANGS} keyExtractor={(i) => i.code}
        renderItem={({ item }) => {
          const active = selectedLanguage === item.code;
          return (
            <Pressable onPress={() => select(item.code)} accessibilityRole="radio" accessibilityState={{ checked: active }}
              style={[styles.card, { backgroundColor: active ? colors.primaryLight : colors.surface, borderColor: active ? colors.primary : colors.border, borderWidth: active ? 2 : 1, borderRadius: radii.lg, padding: spacing.base, marginBottom: spacing.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
              <View>
                <Text style={[textStyles['headingMd'] as object, { color: colors.textPrimary }]}>{item.nativeName}</Text>
                <Text style={[textStyles['caption'] as object, { color: colors.textSecondary }]}>{item.name}</Text>
              </View>
              {active && <Text style={{ color: colors.primary, fontSize: 22 }}>{'✓'}</Text>}
            </Pressable>
          );
        }} />
    </View>
  );
}
const styles = StyleSheet.create({ card: {} });
