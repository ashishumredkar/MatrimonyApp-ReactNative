/** Design tokens — single source of truth for all visual values. */

export const palette = {
  // Brand — Saffron + Deep Maroon
  saffron50:  '#FFF3EE',
  saffron100: '#FFE4D6',
  saffron200: '#FFC5A3',
  saffron300: '#FF9F6A',
  saffron400: '#FF7B3D',
  saffron500: '#E8572A',  // PRIMARY
  saffron600: '#D44520',
  saffron700: '#B83518',
  saffron800: '#962A13',
  saffron900: '#7A2110',

  maroon50:  '#FDF0F0',
  maroon100: '#FADDDD',
  maroon200: '#F5B0B0',
  maroon300: '#E87E7E',
  maroon400: '#C94A4A',
  maroon500: '#8B1A1A',  // ACCENT
  maroon600: '#7A1515',
  maroon700: '#641010',
  maroon800: '#510D0D',
  maroon900: '#3D0A0A',

  // Neutrals
  white:      '#FFFFFF',
  warmWhite:  '#FFF8F3',  // default background
  gray50:     '#FAFAFA',
  gray100:    '#F5F5F5',
  gray200:    '#E8E8E8',
  gray300:    '#D4D4D4',
  gray400:    '#A3A3A3',
  gray500:    '#737373',
  gray600:    '#525252',
  gray700:    '#404040',
  gray800:    '#262626',
  gray900:    '#171717',
  black:      '#000000',

  // Status
  success500: '#22C55E',
  success50:  '#F0FDF4',
  warning500: '#F59E0B',
  warning50:  '#FFFBEB',
  error500:   '#EF4444',
  error50:    '#FEF2F2',
  info500:    '#3B82F6',
  info50:     '#EFF6FF',

  overlay:      'rgba(0,0,0,0.5)',
  overlayLight: 'rgba(0,0,0,0.2)',
} as const;

export const spacing = {
  xs:   4,
  sm:   8,
  md:   12,
  base: 16,
  lg:   20,
  xl:   24,
  xl2:  32,
  xl3:  48,
  xl4:  64,
} as const;

export const radii = {
  sm:   4,
  md:   8,    // cards
  lg:   12,
  xl:   16,   // bottom sheets
  xl2:  24,
  full: 9999, // pills / avatars
} as const;

export const fontSize = {
  xs:   11,
  sm:   13,
  base: 15,
  md:   17,
  lg:   19,
  xl:   22,
  xl2:  26,
  xl3:  30,
  xl4:  36,
} as const;

export const fontWeight = {
  regular:   '400' as const,
  medium:    '500' as const,
  semiBold:  '600' as const,
  bold:      '700' as const,
  extraBold: '800' as const,
} as const;

export const shadow = {
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2,  elevation: 1 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.10, shadowRadius: 4,  elevation: 3 },
  lg: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8,  elevation: 6 },
  xl: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.20, shadowRadius: 16, elevation: 12 },
} as const;

export const zIndex = {
  base:   0,
  card:   10,
  drawer: 100,
  modal:  200,
  toast:  300,
  banner: 400,
} as const;
