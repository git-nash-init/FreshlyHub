import { MARK_PATH, MARK_VIEWBOX } from '@freshlyhub/assets';
import { useAppStore } from '@freshlyhub/core';
import { brand, type ThemeColors, type TypographyKey } from '@freshlyhub/tokens';
import * as Haptics from 'expo-haptics';
import { type ReactNode } from 'react';
import {
  ActivityIndicator, Platform, Pressable, Text as RNText, View, type PressableProps, type StyleProp, type TextProps as RNTextProps,
  type TextStyle, type ViewProps, type ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Icon, type IconName } from './icons';
import { layout, radius, shadow, spacing, type, useTheme } from './theme';

type ColorKey = keyof ThemeColors;

// ---------- Text ----------

export interface TextProps extends RNTextProps {
  variant?: TypographyKey;
  color?: ColorKey;
  align?: TextStyle['textAlign'];
  /** Line-through, for crossed-out prices. */
  strike?: boolean;
}

export function Text({ variant = 'bodyMd', color = 'ink', align, strike, style, ...rest }: TextProps) {
  const { colors } = useTheme();
  return (
    <RNText
      {...rest}
      style={[type(variant), { color: colors[color], textAlign: align, textDecorationLine: strike ? 'line-through' : undefined }, style]}
    />
  );
}

// ---------- Tap (pressable with feedback) ----------

export function haptic(kind: 'light' | 'medium' | 'success' | 'error' | 'select' = 'light') {
  if (Platform.OS === 'web') return;
  try {
    if (kind === 'success') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (kind === 'error') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    else if (kind === 'select') void Haptics.selectionAsync();
    else void Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Haptics are a nicety; never let them break an action.
  }
}

export interface TapProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** Visual feedback while pressed. `none` for rows that highlight themselves. */
  feedback?: 'opacity' | 'scale' | 'none';
  /** Buzz on press. Off by default; turn on for primary actions. */
  haptics?: Parameters<typeof haptic>[0];
  /** Accessibility label. Required when the content is only an icon. */
  label?: string;
}

/** Every tappable thing goes through this so press feedback, hit area and labels stay consistent. */
export function Tap({ style, children, feedback = 'opacity', haptics, label, onPress, disabled, hitSlop = 6, ...rest }: TapProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      hitSlop={hitSlop}
      disabled={disabled}
      onPress={(e) => {
        if (haptics) haptic(haptics);
        onPress?.(e);
      }}
      style={({ pressed }) => [
        style,
        pressed && feedback === 'opacity' && { opacity: 0.6 },
        pressed && feedback === 'scale' && { transform: [{ scale: 0.97 }] },
      ]}
      {...rest}
    >
      {children}
    </Pressable>
  );
}

// ---------- Layout helpers ----------

type Space = keyof typeof spacing;

export interface StackProps extends Pick<ViewProps, 'accessibilityLabel' | 'accessibilityRole' | 'accessible' | 'testID' | 'pointerEvents' | 'accessibilityLiveRegion' | 'accessibilityElementsHidden' | 'importantForAccessibility' | 'accessibilityState' | 'accessibilityValue' | 'accessibilityHint'> {
  children?: ReactNode;
  gap?: Space;
  padding?: Space;
  paddingX?: Space;
  paddingY?: Space;
  align?: ViewStyle['alignItems'];
  justify?: ViewStyle['justifyContent'];
  flex?: number;
  wrap?: boolean;
  style?: StyleProp<ViewStyle>;
}

function stackStyle(direction: 'row' | 'column', p: StackProps): ViewStyle {
  return {
    flexDirection: direction,
    gap: p.gap ? spacing[p.gap] : undefined,
    padding: p.padding ? spacing[p.padding] : undefined,
    paddingHorizontal: p.paddingX ? spacing[p.paddingX] : undefined,
    paddingVertical: p.paddingY ? spacing[p.paddingY] : undefined,
    alignItems: p.align ?? (direction === 'row' ? 'center' : undefined),
    justifyContent: p.justify,
    flex: p.flex,
    flexWrap: p.wrap ? 'wrap' : undefined,
  };
}

const a11y = ({ accessibilityLabel, accessibilityRole, accessible, testID, pointerEvents, accessibilityLiveRegion, accessibilityElementsHidden, importantForAccessibility, accessibilityState, accessibilityValue, accessibilityHint }: StackProps) => ({ accessibilityLabel, accessibilityRole, accessible, testID, pointerEvents, accessibilityLiveRegion, accessibilityElementsHidden, importantForAccessibility, accessibilityState, accessibilityValue, accessibilityHint });
export const Row = (p: StackProps) => <View {...a11y(p)} style={[stackStyle('row', p), p.style]}>{p.children}</View>;
export const Col = (p: StackProps) => <View {...a11y(p)} style={[stackStyle('column', p), p.style]}>{p.children}</View>;

export function Divider({ inset = 0, strong }: { inset?: number; strong?: boolean }) {
  const { colors } = useTheme();
  return <View style={{ height: strong ? 8 : 1, backgroundColor: strong ? colors.surfaceSoft : colors.hairlineSoft, marginLeft: inset }} />;
}

// ---------- Buttons ----------

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark';
  size?: 'md' | 'sm';
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  disabled?: boolean;
  /** Stretch to the container width (default for md). */
  block?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Right-aligned detail, e.g. the amount on a pay button. */
  trailing?: string;
}

export function Button({ title, onPress, variant = 'primary', size = 'md', icon, iconRight, loading, disabled, block = size === 'md', style, trailing }: ButtonProps) {
  const { colors } = useTheme();
  const off = disabled || loading;
  const palette: Record<NonNullable<ButtonProps['variant']>, { bg: string; fg: string; border?: string }> = {
    primary: { bg: disabled ? colors.primaryDisabled : colors.primary, fg: colors.onPrimary },
    dark: { bg: disabled ? colors.borderStrong : colors.ink, fg: colors.canvas },
    secondary: { bg: colors.canvas, fg: disabled ? colors.mutedSoft : colors.ink, border: disabled ? colors.hairline : colors.ink },
    ghost: { bg: 'transparent', fg: disabled ? colors.mutedSoft : colors.ink },
    danger: { bg: colors.canvas, fg: colors.error, border: colors.error },
  };
  const c = palette[variant];
  const height = size === 'md' ? layout.buttonHeight : 40;
  return (
    <Tap
      onPress={onPress}
      disabled={off}
      feedback="scale"
      haptics={variant === 'primary' ? 'light' : undefined}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={[
        {
          height,
          borderRadius: size === 'md' ? radius.md : radius.sm,
          backgroundColor: c.bg,
          borderWidth: c.border ? 1 : 0,
          borderColor: c.border,
          paddingHorizontal: size === 'md' ? spacing.lg : spacing.base,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: trailing ? 'space-between' : 'center',
          gap: spacing.sm,
          alignSelf: block ? 'stretch' : 'flex-start',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={c.fg} style={{ flex: trailing ? 1 : undefined }} />
      ) : (
        <>
          <Row gap="sm">
            {icon ? <Icon name={icon} size={size === 'md' ? 20 : 18} color={c.fg} weight="bold" /> : null}
            <RNText style={[type(size === 'md' ? 'buttonMd' : 'buttonSm'), { color: c.fg }]} numberOfLines={1}>
              {title}
            </RNText>
            {iconRight ? <Icon name={iconRight} size={size === 'md' ? 20 : 18} color={c.fg} weight="bold" /> : null}
          </Row>
          {trailing ? <RNText style={[type('buttonMd'), { color: c.fg, fontVariant: ['tabular-nums'] }]}>{trailing}</RNText> : null}
        </>
      )}
    </Tap>
  );
}

export interface IconButtonProps {
  icon: IconName;
  /** What the button does, read by screen readers. */
  label: string;
  onPress?: () => void;
  variant?: 'plain' | 'soft' | 'floating';
  size?: number;
  color?: string;
  weight?: 'regular' | 'bold' | 'fill';
  badge?: number;
  disabled?: boolean;
}

export function IconButton({ icon, label, onPress, variant = 'plain', size = 40, color, weight = 'regular', badge, disabled }: IconButtonProps) {
  const { colors, isDark } = useTheme();
  const bg = variant === 'soft' ? colors.surfaceSoft : variant === 'floating' ? (isDark ? colors.surfaceStrong : colors.canvas) : 'transparent';
  return (
    <Tap
      label={label}
      onPress={onPress}
      disabled={disabled}
      hitSlop={size < layout.minTouch ? (layout.minTouch - size) / 2 : 4}
      style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : 1 }, variant === 'floating' ? shadow : null]}
    >
      <Icon name={icon} size={Math.round(size * 0.52)} color={color} weight={weight} />
      {badge ? (
        <View
          style={{ position: 'absolute', top: 2, right: 0, minWidth: 16, height: 16, borderRadius: 8, paddingHorizontal: 4, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.canvas }}
        >
          <RNText style={[type('badge'), { color: colors.onPrimary, fontSize: 9, lineHeight: 11 }]}>{badge > 9 ? '9+' : badge}</RNText>
        </View>
      ) : null}
    </Tap>
  );
}

/** One-tap switch between the light and dark theme. The choice is saved on this phone; Settings can hand it back to the phone's own setting. */
export function ThemeToggle({ variant = 'soft', size }: Pick<IconButtonProps, 'variant' | 'size'>) {
  const { isDark } = useTheme();
  const setTheme = useAppStore((s) => s.setTheme);
  return <IconButton icon={isDark ? 'Sun' : 'Moon'} label={isDark ? 'Switch to light theme' : 'Switch to dark theme'} variant={variant} size={size} onPress={() => setTheme(isDark ? 'light' : 'dark')} />;
}

// ---------- Small pieces ----------

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  /** For applied filters: shows an X and makes a tap on the chip remove it. */
  onRemove?: () => void;
}

export function Chip({ label, selected, onPress, icon, onRemove }: ChipProps) {
  const { colors } = useTheme();
  const fg = selected ? colors.canvas : colors.ink;
  return (
    <Tap
      onPress={onRemove ?? onPress}
      label={onRemove ? `Remove ${label}` : undefined}
      haptics="select"
      accessibilityState={{ selected: !!selected }}
      style={{
        height: 36, paddingHorizontal: spacing.md + 2, borderRadius: radius.full, flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: selected ? colors.ink : colors.canvas, borderWidth: 1, borderColor: selected ? colors.ink : colors.hairline,
      }}
    >
      {icon ? <Icon name={icon} size={16} color={fg} /> : null}
      <RNText style={[type('caption'), { color: fg }]}>{label}</RNText>
      {onRemove ? <Icon name="X" size={13} color={fg} weight="bold" /> : null}
    </Tap>
  );
}

export interface BadgeProps {
  label: string;
  tone?: 'neutral' | 'success' | 'deal' | 'error' | 'warning' | 'info' | 'dark';
  icon?: IconName;
}

export function Badge({ label, tone = 'neutral', icon }: BadgeProps) {
  const { colors } = useTheme();
  const tones: Record<NonNullable<BadgeProps['tone']>, [string, string]> = {
    neutral: [colors.surfaceStrong, colors.body],
    success: [colors.primaryTint, colors.primary],
    deal: [brand.turmeric, brand.turmericInk],
    error: [colors.errorTint, colors.error],
    warning: [colors.warningTint, colors.warning],
    info: [colors.infoTint, colors.info],
    dark: [colors.ink, colors.canvas],
  };
  const [bg, fg] = tones[tone];
  return (
    <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: bg, paddingHorizontal: 7, paddingVertical: 3, borderRadius: radius.xs + 2 }}>
      {icon ? <Icon name={icon} size={12} color={fg} weight="fill" /> : null}
      <RNText style={[type('badge'), { color: fg }]}>{label}</RNText>
    </View>
  );
}

export function Avatar({ name, color, size = 44 }: { name: string; color?: string; size?: number }) {
  const { colors } = useTheme();
  const letters = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?';
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color ?? colors.ink, alignItems: 'center', justifyContent: 'center' }}>
      <RNText style={[type('titleMd'), { color: color ? '#FFFFFF' : colors.canvas, fontSize: size * 0.38, lineHeight: size * 0.5 }]}>{letters}</RNText>
    </View>
  );
}

export function ProgressBar({ value, color, height = 6 }: { value: number; color?: string; height?: number }) {
  const { colors } = useTheme();
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
      style={{ height, borderRadius: height / 2, backgroundColor: colors.surfaceStrong, overflow: 'hidden' }}
    >
      <View style={{ width: `${pct * 100}%`, height, borderRadius: height / 2, backgroundColor: color ?? colors.primary }} />
    </View>
  );
}

/** Veg / non-veg mark used on Indian food packaging. */
export function DietMark({ diet, size = 14 }: { diet: 'veg' | 'nonveg' | 'none'; size?: number }) {
  if (diet === 'none') return null;
  const c = diet === 'veg' ? '#0C8346' : '#B3261E';
  return (
    <View
      accessibilityLabel={diet === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}
      style={{ width: size, height: size, borderWidth: 1.5, borderColor: c, borderRadius: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' }}
    >
      <View style={{ width: size * 0.42, height: size * 0.42, borderRadius: size, backgroundColor: c }} />
    </View>
  );
}

// ---------- Brand ----------

export interface LogoMarkProps {
  size?: number;
  /** The mark's one colour. Defaults to the brand green (brighter in dark theme). The hub at its centre is a hole. */
  color?: string;
}

export function LogoMark({ size = 32, color }: LogoMarkProps) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox={MARK_VIEWBOX} accessibilityLabel="FreshlyHub">
      <Path d={MARK_PATH} fill={color ?? colors.primary} fillRule="evenodd" />
    </Svg>
  );
}

export function Logo({ size = 28, color, suffix }: { size?: number; color?: string; suffix?: string }) {
  const { colors } = useTheme();
  return (
    <Row gap="xs" accessibilityLabel={suffix ? `FreshlyHub ${suffix}` : 'FreshlyHub'}>
      <LogoMark size={size} color={color} />
      <RNText style={[type('displayMd'), { fontSize: size * 0.72, lineHeight: size, color: color ?? colors.ink, letterSpacing: -0.4 }]}>FreshlyHub</RNText>
      {suffix ? <RNText style={[type('titleSm'), { fontSize: size * 0.5, color: colors.muted, marginLeft: 2, marginTop: size * 0.12 }]}>{suffix}</RNText> : null}
    </Row>
  );
}
