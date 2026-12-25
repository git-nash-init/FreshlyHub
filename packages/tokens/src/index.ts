/**
 * FreshlyHub design tokens. Source of truth: /DESIGN.md.
 * Used by React Native (StyleSheet) and mirrored for the web in tokens.css.
 */

export const lightColors = {
  primary: '#0C8346',
  primaryActive: '#096B39',
  primaryDisabled: '#B9DDC8',
  primaryTint: '#E7F5EC',
  deal: '#FFC83D',
  dealInk: '#3D2C00',
  ink: '#1F2421',
  body: '#3D4340',
  muted: '#6B716D',
  mutedSoft: '#959B97',
  hairline: '#DFE2DF',
  hairlineSoft: '#ECEEEC',
  borderStrong: '#C2C7C3',
  canvas: '#FFFFFF',
  surfaceSoft: '#F6F7F6',
  surfaceStrong: '#EEF0EE',
  surfaceCard: '#FFFFFF',
  onPrimary: '#FFFFFF',
  error: '#C13515',
  errorTint: '#FCEBE7',
  warning: '#A8620F',
  warningTint: '#FBF1DF',
  info: '#1C5A8E',
  infoTint: '#E6F0F9',
  star: '#1F2421',
  scrim: 'rgba(0,0,0,0.5)',
  photoScrim: 'rgba(0,0,0,0.45)',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ThemeColors = { [K in keyof typeof lightColors]: string };

export const darkColors: ThemeColors = {
  primary: '#34C27A',
  primaryActive: '#2AA667',
  primaryDisabled: '#1E4A33',
  primaryTint: '#14301F',
  deal: '#FFC83D',
  dealInk: '#3D2C00',
  ink: '#F2F4F2',
  body: '#D3D8D4',
  muted: '#9BA39E',
  mutedSoft: '#6F7772',
  hairline: '#2C322E',
  hairlineSoft: '#222723',
  borderStrong: '#465049',
  canvas: '#101311',
  surfaceSoft: '#181C19',
  surfaceStrong: '#202521',
  surfaceCard: '#181C19',
  onPrimary: '#06200F',
  error: '#FF8A70',
  errorTint: '#3A1810',
  warning: '#F0B25A',
  warningTint: '#33260F',
  info: '#7DB8F0',
  infoTint: '#11263A',
  star: '#F2F4F2',
  scrim: 'rgba(0,0,0,0.6)',
  photoScrim: 'rgba(0,0,0,0.5)',
  white: '#FFFFFF',
  black: '#000000',
};

export const colors = { light: lightColors as ThemeColors, dark: darkColors };
export type ThemeName = keyof typeof colors;

/** Rider app keeps the same system; only the app chrome leans on ink. */
export const brand = {
  teaLeaf: '#0C8346',
  turmeric: '#FFC83D',
  turmericInk: '#3D2C00',
  ink: '#1F2421',
} as const;

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  section: 64,
} as const;
export type SpacingKey = keyof typeof spacing;

export const radius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 32,
  full: 9999,
} as const;

export type FontWeightKey = 'regular' | 'medium' | 'semibold' | 'bold';

/** Font family names as registered with expo-font (one face per weight). */
export const fontFamily: Record<FontWeightKey, string> = {
  regular: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
};

export const fontWeight: Record<FontWeightKey, '400' | '500' | '600' | '700'> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

export interface TypeStyle {
  size: number;
  weight: FontWeightKey;
  lineHeight: number;
  letterSpacing: number;
  tabular?: boolean;
}

export const typography = {
  etaDisplay: { size: 40, weight: 'bold', lineHeight: 44, letterSpacing: -0.8, tabular: true },
  displayXl: { size: 28, weight: 'bold', lineHeight: 35, letterSpacing: -0.3 },
  displayLg: { size: 22, weight: 'semibold', lineHeight: 28, letterSpacing: -0.3 },
  displayMd: { size: 20, weight: 'bold', lineHeight: 26, letterSpacing: -0.2 },
  displaySm: { size: 18, weight: 'semibold', lineHeight: 24, letterSpacing: -0.1 },
  titleMd: { size: 16, weight: 'semibold', lineHeight: 21, letterSpacing: 0 },
  titleSm: { size: 14, weight: 'semibold', lineHeight: 18, letterSpacing: 0 },
  bodyMd: { size: 16, weight: 'regular', lineHeight: 24, letterSpacing: 0 },
  bodySm: { size: 14, weight: 'regular', lineHeight: 20, letterSpacing: 0 },
  caption: { size: 13, weight: 'medium', lineHeight: 17, letterSpacing: 0 },
  captionSm: { size: 12, weight: 'regular', lineHeight: 16, letterSpacing: 0 },
  badge: { size: 11, weight: 'semibold', lineHeight: 13, letterSpacing: 0 },
  price: { size: 15, weight: 'bold', lineHeight: 18, letterSpacing: 0, tabular: true },
  priceLg: { size: 22, weight: 'bold', lineHeight: 26, letterSpacing: -0.2, tabular: true },
  buttonMd: { size: 16, weight: 'semibold', lineHeight: 20, letterSpacing: 0 },
  buttonSm: { size: 14, weight: 'semibold', lineHeight: 18, letterSpacing: 0 },
  tabLabel: { size: 11, weight: 'semibold', lineHeight: 13, letterSpacing: 0 },
} as const satisfies Record<string, TypeStyle>;
export type TypographyKey = keyof typeof typography;

/** The single shadow tier ("float"). Native + web forms. */
export const elevation = {
  float: {
    native: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    css: '0 0 0 1px rgba(0,0,0,0.02), 0 2px 6px rgba(0,0,0,0.04), 0 4px 8px rgba(0,0,0,0.10)',
  },
} as const;

export const motion = {
  duration: { fast: 140, base: 220, sheet: 280, slow: 420 },
  spring: { add: { damping: 16, stiffness: 260, mass: 0.7 } },
} as const;

export const layout = {
  gutter: 16,
  tabBarHeight: 64,
  cartBarHeight: 56,
  buttonHeight: 52,
  inputHeight: 56,
  minTouch: 44,
  maxContentWidth: 1280,
} as const;
