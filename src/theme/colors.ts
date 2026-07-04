import { palette } from './tokens';

export interface ColorScheme {
  background: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  accent: string;
  accentLight: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textDisabled: string;
  textOnPrimary: string;
  textOnAccent: string;
  textInverse: string;
  border: string;
  borderStrong: string;
  borderFocus: string;
  divider: string;
  success: string;
  successBackground: string;
  warning: string;
  warningBackground: string;
  error: string;
  errorBackground: string;
  info: string;
  infoBackground: string;
  skeleton: string;
  skeletonHighlight: string;
  overlay: string;
  tabBarBackground: string;
  tabBarActive: string;
  tabBarInactive: string;
  cardBackground: string;
  inputBackground: string;
}

export const lightColors: ColorScheme = {
  background:       palette.warmWhite,
  surface:          palette.white,
  surfaceElevated:  palette.white,
  primary:          palette.saffron500,
  primaryLight:     palette.saffron100,
  primaryDark:      palette.saffron700,
  accent:           palette.maroon500,
  accentLight:      palette.maroon100,
  textPrimary:      palette.gray900,
  textSecondary:    palette.gray600,
  textTertiary:     palette.gray400,
  textDisabled:     palette.gray300,
  textOnPrimary:    palette.white,
  textOnAccent:     palette.white,
  textInverse:      palette.white,
  border:           palette.gray200,
  borderStrong:     palette.gray300,
  borderFocus:      palette.saffron500,
  divider:          palette.gray100,
  success:          palette.success500,
  successBackground:palette.success50,
  warning:          palette.warning500,
  warningBackground:palette.warning50,
  error:            palette.error500,
  errorBackground:  palette.error50,
  info:             palette.info500,
  infoBackground:   palette.info50,
  skeleton:         palette.gray100,
  skeletonHighlight:palette.gray200,
  overlay:          palette.overlay,
  tabBarBackground: palette.white,
  tabBarActive:     palette.saffron500,
  tabBarInactive:   palette.gray400,
  cardBackground:   palette.white,
  inputBackground:  palette.gray50,
};

export const darkColors: ColorScheme = {
  background:       '#0F0E0D',
  surface:          '#1C1A18',
  surfaceElevated:  '#2A2724',
  primary:          palette.saffron400,
  primaryLight:     palette.saffron900,
  primaryDark:      palette.saffron300,
  accent:           palette.maroon300,
  accentLight:      palette.maroon900,
  textPrimary:      palette.gray50,
  textSecondary:    palette.gray300,
  textTertiary:     palette.gray500,
  textDisabled:     palette.gray700,
  textOnPrimary:    palette.white,
  textOnAccent:     palette.white,
  textInverse:      palette.gray900,
  border:           '#2E2B28',
  borderStrong:     '#3D3A36',
  borderFocus:      palette.saffron400,
  divider:          '#1E1C1A',
  success:          palette.success500,
  successBackground:'#0A1F0E',
  warning:          palette.warning500,
  warningBackground:'#1F1600',
  error:            palette.error500,
  errorBackground:  '#1F0808',
  info:             palette.info500,
  infoBackground:   '#051527',
  skeleton:         '#2A2724',
  skeletonHighlight:'#3A3733',
  overlay:          'rgba(0,0,0,0.7)',
  tabBarBackground: '#1C1A18',
  tabBarActive:     palette.saffron400,
  tabBarInactive:   palette.gray600,
  cardBackground:   '#1C1A18',
  inputBackground:  '#1C1A18',
};
