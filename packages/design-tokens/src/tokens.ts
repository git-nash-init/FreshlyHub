/**
 * FreshlyHub 2.0 Design System Tokens
 * Aesthetic: Fresh Harvest Editorial
 *
 * Principles:
 * - Warm cream-ivory canvas (#F7F6F0), never harsh pure white glare.
 * - Deep botanical forest (#0B4631) primary anchor, leaf green (#2D8A56) freshness,
 *   harvest vermilion (#E8531E) urgency and conversion accents.
 * - Outfit / Cabinet Grotesk display typography, Plus Jakarta Sans body,
 *   JetBrains Mono for prices, OTPs, ETAs, and order IDs.
 * - Crisp 8px to 14px radii; soft warm elevation instead of heavy black shadows.
 * - 4px base spacing grid.
 */

export type ThemeMode = 'light' | 'dark';

export interface ColorPalette {
  canvas: string;
  surface: string;
  surfaceRaised: string;
  surfaceSunken: string;
  surfaceTint: string;
  border: string;
  borderStrong: string;
  borderFocus: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;
  inkSubtle: string;
  inkOnDark: string;
  inkOnAccent: string;
  forest: string;
  forestHover: string;
  forestActive: string;
  forestSoft: string;
  forestBorder: string;
  leaf: string;
  leafHover: string;
  leafSoft: string;
  vermilion: string;
  vermilionHover: string;
  vermilionSoft: string;
  vermilionBorder: string;
  success: string;
  successBg: string;
  successBorder: string;
  warning: string;
  warningBg: string;
  warningBorder: string;
  danger: string;
  dangerBg: string;
  dangerBorder: string;
  info: string;
  infoBg: string;
  infoBorder: string;
  gold: string;
  goldBg: string;
  overlay: string;
  scrim: string;
}

export const lightColors: ColorPalette = {
  canvas: '#F7F6F0',
  surface: '#FDFCF9',
  surfaceRaised: '#FAF9F4',
  surfaceSunken: '#EFECE3',
  surfaceTint: '#EAE7DC',
  border: '#E3DFD3',
  borderStrong: '#CFCAB8',
  borderFocus: '#0B4631',
  ink: '#141A16',
  inkSecondary: '#3A443D',
  inkMuted: '#58635B',
  inkSubtle: '#6E7870',
  inkOnDark: '#F7F6F0',
  inkOnAccent: '#FDFCF9',
  forest: '#0B4631',
  forestHover: '#083625',
  forestActive: '#06281B',
  forestSoft: '#E3ECE6',
  forestBorder: '#B9CFC1',
  leaf: '#2D8A56',
  leafHover: '#247246',
  leafSoft: '#E3F0E7',
  vermilion: '#E8531E',
  vermilionHover: '#CC4616',
  vermilionSoft: '#FBEAE2',
  vermilionBorder: '#F2C0AA',
  success: '#2D8A56',
  successBg: '#E3F0E7',
  successBorder: '#B6D5C1',
  warning: '#A8620F',
  warningBg: '#F6EDE0',
  warningBorder: '#E1C8A1',
  danger: '#B42A26',
  dangerBg: '#F7E7E5',
  dangerBorder: '#E3B6B4',
  info: '#1C5A6E',
  infoBg: '#E3EEF1',
  infoBorder: '#B4CCD4',
  gold: '#BD7E14',
  goldBg: '#F7EEDC',
  overlay: 'rgba(20, 26, 22, 0.52)',
  scrim: 'rgba(11, 70, 49, 0.12)',
};

export const darkColors: ColorPalette = {
  canvas: '#0F1612',
  surface: '#16201A',
  surfaceRaised: '#1D2A22',
  surfaceSunken: '#0B100D',
  surfaceTint: '#24332A',
  border: '#28382F',
  borderStrong: '#384D41',
  borderFocus: '#4EB378',
  ink: '#F2F0E8',
  inkSecondary: '#C8CFC5',
  inkMuted: '#99A59C',
  inkSubtle: '#7E8B81',
  inkOnDark: '#F2F0E8',
  inkOnAccent: '#FDFCF9',
  forest: '#3EA368',
  forestHover: '#4EB579',
  forestActive: '#2E8954',
  forestSoft: '#163323',
  forestBorder: '#265038',
  leaf: '#4EB378',
  leafHover: '#62C289',
  leafSoft: '#183625',
  vermilion: '#F06A38',
  vermilionHover: '#F58054',
  vermilionSoft: '#351D14',
  vermilionBorder: '#5D301F',
  success: '#4EB378',
  successBg: '#183625',
  successBorder: '#2A593E',
  warning: '#DF9B43',
  warningBg: '#322614',
  warningBorder: '#574122',
  danger: '#E26A63',
  dangerBg: '#341A18',
  dangerBorder: '#5E2E2A',
  info: '#62ADC2',
  infoBg: '#152A31',
  infoBorder: '#264954',
  gold: '#E5AE4E',
  goldBg: '#312614',
  overlay: 'rgba(8, 12, 10, 0.72)',
  scrim: 'rgba(78, 179, 120, 0.12)',
};

export const colors: Record<ThemeMode, ColorPalette> = {
  light: lightColors,
  dark: darkColors,
};

export const typography = {
  fontFamily: {
    display: "'Outfit', 'Cabinet Grotesk', system-ui, -apple-system, sans-serif",
    body: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
  // React Native friendly primary font family names
  fontFamilyNative: {
    display: 'Outfit',
    displayBold: 'Outfit-Bold',
    displaySemiBold: 'Outfit-SemiBold',
    body: 'PlusJakartaSans',
    bodyMedium: 'PlusJakartaSans-Medium',
    bodySemiBold: 'PlusJakartaSans-SemiBold',
    mono: 'JetBrainsMono',
  },
  fontSize: {
    xs: 11,
    sm: 12,
    base: 14,
    md: 15,
    lg: 17,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 38,
    '5xl': 48,
    '6xl': 58,
  },
  fontWeight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  lineHeight: {
    tight: 1.08,
    snug: 1.2,
    normal: 1.45,
    relaxed: 1.6,
  },
  letterSpacing: {
    tighter: '-0.03em',
    tight: '-0.02em',
    normal: '0em',
    wide: '0.02em',
    wider: '0.04em',
  },
} as const;

/** 4px base grid spacing scale */
export const spacing = {
  0: 0,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  2.5: 10,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96,
} as const;

/** Crisp 8px to 14px radii; pill reserved strictly for badges, ETA chips, and cart capsule */
export const radii = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 10,
  lg: 12,
  xl: 14,
  pill: 9999,
} as const;

/** Subtle warm-tinted elevation shadows (never heavy generic black drop shadows) */
export const shadows = {
  light: {
    none: 'none',
    xs: '0 1px 2px rgba(20, 26, 22, 0.04)',
    sm: '0 2px 6px rgba(20, 26, 22, 0.05), 0 1px 2px rgba(20, 26, 22, 0.03)',
    md: '0 6px 18px rgba(20, 26, 22, 0.07), 0 2px 4px rgba(20, 26, 22, 0.04)',
    lg: '0 14px 32px rgba(20, 26, 22, 0.10), 0 4px 8px rgba(20, 26, 22, 0.05)',
    capsule: '0 10px 26px rgba(11, 70, 49, 0.24), 0 2px 6px rgba(20, 26, 22, 0.10)',
  },
  dark: {
    none: 'none',
    xs: '0 1px 2px rgba(0, 0, 0, 0.28)',
    sm: '0 2px 8px rgba(0, 0, 0, 0.34)',
    md: '0 8px 20px rgba(0, 0, 0, 0.42)',
    lg: '0 16px 36px rgba(0, 0, 0, 0.50)',
    capsule: '0 10px 28px rgba(0, 0, 0, 0.54)',
  },
} as const;

export const zIndex = {
  base: 0,
  sticky: 20,
  header: 40,
  floatingCart: 50,
  drawer: 60,
  modal: 70,
  popover: 80,
  toast: 90,
  devtools: 100,
} as const;

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1440,
} as const;

export const motion = {
  duration: {
    instant: 90,
    fast: 150,
    base: 220,
    slow: 320,
    sheet: 360,
  },
  easing: {
    /** Crisp deceleration for entering surfaces and drawers */
    outQuart: 'cubic-bezier(0.25, 1, 0.5, 1)',
    /** Subtle tactile spring for ADD steppers and capsule transitions */
    spring: 'cubic-bezier(0.22, 1.15, 0.36, 1)',
    /** Standard symmetric transition for color/border changes */
    inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  springConfig: {
    snappy: { stiffness: 460, damping: 32, mass: 0.9 },
    gentle: { stiffness: 280, damping: 28, mass: 1 },
    sheet: { stiffness: 360, damping: 34, mass: 1 },
  },
} as const;

export const layout = {
  headerHeightDesktop: 68,
  headerHeightMobile: 58,
  bottomNavHeight: 64,
  cartRailWidth: 348,
  maxContentWidth: 1440,
  cardAspectProduct: '1 / 1',
  touchTargetMin: 44,
} as const;

export const tokens = {
  colors,
  lightColors,
  darkColors,
  typography,
  spacing,
  radii,
  shadows,
  zIndex,
  breakpoints,
  motion,
  layout,
} as const;

export type DesignTokens = typeof tokens;
