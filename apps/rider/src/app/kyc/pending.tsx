import { formatPhone, useRiderStore } from '@freshlyhub/core';
import { Badge, Button, ConfirmSheet, Logo, Screen, Text, Timeline, radius, spacing, useTheme, useToast, type TimelineStep } from '@freshlyhub/ui-native';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton, Notice, Panel, TextLink } from '@/components/ui';
import { resetTo } from '@/lib/nav';
import { signOut } from '@/store/local';

/** Shown from the moment an application is submitted until the account is approved. */
export default function KycPendingScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const rider = useRiderStore((s) => s.rider);
  const kycStatus = useRiderStore((s) => s.kycStatus);
  const application = useRiderStore((s) => s.application);
  const approveKyc = useRiderStore((s) => s.approveKyc);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  if (!rider) return <Redirect href="/" />;
  if (kycStatus === 'not_started') return <Redirect href="/kyc" />;
  if (kycStatus === 'approved') return <Redirect href="/" />;

  const rejected = kycStatus === 'rejected';
  const steps: TimelineStep[] = [
    { title: 'Application received', detail: 'We have your details, documents and bank account.', state: 'done' },
    { title: 'Document check', detail: rejected ? 'A document could not be verified.' : 'Aadhaar, PAN and vehicle papers are matched with your details.', state: rejected ? 'upcoming' : 'current' },
    { title: 'Bank account check', detail: 'A test credit of ₹1 confirms the account is yours.', state: 'upcoming' },
    { title: 'Account activated', detail: 'You get an SMS and can go online straight away.', state: 'upcoming' },
  ];

  return (
    <Screen bare padded footer={rejected ? <BigButton title="Correct and submit again" onPress={() => router.replace('/kyc')} /> : <BigButton title="Contact support" icon="Headset" variant="dark" onPress={() => router.push('/support/chat')} />}>
      <View style={{ paddingTop: spacing.xl, gap: spacing.sm }}>
        <Logo size={28} suffix="Partner" />
        <View style={{ marginTop: spacing.lg }}>
          <Badge label={rejected ? 'Needs correction' : 'Under review'} tone={rejected ? 'error' : 'info'} icon={rejected ? 'WarningCircle' : 'Hourglass'} />
        </View>
        <Text variant="displayXl" accessibilityRole="header" accessibilityLiveRegion="polite">
          {rejected ? 'We could not approve your application' : `Thank you${application?.name ? `, ${application.name.split(' ')[0]}` : ''}. Your application is being reviewed`}
        </Text>
        <Text variant="bodyMd" color="body">
          {rejected
            ? 'One or more details did not match your documents. Open the application, correct what is marked and submit it again.'
            : `Most applications are approved within 24 to 48 hours. We will send an SMS to ${formatPhone(rider.phone)} as soon as there is news. You do not need to keep the app open.`}
        </Text>
      </View>

      <Panel style={{ marginTop: spacing.lg }}>
        <Text variant="titleMd" accessibilityRole="header" style={{ marginBottom: spacing.base }}>
          What happens next
        </Text>
        <Timeline steps={steps} />
      </Panel>

      {rejected ? null : (
        <View style={{ marginTop: spacing.base }}>
          <Notice tone="info" text="While you wait: keep your driving licence and RC with you, and carry a delivery bag if you have one. A bag is given at the hub on your first day." />
        </View>
      )}

      <View style={{ marginTop: spacing.lg, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderStrong, borderStyle: 'dashed', padding: spacing.base, gap: spacing.sm }}>
        <Badge label="Demo control" tone="dark" icon="Wrench" />
        <Text variant="bodySm" color="body">
          There is no review team behind this demo build. Use this button to approve the application yourself and see the rest of the app.
        </Text>
        <Button
          title="Approve my application (demo)"
          variant="secondary"
          onPress={() => {
            approveKyc();
            toast('Application approved. Welcome to FreshlyHub.', { tone: 'success' });
            resetTo(router, '/');
          }}
        />
      </View>

      <View style={{ marginTop: spacing.base }}>
        <TextLink title="Sign out" onPress={() => setConfirmSignOut(true)} />
      </View>

      <ConfirmSheet
        visible={confirmSignOut}
        onClose={() => setConfirmSignOut(false)}
        title="Sign out while under review?"
        body="Demo build: the application is kept only on this phone, so signing out removes it and you would have to register again."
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
