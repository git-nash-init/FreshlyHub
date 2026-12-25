import { SERVICE_AREAS, useRiderStore, type KycDocument, type VehicleType } from '@freshlyhub/core';
import { Badge, Icon, Input, Row, Screen, StepDots, Tap, Text, radius, spacing, useTheme, type BadgeProps, type IconName } from '@freshlyhub/ui-native';
import { type ReactNode } from 'react';
import { View } from 'react-native';
import { PhotoActions } from '@/components/PhotoActions';
import { BigButton, ChoiceCard, IconCircle, Notice, Thumb, TOUCH } from '@/components/ui';
import { DOC_ICON, VEHICLES, isDocRequired, vehicleInfo } from '@/lib/constants';
import { maskAccount, validateAccountNumber, validateIfsc, validateName, validateUpi } from '@/lib/validate';
import { useLocalStore } from '@/store/local';

// ---------- Progress ----------

export type KycStepKey = 'personal' | 'vehicle' | 'documents' | 'bank';

export interface KycStepInfo {
  key: KycStepKey;
  title: string;
  icon: IconName;
  href: string;
  done: boolean;
  /** What is saved so far, or what the step asks for. */
  summary: string;
}

export const KYC_ORDER: KycStepKey[] = ['personal', 'vehicle', 'documents', 'bank'];

/** Works out which registration steps are complete from what is already saved, so the flow can be resumed. */
export function useKycProgress() {
  const application = useRiderStore((s) => s.application);
  const documents = useRiderStore((s) => s.documents);
  const bank = useRiderStore((s) => s.bank);
  const saved = useLocalStore((s) => s.kycSteps);
  const vehicle: VehicleType = application?.vehicle ?? 'scooter';
  const personalDone = saved.personal && !!application?.name;
  const vehicleDone = saved.vehicle && !!application;
  const required = documents.filter((d) => isDocRequired(d.id, vehicle));
  const added = required.filter((d) => d.status === 'uploaded' || d.status === 'verified');
  const missingDocs = required.filter((d) => d.status === 'missing' || d.status === 'rejected');
  const v = vehicleInfo(vehicle);

  const steps: KycStepInfo[] = [
    { key: 'personal', title: 'Personal details', icon: 'User', href: '/kyc/personal', done: personalDone, summary: personalDone && application ? `${application.name}, ${application.zone}` : 'Name, preferred zone and an emergency contact' },
    { key: 'vehicle', title: 'Vehicle', icon: 'Moped', href: '/kyc/vehicle', done: vehicleDone, summary: vehicleDone && application ? (v.needsNumber ? `${v.label}, ${application.vehicleNumber}` : v.label) : 'What you will deliver on' },
    { key: 'documents', title: 'Documents', icon: 'IdentificationCard', href: '/kyc/documents', done: missingDocs.length === 0, summary: `${added.length} of ${required.length} photos added` },
    { key: 'bank', title: 'Bank details', icon: 'Bank', href: '/kyc/bank', done: !!bank, summary: bank ? maskAccount(bank.accountNumber) : 'Where your payouts are sent' },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  return { steps, doneCount, allDone: doneCount === steps.length, next: steps.find((s) => !s.done), missingDocs, vehicle };
}

/** Where "Save and continue" goes after a step. */
export function nextKycHref(key: KycStepKey): string {
  const i = KYC_ORDER.indexOf(key);
  return i === KYC_ORDER.length - 1 ? '/kyc/review' : `/kyc/${KYC_ORDER[i + 1]}`;
}

// ---------- Step scaffold ----------

export function KycStep({ step, title, intro, children, onSubmit, submitLabel = 'Save and continue', loading }: { step: KycStepKey; title: string; intro: string; children: ReactNode; onSubmit: () => void; submitLabel?: string; loading?: boolean }) {
  const index = KYC_ORDER.indexOf(step);
  return (
    <Screen title={title} padded footer={<BigButton title={submitLabel} onPress={onSubmit} loading={loading} />}>
      <View style={{ gap: spacing.sm, paddingTop: spacing.sm }}>
        <StepDots total={KYC_ORDER.length} current={index} />
        <Text variant="caption" color="body">
          Step {index + 1} of {KYC_ORDER.length}
        </Text>
      </View>
      <Text variant="bodyMd" color="body" style={{ marginTop: spacing.md, marginBottom: spacing.lg }}>
        {intro}
      </Text>
      {children}
    </Screen>
  );
}

/** Lists what is wrong when a form is submitted with errors, so the partner knows to scroll up. */
export function FormProblem({ show, text }: { show: boolean; text: string }) {
  if (!show) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ marginTop: spacing.base }}>
      <Notice tone="error" text={text} />
    </View>
  );
}

export function FieldLabel({ children, hint }: { children: string; hint?: string }) {
  return (
    <View style={{ marginBottom: spacing.sm }}>
      <Text variant="titleMd" accessibilityRole="header">
        {children}
      </Text>
      {hint ? (
        <Text variant="bodySm" color="body" style={{ marginTop: 2 }}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

// ---------- Fields ----------

/** Preferred delivery zone, from the areas FreshlyHub serves. */
export function ZonePicker({ value, onChange, error }: { value: string; onChange: (zone: string) => void; error?: string }) {
  const { colors } = useTheme();
  return (
    <View>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {SERVICE_AREAS.map((a) => {
          const selected = a.area === value;
          return (
            <Tap
              key={a.pincode}
              hitSlop={0}
              haptics="select"
              onPress={() => onChange(a.area)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              label={a.area}
              style={{
                height: TOUCH, paddingHorizontal: spacing.base, borderRadius: radius.full, flexDirection: 'row', alignItems: 'center', gap: 6,
                backgroundColor: selected ? colors.ink : colors.canvas, borderWidth: 1, borderColor: selected ? colors.ink : colors.borderStrong,
              }}
            >
              {selected ? <Icon name="Check" size={16} color={colors.canvas} weight="bold" /> : null}
              <Text variant="titleSm" color={selected ? 'canvas' : 'ink'}>
                {a.area}
              </Text>
            </Tap>
          );
        })}
      </View>
      {error ? (
        <Row gap="xs" style={{ marginTop: spacing.sm }}>
          <Icon name="WarningCircle" size={14} color={colors.error} weight="fill" />
          <Text variant="captionSm" color="error" accessibilityLiveRegion="polite" style={{ flex: 1 }}>
            {error}
          </Text>
        </Row>
      ) : null}
    </View>
  );
}

export function VehicleFields({ vehicle, onVehicle, number, onNumber, numberError }: { vehicle: VehicleType; onVehicle: (v: VehicleType) => void; number: string; onNumber: (v: string) => void; numberError?: string }) {
  const info = vehicleInfo(vehicle);
  return (
    <View style={{ gap: spacing.lg }}>
      <View>
        <FieldLabel>Vehicle type</FieldLabel>
        <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
          {VEHICLES.map((v) => (
            <ChoiceCard key={v.key} title={v.label} detail={v.detail} icon={v.icon} selected={v.key === vehicle} onPress={() => onVehicle(v.key)} />
          ))}
        </View>
      </View>
      {info.needsNumber ? (
        <View>
          <FieldLabel>Registration number</FieldLabel>
          <Input
            label="Registration number"
            value={number}
            onChangeText={(t) => onNumber(t.toUpperCase().slice(0, 13))}
            autoCapitalize="characters"
            autoCorrect={false}
            placeholder="AS 01 AB 1234"
            hint="As on your number plate, for example AS 01 AB 1234."
            error={numberError}
            returnKeyType="done"
          />
        </View>
      ) : (
        <Notice tone="info" text="A bicycle does not need a registration number, a driving licence or an RC." />
      )}
    </View>
  );
}

export interface BankForm {
  holderName: string;
  accountNumber: string;
  confirmAccount: string;
  ifsc: string;
  upiId: string;
}
export type BankErrors = Partial<Record<keyof BankForm, string>>;

export function BankFields({ form, errors, onChange }: { form: BankForm; errors: BankErrors; onChange: (patch: Partial<BankForm>) => void }) {
  return (
    <View style={{ gap: spacing.base }}>
      <Input label="Account holder name" value={form.holderName} onChangeText={(t) => onChange({ holderName: t })} autoCapitalize="words" autoComplete="name" error={errors.holderName} hint="Exactly as printed in your passbook." returnKeyType="next" />
      <Input label="Account number" value={form.accountNumber} onChangeText={(t) => onChange({ accountNumber: t.replace(/\D/g, '').slice(0, 18) })} keyboardType="number-pad" error={errors.accountNumber} />
      <Input
        label="Re-enter account number"
        value={form.confirmAccount}
        onChangeText={(t) => onChange({ confirmAccount: t.replace(/\D/g, '').slice(0, 18) })}
        keyboardType="number-pad"
        error={errors.confirmAccount}
        hint="Type it again so a wrong digit does not send your money elsewhere."
      />
      <Input label="IFSC code" value={form.ifsc} onChangeText={(t) => onChange({ ifsc: t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11) })} autoCapitalize="characters" autoCorrect={false} placeholder="SBIN0000221" error={errors.ifsc} hint="11 characters, printed on your cheque book or passbook." />
      <Input label="UPI ID (optional)" value={form.upiId} onChangeText={(t) => onChange({ upiId: t.trim() })} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="name@bank" error={errors.upiId} />
    </View>
  );
}

export function checkBank(form: BankForm): BankErrors {
  const holder = validateName(form.holderName);
  return {
    holderName: holder ? (form.holderName.trim() ? holder : 'Enter the account holder name.') : undefined,
    accountNumber: validateAccountNumber(form.accountNumber),
    confirmAccount: !form.confirmAccount ? 'Enter the account number again.' : form.confirmAccount !== form.accountNumber ? 'The two account numbers do not match. Check both.' : undefined,
    ifsc: validateIfsc(form.ifsc),
    upiId: validateUpi(form.upiId),
  };
}

// ---------- Documents ----------

const DOC_STATUS: Record<KycDocument['status'], { label: string; tone: NonNullable<BadgeProps['tone']>; icon: IconName }> = {
  missing: { label: 'Not added', tone: 'neutral', icon: 'Circle' },
  uploaded: { label: 'Photo added', tone: 'success', icon: 'CheckCircle' },
  verified: { label: 'Verified', tone: 'success', icon: 'SealCheck' },
  rejected: { label: 'Rejected, add a clearer photo', tone: 'error', icon: 'WarningCircle' },
};

export function DocumentStatusBadge({ status }: { status: KycDocument['status'] }) {
  const s = DOC_STATUS[status];
  return <Badge label={s.label} tone={s.tone} icon={s.icon} />;
}

/** One document with its status, thumbnail and the two ways to add a photo. */
export function DocumentCard({ doc, required, onPicked, readOnly }: { doc: KycDocument; required: boolean; onPicked: (uri: string) => void; readOnly?: boolean }) {
  const { colors } = useTheme();
  const hasPhoto = !!doc.uri;
  return (
    <View style={{ borderRadius: radius.md, borderWidth: 1, borderColor: colors.hairline, backgroundColor: colors.surfaceCard, padding: spacing.base, gap: spacing.md }}>
      <Row gap="md" align="flex-start">
        {doc.uri ? <Thumb uri={doc.uri} alt={`Your photo of ${doc.title}`} /> : <IconCircle icon={DOC_ICON[doc.id]} />}
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Text variant="titleMd" accessibilityRole="header">
            {doc.title}
          </Text>
          <Text variant="bodySm" color="body">
            {doc.hint}
          </Text>
          <Row gap="sm" wrap style={{ marginTop: 2 }}>
            <DocumentStatusBadge status={doc.status} />
            {required ? null : <Badge label="Optional for a bicycle" tone="neutral" />}
          </Row>
        </View>
      </Row>
      {readOnly ? null : <PhotoActions onPicked={onPicked} hasPhoto={hasPhoto} what={doc.title} />}
    </View>
  );
}
