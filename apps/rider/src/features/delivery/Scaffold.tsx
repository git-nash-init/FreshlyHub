import { RIDER_STAGE_LABEL, type RiderJob, type RiderJobStage } from '@freshlyhub/core';
import { Button, ConfirmSheet, FooterBar, IconButton, Row, Sheet, StepDots, Text, layout, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SosButton, SosSheet } from '@/components/Sos';
import { ChoiceCard, TOUCH, TextLink } from '@/components/ui';
import { CANNOT_DELIVER_REASONS } from '@/lib/constants';
import { useNow } from '@/lib/hooks';
import { goHome } from '@/lib/nav';
import { markCannotDeliver } from '@/store/local';

/** The four working stages of a delivery, in order. "Delivered" is the result, not a step. */
export const WORK_STAGES: RiderJobStage[] = ['accepted', 'at_store', 'picked_up', 'at_customer'];

/** Props every stage screen receives from the route. */
export interface StageProps {
  job: RiderJob;
  /** Call just before the job is completed or abandoned, so the route does not bounce to Home mid-navigation. */
  onLeaving: () => void;
}

/** How far along the drawn route the partner is. Moves a little every two seconds; fixed when reduced motion is on. */
export function useRouteProgress(seconds = 40): number {
  const reduced = useReducedMotion();
  const [startedAt] = useState(() => Date.now());
  const now = useNow(2000, !reduced);
  if (reduced) return 0.5;
  return Math.min(0.92, 0.08 + (now - startedAt) / (seconds * 1000));
}

/**
 * Frame shared by every stage: back to Home, the stage name, the emergency button,
 * step dots, a scrolling body, and one primary action pinned at the bottom.
 */
export function DeliveryScaffold({ job, onLeaving, children, action, note }: StageProps & { children: ReactNode; /** The single primary button. */ action: ReactNode; /** Says what is still needed when the action is not available yet. */ note?: string }) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const toast = useToast();
  const [sos, setSos] = useState(false);
  const [reasons, setReasons] = useState(false);
  const [reason, setReason] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  const step = Math.max(0, WORK_STAGES.indexOf(job.stage));

  // One sheet at a time: the confirmation opens after the reason sheet has closed.
  useEffect(() => {
    if (reasons || !reason) return;
    const timer = setTimeout(() => setConfirm(true), 320);
    return () => clearTimeout(timer);
  }, [reasons, reason]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, paddingTop: insets.top }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Row gap="xs" style={{ minHeight: 60, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs }}>
        <IconButton icon="ArrowLeft" label="Back to home" size={TOUCH} onPress={() => (router.canGoBack() ? router.back() : goHome(router))} />
        <View style={{ flex: 1 }}>
          <Text variant="displaySm" accessibilityRole="header" accessibilityLiveRegion="polite" numberOfLines={1}>
            {RIDER_STAGE_LABEL[job.stage]}
          </Text>
          <Text variant="bodySm" color="body" numberOfLines={1} style={{ fontVariant: ['tabular-nums'] }}>
            Order {job.orderNumber}
          </Text>
        </View>
        <SosButton onPress={() => setSos(true)} />
      </Row>
      <View style={{ paddingHorizontal: layout.gutter, paddingBottom: spacing.sm, gap: spacing.xs }}>
        <StepDots total={WORK_STAGES.length} current={step} />
        <Text variant="caption" color="body">
          Step {step + 1} of {WORK_STAGES.length}
        </Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: layout.gutter, paddingBottom: spacing.lg, gap: spacing.base }}>
          {children}
          <TextLink
            title="Cannot complete this delivery"
            icon="Prohibit"
            danger
            onPress={() => {
              setReason(undefined);
              setReasons(true);
            }}
          />
        </ScrollView>
        <FooterBar>
          {note ? (
            <Text variant="bodySm" color="body" align="center" accessibilityLiveRegion="polite" style={{ marginBottom: spacing.sm }}>
              {note}
            </Text>
          ) : null}
          {action}
        </FooterBar>
      </KeyboardAvoidingView>

      <SosSheet visible={sos} onClose={() => setSos(false)} />

      <Sheet
        visible={reasons}
        onClose={() => {
          setReason(undefined);
          setReasons(false);
        }}
        title="Why can you not deliver?"
        footer={<Button title="Continue" variant="dark" disabled={!reason} onPress={() => setReasons(false)} />}
      >
        <Text variant="bodySm" color="body" style={{ marginBottom: spacing.md }}>
          Choose the reason that fits best. If you are in danger, use the Emergency button first.
        </Text>
        <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
          {CANNOT_DELIVER_REASONS.map((r) => (
            <ChoiceCard key={r} title={r} selected={r === reason} onPress={() => setReason(r)} />
          ))}
        </View>
      </Sheet>

      <ConfirmSheet
        visible={confirm}
        onClose={() => {
          setConfirm(false);
          setReason(undefined);
        }}
        title="Mark this order as not delivered?"
        body={`Reason: ${reason ?? ''}. The order leaves your list and you are not paid for it. Support will call you about returning the items to the store.`}
        confirmLabel="Mark as not delivered"
        cancelLabel="Continue this delivery"
        danger
        onConfirm={() => {
          if (!reason) return;
          onLeaving();
          markCannotDeliver(reason);
          toast('Order marked as not delivered. Support will call you shortly.');
          goHome(router);
        }}
      />
    </View>
  );
}
