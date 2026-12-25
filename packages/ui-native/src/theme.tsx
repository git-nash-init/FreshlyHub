import { useAppStore } from '@freshlyhub/core';
import { colors, elevation, fontFamily, layout, motion, radius, spacing, typography, type ThemeColors, type TypographyKey } from '@freshlyhub/tokens';
import { useColorScheme, type TextStyle } from 'react-native';

export interface Theme {
  colors: ThemeColors;
  isDark: boolean;
  scheme: 'light' | 'dark';
}

/** Resolves the user's theme preference (light, dark or follow the phone). */
export function useTheme(): Theme {
  const preference = useAppStore((s) => s.theme);
  const system = useColorScheme();
  const scheme = preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
  return { colors: colors[scheme], isDark: scheme === 'dark', scheme };
}

/** React Native text style for a type token. */
export function type(variant: TypographyKey): TextStyle {
  const t = typography[variant];
  return {
    fontFamily: fontFamily[t.weight],
    fontSize: t.size,
    lineHeight: t.lineHeight,
    letterSpacing: t.letterSpacing,
    fontVariant: 'tabular' in t && t.tabular ? ['tabular-nums'] : undefined,
  };
}

export { elevation, layout, motion, radius, spacing };
export const shadow = elevation.float.native;
