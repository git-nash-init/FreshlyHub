import { API_ERROR_COPY, ApiError, useAppStore, useQuery } from '@freshlyhub/core';
import {
  Button, EmptyState, Icon, ListSkeleton, Row, Screen, Tap, Text, layout, radius, spacing, useTheme,
  type ButtonProps, type IconName, type ScreenProps,
} from '@freshlyhub/ui-native';
import { Image } from 'expo-image';
import { type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

/** Smallest touch target in the partner app: larger than the shared 44 because it is used one-handed on a bike. */
export const TOUCH = 48;

// ---------- Loading and errors ----------

/** Stands in for a network request so every list has a real loading and failure state. */
function request(): Promise<true> {
  const mode = useAppStore.getState().networkMode;
  return new Promise((resolve, reject) => {
    setTimeout(
      () => {
        if (mode === 'offline') return reject(new ApiError('offline', API_ERROR_COPY.offline.body));
        if (mode === 'error') return reject(new ApiError('server', API_ERROR_COPY.server.body));
        resolve(true);
      },
      mode === 'slow' ? 2400 : 380,
    );
  });
}

export interface LoadState {
  loading: boolean;
  error: ApiError | undefined;
  retry: () => void;
}

export function useLoad(): LoadState {
  const q = useQuery(request, []);
  return { loading: q.isLoading, error: q.status === 'error' ? q.error : undefined, retry: q.refetch };
}

export function LoadError({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  const offline = error.code === 'offline';
  return (
    <EmptyState
      icon={offline ? 'WifiSlash' : 'WarningCircle'}
      title={offline ? 'You are offline' : 'We could not load this'}
      body={
        offline
          ? 'Check your mobile data or Wi-Fi, then try again. Your earnings and deliveries are safe.'
          : 'Something went wrong on our side. Your earnings and deliveries are safe. Try again in a moment.'
      }
      actionLabel="Try again"
      onAction={onRetry}
    />
  );
}

/** Shows a skeleton, then the error state or the content. */
export function LoadGate({ load, rows = 5, children }: { load: LoadState; rows?: number; children: ReactNode }) {
  if (load.loading) return <ListSkeleton rows={rows} />;
  if (load.error) return <LoadError error={load.error} onRetry={load.retry} />;
  return <>{children}</>;
}

// ---------- Layout ----------

/** A tab root with an optional action bar pinned above the tab bar. */
export function TabScreen({ footer, children, ...rest }: Omit<ScreenProps, 'inTabs' | 'footer'> & { footer?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <Screen noBack inTabs {...rest}>
        {children}
      </Screen>
      {footer ? (
        <View style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.md, borderTopWidth: 1, borderTopColor: colors.hairlineSoft, backgroundColor: colors.canvas }}>{footer}</View>
      ) : null}
    </View>
  );
}

/** Soft filled block for grouped facts. Flat, no border. */
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[{ backgroundColor: colors.surfaceSoft, borderRadius: radius.lg, padding: spacing.base }, style]}>{children}</View>;
}

export function IconCircle({ icon, size = 48, tone = 'soft' }: { icon: IconName; size?: number; tone?: 'soft' | 'ink' | 'success' | 'error' }) {
  const { colors } = useTheme();
  const map = {
    soft: [colors.surfaceStrong, colors.ink],
    ink: [colors.ink, colors.canvas],
    success: [colors.primaryTint, colors.primary],
    error: [colors.errorTint, colors.error],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={Math.round(size * 0.5)} color={fg} weight={tone === 'soft' ? 'regular' : 'fill'} />
    </View>
  );
}

// ---------- Numbers ----------

/** A key number with its label: payout, cash, deliveries. Tabular so digits do not shift. */
export function Figure({ label, value, sub, size = 'md', align = 'left' }: { label: string; value: string; sub?: string; size?: 'md' | 'lg' | 'xl'; align?: 'left' | 'center' }) {
  const variant = size === 'md' ? 'displayXl' : 'etaDisplay';
  return (
    <View style={{ alignItems: align === 'center' ? 'center' : 'flex-start' }} accessible accessibilityLabel={`${label}: ${value}${sub ? `, ${sub}` : ''}`}>
      <Text variant="caption" color="body">
        {label}
      </Text>
      <Text variant={variant} style={[{ fontVariant: ['tabular-nums'], marginTop: 2 }, size === 'xl' ? { fontSize: 56, lineHeight: 60, letterSpacing: -1.2 } : null]}>
        {value}
      </Text>
      {sub ? (
        <Text variant="bodySm" color="body" style={{ marginTop: 2 }}>
          {sub}
        </Text>
      ) : null}
    </View>
  );
}

/** Progress drawn in turmeric ink. Used only on incentive and bonus elements. */
export function BonusMeter({ value, label }: { value: number; label: string }) {
  const { colors } = useTheme();
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }} style={{ height: 10, borderRadius: 5, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.dealInk, opacity: 0.2 }} />
      <View style={{ width: `${pct * 100}%`, height: 10, borderRadius: 5, backgroundColor: colors.dealInk }} />
    </View>
  );
}

// ---------- Controls ----------

/** The one primary action of a screen, taller than the shared button for gloved or wet thumbs. */
export function BigButton({ style, ...rest }: ButtonProps) {
  return <Button {...rest} style={[{ height: 60 }, style]} />;
}

export interface SegmentItem<T extends string> {
  key: T;
  label: string;
}

/** A 48 px tall switch between views of the same data (periods, order filters). */
export function Segmented<T extends string>({ items, value, onChange, label }: { items: SegmentItem<T>[]; value: T; onChange: (key: T) => void; label: string }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={{ flexDirection: 'row', backgroundColor: colors.surfaceStrong, borderRadius: radius.md, padding: 4, gap: 4 }}>
      {items.map((item) => {
        const active = item.key === value;
        return (
          <Tap
            key={item.key}
            hitSlop={0}
            haptics="select"
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.key)}
            style={{ flex: 1, minHeight: TOUCH, borderRadius: radius.md - 4, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm, backgroundColor: active ? colors.ink : 'transparent' }}
          >
            <Text variant="titleSm" color={active ? 'canvas' : 'body'} align="center" numberOfLines={2}>
              {item.label}
            </Text>
          </Tap>
        );
      })}
    </View>
  );
}

/** A 48 px tall pill: a filter when `selected` is given, otherwise a quick action. Selection shows as ink fill plus a tick. */
export function Pill({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const filter = selected !== undefined;
  return (
    <Tap
      onPress={onPress}
      hitSlop={0}
      haptics="select"
      label={label}
      accessibilityRole={filter ? 'radio' : 'button'}
      accessibilityState={filter ? { selected } : undefined}
      style={{
        minHeight: TOUCH, paddingHorizontal: spacing.base, paddingVertical: spacing.xs, borderRadius: radius.full, flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
        backgroundColor: selected ? colors.ink : colors.canvas, borderWidth: 1, borderColor: selected ? colors.ink : colors.borderStrong,
      }}
    >
      {selected ? <Icon name="Check" size={16} color={colors.canvas} weight="bold" /> : null}
      <Text variant="titleSm" color={selected ? 'canvas' : 'ink'}>
        {label}
      </Text>
    </Tap>
  );
}

/**
 * A settings or menu row. Same shape as the shared ListRow, with the subtitle and value in body colour
 * and a taller row, so they stay readable outdoors.
 */
export function MenuRow({ title, subtitle, icon, value, trailing, onPress, chevron, danger, divider = true }: { title: string; subtitle?: string; icon?: IconName; value?: string; trailing?: ReactNode; onPress?: () => void; chevron?: boolean; danger?: boolean; divider?: boolean }) {
  const { colors } = useTheme();
  const showChevron = chevron ?? (!!onPress && !trailing);
  const content = (
    <Row gap="md" style={{ minHeight: 64, paddingVertical: spacing.md, paddingHorizontal: layout.gutter }}>
      {icon ? <Icon name={icon} size={24} color={danger ? colors.error : colors.ink} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="titleMd" color={danger ? 'error' : 'ink'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySm" color="body">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text variant="bodySm" color="body" align="right" style={{ maxWidth: '42%', fontVariant: ['tabular-nums'] }}>
          {value}
        </Text>
      ) : null}
      {trailing}
      {showChevron ? <Icon name="CaretRight" size={18} color={colors.body} /> : null}
    </Row>
  );
  const line = divider ? <View style={{ height: 1, backgroundColor: colors.hairlineSoft, marginLeft: layout.gutter }} /> : null;
  return (
    <View>
      {onPress ? (
        <Tap onPress={onPress} hitSlop={0} label={[title, value, subtitle].filter(Boolean).join(', ')}>
          {content}
        </Tap>
      ) : (
        content
      )}
      {line}
    </View>
  );
}

/** A confirmation tick box with a large box and a full-height touch area. */
export function CheckRow({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  const { colors } = useTheme();
  return (
    <Tap
      onPress={() => onChange(!checked)}
      hitSlop={0}
      haptics="select"
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      label={label}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingVertical: spacing.sm }}
    >
      <View style={{ width: 30, height: 30, borderRadius: radius.sm, borderWidth: checked ? 0 : 2, borderColor: colors.ink, backgroundColor: checked ? colors.primary : colors.canvas, alignItems: 'center', justifyContent: 'center' }}>
        {checked ? <Icon name="Check" size={20} color={colors.onPrimary} weight="bold" /> : null}
      </View>
      <Text variant="bodyMd" style={{ flex: 1 }}>
        {label}
      </Text>
    </Tap>
  );
}

/**
 * An inline message. Same props as the shared InlineNotice, with 14 px ink text and a 48 px action,
 * because partners read these outdoors and tap with a thumb. Tone shows as an icon and a tint, never colour alone.
 */
export function Notice({ tone = 'info', icon, text, actionLabel, onAction }: { tone?: 'info' | 'warning' | 'error' | 'success'; icon?: IconName; text: string; actionLabel?: string; onAction?: () => void }) {
  const { colors } = useTheme();
  const map = {
    info: [colors.infoTint, colors.info, 'Info'],
    warning: [colors.warningTint, colors.warning, 'Warning'],
    error: [colors.errorTint, colors.error, 'WarningCircle'],
    success: [colors.primaryTint, colors.primary, 'CheckCircle'],
  } as const;
  const [bg, fg, defaultIcon] = map[tone];
  return (
    <Row gap="sm" align="flex-start" style={{ backgroundColor: bg, borderRadius: radius.md, paddingVertical: actionLabel ? spacing.xs : spacing.md, paddingLeft: spacing.md, paddingRight: actionLabel ? spacing.xs : spacing.md }}>
      <View style={{ paddingTop: actionLabel ? spacing.md : 0 }}>
        <Icon name={icon ?? defaultIcon} size={20} color={fg} weight="fill" />
      </View>
      <Text variant="bodySm" color="ink" style={{ flex: 1, paddingVertical: actionLabel ? spacing.md : 0 }}>
        {text}
      </Text>
      {actionLabel && onAction ? (
        <Tap onPress={onAction} hitSlop={0} style={{ minHeight: TOUCH, minWidth: TOUCH, paddingHorizontal: spacing.sm, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' }}>
          <Text variant="titleSm" color="ink" style={{ textDecorationLine: 'underline' }}>
            {actionLabel}
          </Text>
        </Tap>
      ) : null}
    </Row>
  );
}

/** Underlined text action with a full-height touch area. */
export function TextLink({ title, onPress, icon, align = 'center', danger }: { title: string; onPress: () => void; icon?: IconName; align?: 'center' | 'left'; danger?: boolean }) {
  const { colors } = useTheme();
  return (
    <Tap onPress={onPress} hitSlop={0} style={{ minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: spacing.sm, alignSelf: align === 'center' ? 'center' : 'flex-start', paddingHorizontal: spacing.sm }}>
      {icon ? <Icon name={icon} size={20} color={danger ? colors.error : colors.ink} /> : null}
      <Text variant="titleSm" color={danger ? 'error' : 'ink'} style={{ textDecorationLine: 'underline' }}>
        {title}
      </Text>
    </Tap>
  );
}

/** A large selectable card: vehicle type, deposit method, theme. */
export function ChoiceCard({ title, detail, icon, selected, onPress }: { title: string; detail?: string; icon?: IconName; selected: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Tap
      onPress={onPress}
      hitSlop={0}
      feedback="scale"
      haptics="select"
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      label={detail ? `${title}, ${detail}` : title}
      style={{
        minHeight: 64, borderRadius: radius.md, borderWidth: selected ? 2 : 1, borderColor: selected ? colors.ink : colors.borderStrong, backgroundColor: colors.surfaceCard,
        paddingHorizontal: selected ? spacing.base - 1 : spacing.base, paddingVertical: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md,
      }}
    >
      {icon ? <Icon name={icon} size={28} weight={selected ? 'fill' : 'regular'} /> : null}
      <View style={{ flex: 1 }}>
        <Text variant="titleMd">{title}</Text>
        {detail ? (
          <Text variant="bodySm" color="body">
            {detail}
          </Text>
        ) : null}
      </View>
      <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: selected ? 0 : 1.5, borderColor: colors.borderStrong, backgroundColor: selected ? colors.ink : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
        {selected ? <Icon name="Check" size={14} color={colors.canvas} weight="bold" /> : null}
      </View>
    </Tap>
  );
}

/** A label with a value beneath it, for read-only facts in cards. */
export function Fact({ label, value, icon }: { label: string; value: string; icon?: IconName }) {
  return (
    <Row gap="md" align="flex-start">
      {icon ? <Icon name={icon} size={24} /> : null}
      <View style={{ flex: 1 }}>
        <Text variant="caption" color="body">
          {label}
        </Text>
        <Text variant="titleMd" style={{ marginTop: 2 }}>
          {value}
        </Text>
      </View>
    </Row>
  );
}

/** Thumbnail of a photo the partner picked. */
export function Thumb({ uri, size = 64, alt }: { uri: string; size?: number; alt: string }) {
  const { colors } = useTheme();
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={alt} style={{ width: size, height: size, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.surfaceStrong }}>
      <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
    </View>
  );
}

/** Small heading inside a screen body. */
export function Heading({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={style}>
      <Text variant="displaySm" accessibilityRole="header">
        {children}
      </Text>
    </View>
  );
}
