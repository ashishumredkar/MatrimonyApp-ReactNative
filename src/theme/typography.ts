import { fontSize, fontWeight } from './tokens';

export type SupportedLanguage = 'en' | 'hi' | 'mr';

/** Font family switches to NotoSansDevanagari for hi/mr script support. */
export function getFontFamily(lang: SupportedLanguage, variant: 'body' | 'display' = 'body'): string {
  if (lang === 'hi' || lang === 'mr') return 'NotoSansDevanagari';
  return variant === 'display' ? 'PlayfairDisplay-Regular' : 'Inter-Regular';
}

export function getBoldFontFamily(lang: SupportedLanguage, variant: 'body' | 'display' = 'body'): string {
  if (lang === 'hi' || lang === 'mr') return 'NotoSansDevanagari-Bold';
  return variant === 'display' ? 'PlayfairDisplay-Bold' : 'Inter-Bold';
}

function getSemiBoldFamily(lang: SupportedLanguage): string {
  return (lang === 'hi' || lang === 'mr') ? 'NotoSansDevanagari-SemiBold' : 'Inter-SemiBold';
}

function getMediumFamily(lang: SupportedLanguage): string {
  return (lang === 'hi' || lang === 'mr') ? 'NotoSansDevanagari-Medium' : 'Inter-Medium';
}

export interface TextStyleToken {
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  lineHeight: number;
}

export type TextStyles = Record<string, TextStyleToken>;

export function createTextStyles(lang: SupportedLanguage): TextStyles {
  const body       = getFontFamily(lang, 'body');
  const bodyBold   = getBoldFontFamily(lang, 'body');
  const bodySemi   = getSemiBoldFamily(lang);
  const bodyMedium = getMediumFamily(lang);
  const display    = getFontFamily(lang, 'display');
  const displayBold= getBoldFontFamily(lang, 'display');

  const s = (family: string, size: number, weight: string, lhRatio: number): TextStyleToken => ({
    fontFamily: family, fontSize: size, fontWeight: weight, lineHeight: Math.round(size * lhRatio),
  });

  return {
    displayXl:      s(displayBold, fontSize.xl4, fontWeight.bold, 1.2),
    displayLg:      s(displayBold, fontSize.xl3, fontWeight.bold, 1.2),
    displayMd:      s(display,     fontSize.xl2, fontWeight.semiBold, 1.25),
    headingXl:      s(bodyBold,    fontSize.xl,  fontWeight.bold, 1.3),
    headingLg:      s(bodyBold,    fontSize.lg,  fontWeight.bold, 1.3),
    headingMd:      s(bodySemi,    fontSize.md,  fontWeight.semiBold, 1.35),
    headingSm:      s(bodySemi,    fontSize.base,fontWeight.semiBold, 1.35),
    bodyLg:         s(body,        fontSize.md,  fontWeight.regular, 1.6),
    bodyMd:         s(body,        fontSize.base,fontWeight.regular, 1.6),
    bodySm:         s(body,        fontSize.sm,  fontWeight.regular, 1.6),
    bodyMdMedium:   s(bodyMedium,  fontSize.base,fontWeight.medium, 1.5),
    bodySmMedium:   s(bodyMedium,  fontSize.sm,  fontWeight.medium, 1.5),
    labelLg:        s(bodyMedium,  fontSize.base,fontWeight.medium, 1.2),
    labelMd:        s(bodyMedium,  fontSize.sm,  fontWeight.medium, 1.2),
    labelSm:        s(bodyMedium,  fontSize.xs,  fontWeight.medium, 1.2),
    caption:        s(body,        fontSize.xs,  fontWeight.regular, 1.5),
    button:         s(bodySemi,    fontSize.base,fontWeight.semiBold, 1.2),
    buttonSm:       s(bodySemi,    fontSize.sm,  fontWeight.semiBold, 1.2),
  };
}
