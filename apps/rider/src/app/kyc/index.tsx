import { formatPhone, useRiderStore } from '@freshlyhub/core';
import { Badge, ConfirmSheet, Icon, Logo, ProgressBar, Row, Screen, Tap, Text, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton, IconCircle, Notice, TextLink } from '@/components/ui';
import { useKycProgress } from '@/features/kyc/shared';
import { resetTo } from '@/lib/nav';
import { signOut } from '@/store/local';

/** Registration checklist. Each step saves by itself, so the partner can leave and pick it up later. */
export default function KycChecklistScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const rider = useRiderStore((s) => s.rider);
  const kycStatus = useRiderStore((s) => s.kycStatus);
  const { steps, doneCount, allDone, next } = useKycProgress();
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  if (!rider) return <Redirect href="/" />;
  if (kycStatus === 'in_review' || kycStatus === 'approved') return <Redirect href="/" />;

  return (
    <Screen
      bare
      padded
      footer={<BigButton title={allDone ? 'Review and submit' : doneCount === 0 ? 'Start registration' : `Continue with ${next?.title.toLowerCase()}`} onPress={() => router.push(allDone ? '/kyc/review' : (next?.href ?? '/kyc/personal'))} />}
    >
      <View style={{ paddingTop: spacing.xl, gap: spacing.sm }}>
        <Logo size={28} suffix="Partner" />
        <Text variant="displayXl" accessibilityRole="header" style={{ marginTop: spacing.lg }}>
          Set up your partner account
        </Text>
        <Text variant="bodyMd" color="body">
          Four steps, about 10 minutes. Each step is saved when you finish it, so you can stop and come back.
        </Text>
      </View>

      {kycStatus === 'rejected' ? (
        <View style={{ marginTop: spacing.base }}>
          <Notice tone="error" text="We could not approve your last application. Check the steps below, correct what is marked and submit again." />
        </View>
      ) : null}

      <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
        <ProgressBar value={doneCount / steps.length} color={colors.ink} height={8} />
        <Text variant="titleSm" accessibilityLiveRegion="polite">
          {doneCount} of {steps.length} steps done
        </Text>
      </View>

      <View style={{ marginTop: spacing.base, gap: spacing.sm }}>
        {steps.map((step, i) => (
          <Tap
            key={step.key}
            hitSlop={0}
            feedback="scale"
            onPress={() => router.push(step.href)}
            label={`Step ${i + 1}, ${step.title}, ${step.done ? 'done' : 'to do'}. ${step.summary}`}
            style={{ minHeight: 76, borderRadius: radius.md, borderWidth: 1, borderColor: colors.hairline, backgroundColor: colors.surfaceCard, paddingHorizontal: spacing.base, paddingVertical: spacing.md }}
          >
            <Row gap="md">
              <IconCircle icon={step.done ? 'Check' : step.icon} tone={step.done ? 'ink' : 'soft'} size={44} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="titleMd">{step.title}</Text>
                <Text variant="bodySm" color="body">
                  {step.summary}
                </Text>
              </View>
              <Badge label={step.done ? 'Done' : 'To do'} tone={step.done ? 'success' : 'neutral'} icon={step.done ? 'CheckCircle' : undefined} />
              <Icon name="CaretRight" size={18} color={colors.muted} />
            </Row>
          </Tap>
        ))}
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.xs }}>
        <Text variant="bodySm" color="body" align="center">
          Registering as {formatPhone(rider.phone)}
        </Text>
        <TextLink title="Use a different number" onPress={() => setConfirmSignOut(true)} />
      </View>

      <ConfirmSheet
        visible={confirmSignOut}
        onClose={() => setConfirmSignOut(false)}
        title="Sign out of this registration?"
        body="What you have entered for this number is removed from this phone. You can start again with any number."
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        danger
        onConfirm={() => {
          signOut();
          resetTo(router, '/');
        }}
      />
    </Screen>
  );
}
