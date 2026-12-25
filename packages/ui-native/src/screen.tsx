import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './icons';
import { IconButton, Row, Tap, Text } from './primitives';
import { layout, radius, spacing, useTheme } from './theme';

/** Goes back, or to the given fallback route when the screen was opened directly (deep link, web refresh). */
export function goBack(fallback: string = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback as never);
}

export interface HeaderProps {
  title?: string;
  subtitle?: string;
  /** Hide the back button (tab roots). */
  noBack?: boolean;
  onBack?: () => void;
  /** Use a close (X) button instead of a back arrow, for modal-style screens. */
  close?: boolean;
  right?: ReactNode;
  /** Replace the title area, e.g. with a search field. */
  center?: ReactNode;
  border?: boolean;
}

export function Header({ title, subtitle, noBack, onBack, close, right, center, border }: HeaderProps) {
  const { colors } = useTheme();
  return (
    <Row
      gap="xs"
      style={{ minHeight: 56, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, backgroundColor: colors.canvas, borderBottomWidth: border ? 1 : 0, borderBottomColor: colors.hairlineSoft }}
    >
      {noBack ? <View style={{ width: spacing.sm }} /> : <IconButton icon={close ? 'X' : 'ArrowLeft'} label={close ? 'Close' : 'Go back'} onPress={onBack ?? (() => goBack())} size={44} />}
      {center ?? (
        <View style={{ flex: 1 }}>
          {title ? (
            <Text variant={noBack ? 'displayLg' : 'displaySm'} numberOfLines={1} accessibilityRole="header">
              {title}
            </Text>
          ) : null}
          {subtitle ? (
            <Text variant="captionSm" color="muted" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      )}
      {right ? <Row gap="xxs">{right}</Row> : null}
    </Row>
  );
}

export interface ScreenProps extends HeaderProps {
  children: ReactNode;
  /** Render no header at all (screens that draw their own). */
  bare?: boolean;
  /** Wrap children in a ScrollView (default). Pass false for FlatList screens. */
  scroll?: boolean;
  /** Horizontal gutter and bottom padding around the content. */
  padded?: boolean;
  /** Pinned to the bottom above the safe area: primary action bars. */
  footer?: ReactNode;
  /** Pull-to-refresh. */
  onRefresh?: () => void;
  refreshing?: boolean;
  background?: 'canvas' | 'surfaceSoft';
  contentStyle?: StyleProp<ViewStyle>;
  /** Skip the bottom safe-area padding (screens inside the tab bar). */
  inTabs?: boolean;
}

/** Standard screen scaffold: safe areas, header, scrolling body, keyboard handling, pinned footer. */
export function Screen({ children, bare, scroll = true, padded, footer, onRefresh, refreshing, background = 'canvas', contentStyle, inTabs, ...header }: ScreenProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPad = footer || inTabs ? spacing.lg : insets.bottom + spacing.lg;
  const body = scroll ? (
    <ScrollView
      style={{ flex: 1 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[{ paddingHorizontal: padded ? layout.gutter : 0, paddingBottom: bottomPad, flexGrow: 1 }, contentStyle]}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} /> : undefined}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1, paddingHorizontal: padded ? layout.gutter : 0 }, contentStyle]}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: colors[background], paddingTop: insets.top }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {bare ? null : <Header {...header} />}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
        {footer ? <FooterBar>{footer}</FooterBar> : null}
      </KeyboardAvoidingView>
    </View>
  );
}

export function FooterBar({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.md, paddingBottom: Math.max(insets.bottom, spacing.md), backgroundColor: colors.canvas, borderTopWidth: 1, borderTopColor: colors.hairlineSoft }}>
      {children}
    </View>
  );
}

export function SectionHeader({ title, subtitle, actionLabel, onAction, trailing }: { title: string; subtitle?: string; actionLabel?: string; onAction?: () => void; trailing?: ReactNode }) {
  return (
    <Row justify="space-between" align="flex-end" style={{ paddingHorizontal: layout.gutter, marginBottom: spacing.md }}>
      <View style={{ flex: 1 }}>
        <Text variant="displayMd" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySm" color="muted" style={{ marginTop: 2 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
      {actionLabel ? (
        <Tap onPress={onAction} label={`${actionLabel}, ${title}`} style={{ paddingVertical: 4, paddingLeft: spacing.md }}>
          <Text variant="titleSm" color="primary">
            {actionLabel}
          </Text>
        </Tap>
      ) : null}
    </Row>
  );
}

export interface ListRowProps {
  title: string;
  subtitle?: string;
  icon?: IconName;
  /** Custom leading element instead of an icon. */
  leading?: ReactNode;
  /** Right-aligned value text. */
  value?: string;
  trailing?: ReactNode;
  onPress?: () => void;
  /** Show a chevron (defaults to true when the row is pressable and has no trailing element). */
  chevron?: boolean;
  danger?: boolean;
  divider?: boolean;
}

export function ListRow({ title, subtitle, icon, leading, value, trailing, onPress, chevron, danger, divider = true }: ListRowProps) {
  const { colors } = useTheme();
  const showChevron = chevron ?? (!!onPress && !trailing);
  const content = (
    <Row gap="md" style={{ minHeight: 60, paddingVertical: spacing.md, paddingHorizontal: layout.gutter }}>
      {leading ?? (icon ? <Icon name={icon} size={24} color={danger ? colors.error : colors.ink} /> : null)}
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyMd" color={danger ? 'error' : 'ink'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySm" color="muted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text variant="bodySm" color="muted">
          {value}
        </Text>
      ) : null}
      {trailing}
      {showChevron ? <Icon name="CaretRight" size={18} color={colors.mutedSoft} /> : null}
    </Row>
  );
  return (
    <View>
      {onPress ? (
        <Tap onPress={onPress} hitSlop={0}>
          {content}
        </Tap>
      ) : (
        content
      )}
      {divider ? <View style={{ height: 1, backgroundColor: colors.hairlineSoft, marginLeft: layout.gutter + (icon || leading ? 36 : 0) }} /> : null}
    </View>
  );
}

/** Bordered container for grouped content (bill details, address cards). */
export function Card({ children, padding = spacing.base, style, selected }: { children: ReactNode; padding?: number; style?: StyleProp<ViewStyle>; selected?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[{ borderRadius: radius.md, borderWidth: selected ? 2 : 1, borderColor: selected ? colors.ink : colors.hairline, backgroundColor: colors.surfaceCard, padding: selected ? padding - 1 : padding }, style]}>{children}</View>
  );
}

/** Label on the left, value on the right: bill lines, order facts. */
export function KeyValue({ label, value, bold, tone, hint }: { label: string; value: string; bold?: boolean; tone?: 'default' | 'success' | 'muted'; hint?: string }) {
  return (
    <Row justify="space-between" align="flex-start" style={{ paddingVertical: 5 }}>
      <View style={{ flex: 1, paddingRight: spacing.md }}>
        <Text variant={bold ? 'titleMd' : 'bodySm'} color={bold ? 'ink' : 'body'}>
          {label}
        </Text>
        {hint ? (
          <Text variant="captionSm" color="muted">
            {hint}
          </Text>
        ) : null}
      </View>
      <Text variant={bold ? 'titleMd' : 'bodySm'} color={tone === 'success' ? 'primary' : tone === 'muted' ? 'muted' : 'ink'} align="right" style={{ fontVariant: ['tabular-nums'], flexShrink: 1, maxWidth: '60%' }}>
        {value}
      </Text>
    </Row>
  );
}

export interface TabItem<T extends string> {
  key: T;
  label: string;
  count?: number;
}

/** Underlined text tabs. The ink underline marks the current view. */
export function Tabs<T extends string>({ items, value, onChange, scrollable }: { items: TabItem<T>[]; value: T; onChange: (key: T) => void; scrollable?: boolean }) {
  const { colors } = useTheme();
  const tabs = items.map((item) => {
    const active = item.key === value;
    return (
      <Tap
        key={item.key}
        onPress={() => onChange(item.key)}
        haptics="select"
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        hitSlop={0}
        style={{ paddingVertical: spacing.md, marginRight: spacing.lg, borderBottomWidth: 2, borderBottomColor: active ? colors.ink : 'transparent' }}
      >
        <Text variant="titleSm" color={active ? 'ink' : 'muted'}>
          {item.label}
          {item.count !== undefined ? ` (${item.count})` : ''}
        </Text>
      </Tap>
    );
  });
  return (
    <View style={{ borderBottomWidth: 1, borderBottomColor: colors.hairlineSoft }} accessibilityRole="tablist">
      {scrollable ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: layout.gutter }}>
          {tabs}
        </ScrollView>
      ) : (
        <Row style={{ paddingHorizontal: layout.gutter }}>{tabs}</Row>
      )}
    </View>
  );
}

export interface TimelineStep {
  title: string;
  detail?: string;
  state: 'done' | 'current' | 'upcoming';
}

/** Vertical progress: order status, KYC steps, delivery stages. */
export function Timeline({ steps }: { steps: TimelineStep[] }) {
  const { colors } = useTheme();
  return (
    <View>
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        const filled = step.state !== 'upcoming';
        return (
          <Row key={step.title} align="flex-start" gap="md" accessibilityLabel={`${step.title}, ${step.state === 'done' ? 'completed' : step.state === 'current' ? 'in progress' : 'not started'}${step.detail ? `, ${step.detail}` : ''}`}>
            <View style={{ alignItems: 'center', width: 22 }}>
              <View
                style={{
                  width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: step.state === 'done' ? colors.primary : colors.canvas,
                  borderWidth: step.state === 'done' ? 0 : 2, borderColor: step.state === 'current' ? colors.primary : colors.hairline,
                }}
              >
                {step.state === 'done' ? <Icon name="Check" size={12} color={colors.onPrimary} weight="bold" /> : step.state === 'current' ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }} /> : null}
              </View>
              {last ? null : <View style={{ width: 2, flex: 1, minHeight: 26, backgroundColor: step.state === 'done' ? colors.primary : colors.hairline }} />}
            </View>
            <View style={{ flex: 1, paddingBottom: last ? 0 : spacing.base }}>
              <Text variant={step.state === 'current' ? 'titleMd' : 'bodyMd'} color={filled ? 'ink' : 'muted'}>
                {step.title}
              </Text>
              {step.detail ? (
                <Text variant="captionSm" color="muted" style={{ marginTop: 2 }}>
                  {step.detail}
                </Text>
              ) : null}
            </View>
          </Row>
        );
      })}
    </View>
  );
}

/** Horizontal step dots for multi-step forms: "Step 2 of 4". */
export function StepDots({ total, current }: { total: number; current: number }) {
  const { colors } = useTheme();
  return (
    <Row gap="xs" accessibilityLabel={`Step ${current + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={{ height: 4, flex: 1, borderRadius: 2, backgroundColor: i <= current ? colors.ink : colors.hairline }} />
      ))}
    </Row>
  );
}
