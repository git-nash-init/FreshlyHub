import { formatPhone, useRiderStore } from '@freshlyhub/core';
import { ConfirmSheet, KeyValue, Row, Screen, Text, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { Redirect, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { BigButton, CheckRow, Notice, TextLink } from '@/components/ui';
import { DocumentStatusBadge, useKycProgress } from '@/features/kyc/shared';
import { isDocRequired, vehicleInfo } from '@/lib/constants';
import { resetTo } from '@/lib/nav';
import { maskAccount } from '@/lib/validate';
import { useLocalStore } from '@/store/local';

function Section({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ borderRadius: radius.md, borderWidth: 1, borderColor: colors.hairline, backgroundColor: colors.surfaceCard, paddingHorizontal: spacing.base, paddingTop: spacing.sm, paddingBottom: spacing.md }}>
      <Row justify="space-between">
        <Text variant="titleMd" accessibilityRole="header">
          {title}
        </Text>
        <TextLink title={`Edit ${title.toLowerCase()}`} onPress={onEdit} />
      </Row>
      {children}
    </View>
  );
}

export default function KycReviewScreen() {
  const router = useRouter();
  const rider = useRiderStore((s) => s.rider);
  const application = useRiderStore((s) => s.application);
  const documents = useRiderStore((s) => s.documents);
  const bank = useRiderStore((s) => s.bank);
  const submitKyc = useRiderStore((s) => s.submitKyc);
  const contact = useLocalStore((s) => s.emergencyContacts.find((c) => c.id === 'primary'));
  const { allDone, next, vehicle } = useKycProgress();
  const [agreed, setAgreed] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!rider) return <Redirect href="/" />;
  if (!application || !bank) return <Redirect href="/kyc" />;

  const edit = (step: string) => router.push(`/kyc/${step}?from=review`);
  const v = vehicleInfo(vehicle);

  const trySubmit = () => {
    if (!allDone) return setProblem(`${next?.title ?? 'One step'} is not complete yet. Edit that section before you submit.`);
    if (!agreed) return setProblem('Tick the box to confirm your details are correct.');
    setProblem(undefined);
    setConfirm(true);
  };

  const submit = () => {
    setSubmitting(true);
    // Stands in for sending the application.
    setTimeout(() => {
      submitKyc();
      // The launch gate shows the review status screen from here on.
      resetTo(router, '/');
    }, 900);
  };

  return (
    <Screen title="Review your application" padded footer={<BigButton title="Submit application" onPress={trySubmit} loading={submitting} />}>
      <Text variant="bodyMd" color="body" style={{ marginTop: spacing.sm, marginBottom: spacing.base }}>
        Check everything once. After you submit, these details cannot be changed until the review is finished.
      </Text>
      <View style={{ gap: spacing.md }}>
        <Section title="Personal details" onEdit={() => edit('personal')}>
          <KeyValue label="Name" value={application.name} />
          <KeyValue label="Mobile number" value={formatPhone(rider.phone)} />
          <KeyValue label="City" value={application.city} />
          <KeyValue label="Preferred zone" value={application.zone} />
          <KeyValue label="Emergency contact" value={contact ? `${contact.name}, ${formatPhone(application.emergencyContact)}` : formatPhone(application.emergencyContact)} />
        </Section>
        <Section title="Vehicle" onEdit={() => edit('vehicle')}>
          <KeyValue label="Type" value={v.label} />
          {v.needsNumber ? <KeyValue label="Registration number" value={application.vehicleNumber} /> : null}
        </Section>
        <Section title="Documents" onEdit={() => edit('documents')}>
          <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
            {documents
              .filter((d) => isDocRequired(d.id, vehicle) || d.status !== 'missing')
              .map((d) => (
                <Row key={d.id} justify="space-between" gap="md">
                  <Text variant="bodySm" color="body" style={{ flex: 1 }}>
                    {d.title}
                  </Text>
                  <DocumentStatusBadge status={d.status} />
                </Row>
              ))}
          </View>
        </Section>
        <Section title="Bank details" onEdit={() => edit('bank')}>
          <KeyValue label="Account holder" value={bank.holderName} />
          <KeyValue label="Account" value={maskAccount(bank.accountNumber)} />
          <KeyValue label="IFSC" value={bank.ifsc} />
          {bank.upiId ? <KeyValue label="UPI ID" value={bank.upiId} /> : null}
        </Section>
      </View>

      <View style={{ marginTop: spacing.base }}>
        <CheckRow
          checked={agreed}
          onChange={(v2) => {
            setAgreed(v2);
            setProblem(undefined);
          }}
          label="These details are correct and the documents are my own. I agree to the partner terms."
        />
      </View>
      {problem ? (
        <View style={{ marginTop: spacing.sm }} accessibilityLiveRegion="polite">
          <Notice tone="error" text={problem} />
        </View>
      ) : null}

      <ConfirmSheet
        visible={confirm}
        onClose={() => setConfirm(false)}
        title="Submit your application?"
        body="Our team will check your documents and bank account. You cannot edit the application while it is being reviewed."
        confirmLabel="Submit application"
        cancelLabel="Go back and check"
        onConfirm={submit}
      />
    </Screen>
  );
}
