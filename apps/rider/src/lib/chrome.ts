import { useTheme } from '@freshlyhub/ui-native';

/**
 * The partner app's ink-forward chrome: an ink band with light text in the light theme,
 * and a raised dark surface in the dark theme. Every value comes from the theme.
 */
export function useChrome() {
  const { colors, isDark } = useTheme();
  return isDark
    ? { bg: colors.surfaceStrong, fg: colors.ink, sub: colors.body, line: colors.borderStrong }
    : { bg: colors.ink, fg: colors.canvas, sub: colors.hairline, line: colors.muted };
}
