import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { useTranslation } from 'react-i18next';

import { lightColors, darkColors } from './colors';
import { spacing, radii, shadow, zIndex, fontSize, fontWeight } from './tokens';
import { createTextStyles } from './typography';
import type { ColorScheme } from './colors';
import type { TextStyles, SupportedLanguage } from './typography';

export type ColorSchemeName = 'light' | 'dark' | 'system';

export interface Theme {
  colors: ColorScheme;
  spacing: typeof spacing;
  radii: typeof radii;
  shadow: typeof shadow;
  zIndex: typeof zIndex;
  fontSize: typeof fontSize;
  fontWeight: typeof fontWeight;
  textStyles: TextStyles;
  isDark: boolean;
  language: SupportedLanguage;
}

interface ThemeContextValue {
  theme: Theme;
  colorSchemeName: ColorSchemeName;
  setColorScheme: (s: ColorSchemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const system = useColorScheme();
  const { i18n } = useTranslation();
  const [schemeName, setSchemeName] = useState<ColorSchemeName>('system');

  const isDark = useMemo(() => {
    if (schemeName === 'system') return system === 'dark';
    return schemeName === 'dark';
  }, [schemeName, system]);

  const language = (i18n.language ?? 'en') as SupportedLanguage;

  const theme = useMemo<Theme>(() => ({
    colors: isDark ? darkColors : lightColors,
    spacing, radii, shadow, zIndex, fontSize, fontWeight,
    textStyles: createTextStyles(language),
    isDark,
    language,
  }), [isDark, language]);

  const setColorScheme = useCallback((s: ColorSchemeName) => setSchemeName(s), []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, colorSchemeName: schemeName, setColorScheme }),
    [theme, schemeName, setColorScheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (ctx === undefined) throw new Error('useTheme must be inside ThemeProvider');
  return ctx.theme;
}

export function useThemeControls(): { colorSchemeName: ColorSchemeName; setColorScheme: (s: ColorSchemeName) => void } {
  const ctx = useContext(ThemeContext);
  if (ctx === undefined) throw new Error('useThemeControls must be inside ThemeProvider');
  return { colorSchemeName: ctx.colorSchemeName, setColorScheme: ctx.setColorScheme };
}
