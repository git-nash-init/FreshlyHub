import { Icon, Radio, Row, Tap, Text, layout, spacing, useTheme, type IconName } from '@freshlyhub/ui-native';
import type { ComponentRef, ReactNode, RefObject } from 'react';
import { TextInput, View, type StyleProp, type ViewStyle } from 'react-native';

/** Error line that sits next to the thing it is about. Announced to screen readers when it appears. */
export function FieldError({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <Row gap="xs" align="flex-start">
      <View style={{ paddingTop: 1 }}>
        <Icon name="WarningCircle" size={14} color={colors.error} weight="fill" />
      </View>
      <Text variant="captionSm" color="error" accessibilityLiveRegion="polite" style={{ flex: 1 }}>
        {text}
      </Text>
    </Row>
  );
}

export interface SectionProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Problem with this section, shown under its content. */
  error?: string;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** A titled block of a form-like screen (cart, checkout, order detail). */
export function Section({ title, subtitle, actionLabel, onAction, error, children, style }: SectionProps) {
  return (
    <View style={[{ paddingHorizontal: layout.gutter, gap: spacing.md }, style]}>
      <Row justify="space-between" align="flex-start">
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="displaySm" accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? (
            <Text variant="bodySm" color="muted">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {actionLabel ? (
          <Tap onPress={onAction} label={`${actionLabel}, ${title}`} hitSlop={14} style={{ paddingLeft: spacing.md, paddingVertical: 2 }}>
            <Text variant="titleSm" color="primary">
              {actionLabel}
            </Text>
          </Tap>
        ) : null}
      </Row>
      {children}
      {error ? <FieldError text={error} /> : null}
    </View>
  );
}

export interface OptionRowProps {
  selected: boolean;
  title: string;
  subtitle?: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: IconName;
  /** Non-interactive content on the right (a badge, a price). */
  trailing?: ReactNode;
  /** Hairline above the row, for rows after the first in a group. */
  divider?: boolean;
}

/** One choice in a single-select list: payment methods, reasons, slots, saved addresses. */
export function OptionRow({ selected, title, subtitle, onPress, disabled, icon, trailing, divider }: OptionRowProps) {
  const { colors } = useTheme();
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      haptics="select"
      hitSlop={0}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled: !!disabled }}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingVertical: spacing.sm + 2,
        borderTopWidth: divider ? 1 : 0, borderTopColor: colors.hairlineSoft, opacity: disabled ? 0.5 : 1,
      }}
    >
      <Radio selected={selected} />
      {icon ? <Icon name={icon} size={22} color={colors.ink} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyMd">{title}</Text>
        {subtitle ? (
          <Text variant="captionSm" color="muted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
    </Tap>
  );
}

/** The native text field behind a kit Input. */
export type FieldHandle = ComponentRef<typeof TextInput>;

/**
 * Lets a form move focus to the next field. The kit's Input passes unknown props
 * straight to its TextInput, and in React 19 `ref` is an ordinary prop, so this reaches it.
 */
export const fieldRef = (ref: RefObject<FieldHandle | null>): object => ({ ref });
