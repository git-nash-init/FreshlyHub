import { API_ERROR_COPY, type ApiError } from '@freshlyhub/core';
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeOut, FadeOutDown, SlideInDown, SlideOutDown, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './icons';
import { Button, IconButton, Row, Text, haptic } from './primitives';
import { motion, radius, shadow, spacing, useTheme } from './theme';

// ---------- Bottom sheet ----------

export interface SheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** Pinned below the content, e.g. the confirm button. */
  footer?: ReactNode;
  /** Scroll the body when content is tall. On by default. */
  scroll?: boolean;
}

export function Sheet({ visible, onClose, title, children, footer, scroll = true }: SheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const Body = scroll ? ScrollView : View;
  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View entering={FadeIn.duration(motion.duration.base)} exiting={FadeOut.duration(motion.duration.fast)} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.scrim }}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close" accessibilityRole="button" />
        </Animated.View>
        <Animated.View
          entering={reduced ? FadeIn : SlideInDown.duration(motion.duration.sheet).easing(Easing.out(Easing.cubic))}
          exiting={reduced ? FadeOut : SlideOutDown.duration(motion.duration.base)}
          accessibilityViewIsModal
          style={{ backgroundColor: colors.canvas, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, maxHeight: '88%', paddingBottom: Math.max(insets.bottom, spacing.base) }}
        >
          <View style={{ alignItems: 'center', paddingTop: spacing.sm }}>
            <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: colors.hairline }} />
          </View>
          {title ? (
            <Row justify="space-between" style={{ paddingLeft: spacing.base, paddingRight: spacing.sm, paddingTop: spacing.sm, paddingBottom: spacing.xs }}>
              <Text variant="displaySm" accessibilityRole="header" style={{ flex: 1 }}>
                {title}
              </Text>
              <IconButton icon="X" label="Close" onPress={onClose} />
            </Row>
          ) : null}
          <Body
            style={{ flexGrow: 0 }}
            {...(scroll ? { keyboardShouldPersistTaps: 'handled' as const, contentContainerStyle: { paddingHorizontal: spacing.base, paddingBottom: spacing.base, paddingTop: spacing.sm } } : {})}
          >
            {scroll ? children : <View style={{ paddingHorizontal: spacing.base, paddingBottom: spacing.base, paddingTop: spacing.sm }}>{children}</View>}
          </Body>
          {footer ? <View style={{ paddingHorizontal: spacing.base, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.hairlineSoft }}>{footer}</View> : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Confirmation for destructive or irreversible actions. */
export function ConfirmSheet({ visible, onClose, title, body, confirmLabel, cancelLabel = 'Keep it', onConfirm, danger }: { visible: boolean; onClose: () => void; title: string; body: string; confirmLabel: string; /** Label of the button that backs out. Defaults to "Keep it". */ cancelLabel?: string; onConfirm: () => void; danger?: boolean }) {
  return (
    <Sheet visible={visible} onClose={onClose} title={title} scroll={false}>
      <Text variant="bodyMd" color="body" style={{ marginBottom: spacing.lg }}>
        {body}
      </Text>
      <Button
        title={confirmLabel}
        variant={danger ? 'danger' : 'primary'}
        onPress={() => {
          onClose();
          onConfirm();
        }}
      />
      <Button title={cancelLabel} variant="ghost" onPress={onClose} style={{ marginTop: spacing.xs }} />
    </Sheet>
  );
}

// ---------- Toast ----------

interface ToastState {
  id: number;
  message: string;
  tone: 'default' | 'success' | 'error';
  action?: { label: string; onPress: () => void };
}
type ShowToast = (message: string, options?: { tone?: ToastState['tone']; action?: ToastState['action'] }) => void;

const ToastContext = createContext<ShowToast>(() => {});
export const useToast = () => use(ToastContext);

export function ToastProvider({ children, bottomOffset = 0 }: { children: ReactNode; bottomOffset?: number }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback<ShowToast>((message, options) => {
    if (timer.current) clearTimeout(timer.current);
    if (options?.tone === 'error') haptic('error');
    setToast({ id: Date.now(), message, tone: options?.tone ?? 'default', action: options?.action });
    timer.current = setTimeout(() => setToast(null), options?.action ? 5000 : 2800);
  }, []);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  const icon: Record<ToastState['tone'], IconName | null> = { default: null, success: 'CheckCircle', error: 'WarningCircle' };
  return (
    <ToastContext value={show}>
      {children}
      {toast ? (
        <Animated.View
          key={toast.id}
          entering={FadeInDown.duration(motion.duration.base)}
          exiting={FadeOutDown.duration(motion.duration.fast)}
          pointerEvents="box-none"
          style={{ position: 'absolute', left: spacing.base, right: spacing.base, bottom: insets.bottom + bottomOffset + spacing.base, alignItems: 'center' }}
        >
          <View
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
            style={[{ backgroundColor: colors.ink, borderRadius: radius.md, paddingVertical: spacing.md, paddingHorizontal: spacing.base, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, maxWidth: 520 }, shadow]}
          >
            {icon[toast.tone] ? <Icon name={icon[toast.tone]!} size={20} color={toast.tone === 'error' ? '#FF9C87' : '#7FE3AB'} weight="fill" /> : null}
            <Text variant="bodySm" color="canvas" style={{ flexShrink: 1 }}>
              {toast.message}
            </Text>
            {toast.action ? (
              <Pressable
                accessibilityRole="button"
                hitSlop={10}
                onPress={() => {
                  toast.action?.onPress();
                  setToast(null);
                }}
              >
                <Text variant="titleSm" style={{ color: '#7FE3AB', marginLeft: spacing.sm }}>
                  {toast.action.label}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </Animated.View>
      ) : null}
    </ToastContext>
  );
}

// ---------- Skeleton ----------

export function Skeleton({ width = '100%', height = 16, radius: r = radius.sm, style }: { width?: DimensionValue; height?: DimensionValue; radius?: number; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const opacity = useSharedValue(1);
  useEffect(() => {
    if (reduced) return;
    opacity.set(withRepeat(withTiming(0.45, { duration: 800, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [opacity, reduced]);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return <Animated.View accessibilityElementsHidden importantForAccessibility="no" style={[{ width, height, borderRadius: r, backgroundColor: colors.surfaceStrong }, animated, style]} />;
}

/** Placeholder matching ProductCard's shape, for grids and rails while loading. */
export function ProductCardSkeleton({ width }: { width?: number }) {
  return (
    <View style={{ width, flex: width ? undefined : 1, gap: spacing.sm }}>
      <Skeleton height={undefined} radius={radius.md} style={{ aspectRatio: 1 }} />
      <Skeleton width="85%" height={14} />
      <Skeleton width="45%" height={12} />
      <Skeleton width="35%" height={16} />
    </View>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <View style={{ gap: spacing.lg, padding: spacing.base }} accessibilityLabel="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <Row key={i} gap="md">
          <Skeleton width={56} height={56} radius={radius.md} />
          <View style={{ flex: 1, gap: spacing.sm }}>
            <Skeleton width="70%" height={14} />
            <Skeleton width="40%" height={12} />
          </View>
        </Row>
      ))}
    </View>
  );
}

// ---------- Empty and error states ----------

export interface EmptyStateProps {
  icon: IconName;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** Fill the available height and centre (default). Turn off inside scroll views. */
  fill?: boolean;
}

export function EmptyState({ icon, title, body, actionLabel, onAction, secondaryLabel, onSecondary, fill = true }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: fill ? 1 : undefined, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm }}>
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
        <Icon name={icon} size={32} color={colors.body} />
      </View>
      <Text variant="displaySm" align="center" accessibilityRole="header">
        {title}
      </Text>
      {body ? (
        <Text variant="bodySm" color="muted" align="center" style={{ maxWidth: 300 }}>
          {body}
        </Text>
      ) : null}
      {actionLabel ? <Button title={actionLabel} onPress={onAction} block={false} style={{ marginTop: spacing.base, alignSelf: 'center' }} /> : null}
      {secondaryLabel ? <Button title={secondaryLabel} variant="ghost" size="sm" onPress={onSecondary} style={{ alignSelf: 'center' }} /> : null}
    </View>
  );
}

/** Full-area error for a failed first load. Copy comes from the API error code. */
export function ErrorState({ error, onRetry, fill = true }: { error?: ApiError; onRetry?: () => void; fill?: boolean }) {
  const copy = API_ERROR_COPY[error?.code ?? 'server'];
  return (
    <EmptyState
      icon={error?.code === 'offline' ? 'WifiSlash' : error?.code === 'not_found' ? 'Package' : 'WarningCircle'}
      title={copy.title}
      body={copy.body}
      actionLabel={error?.code === 'not_found' ? undefined : 'Try again'}
      onAction={onRetry}
      fill={fill}
    />
  );
}

/** Thin strip under the header when a refresh failed but older content is still showing. */
export function InlineNotice({ tone = 'info', icon, text, actionLabel, onAction }: { tone?: 'info' | 'warning' | 'error' | 'success'; icon?: IconName; text: string; actionLabel?: string; onAction?: () => void }) {
  const { colors } = useTheme();
  const map = {
    info: [colors.infoTint, colors.info, 'Info'],
    warning: [colors.warningTint, colors.warning, 'Warning'],
    error: [colors.errorTint, colors.error, 'WarningCircle'],
    success: [colors.primaryTint, colors.primary, 'CheckCircle'],
  } as const;
  const [bg, fg, defaultIcon] = map[tone];
  return (
    <Row gap="sm" style={{ backgroundColor: bg, borderRadius: radius.sm, paddingVertical: spacing.sm + 2, paddingHorizontal: spacing.md }}>
      <Icon name={icon ?? defaultIcon} size={18} color={fg} weight="fill" />
      <Text variant="captionSm" style={{ color: fg, flex: 1 }}>
        {text}
      </Text>
      {actionLabel ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={14} style={{ minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="titleSm" style={{ color: fg, fontSize: 13 }}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </Row>
  );
}
