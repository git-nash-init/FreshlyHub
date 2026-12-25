import { useRiderStore } from '@freshlyhub/core';
import { ConfirmSheet, KeyValue, Screen, Text, spacing, useToast } from '@freshlyhub/ui-native';
import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton, Notice, Panel } from '@/components/ui';
import { BankFields, FormProblem, checkBank, type BankErrors, type BankForm } from '@/features/kyc/shared';
import { maskAccount } from '@/lib/validate';

export default function BankDetailsScreen() {
  const router = useRouter();
  const toast = useToast();
  const rider = useRiderStore((s) => s.rider);
  const bank = useRiderStore((s) => s.bank);
  const saveBank = useRiderStore((s) => s.saveBank);
  // The saved account number is never shown in full, so a change always starts from empty account fields.
  const [form, setForm] = useState<BankForm>({ holderName: bank?.holderName ?? rider?.name ?? '', accountNumber: '', confirmAccount: '', ifsc: bank?.ifsc ?? '', upiId: bank?.upiId ?? '' });
  const [errors, setErrors] = useState<BankErrors>({});
  const [confirm, setConfirm] = useState(false);

  if (!rider) return <Redirect href="/" />;

  const review = () => {
    const next = checkBank(form);
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    setConfirm(true);
  };

  return (
    <Screen title="Bank details" padded footer={<BigButton title={bank ? 'Save new account' : 'Save bank details'} onPress={review} />}>
      <View style={{ paddingTop: spacing.sm, gap: spacing.base }}>
        {bank ? (
          <Panel>
            <Text variant="titleMd" accessibilityRole="header" style={{ marginBottom: spacing.xs }}>
              Payouts go to
            </Text>
            <KeyValue label="Account holder" value={bank.holderName} />
            <KeyValue label="Account" value={maskAccount(bank.accountNumber)} />
            <KeyValue label="IFSC" value={bank.ifsc} />
            {bank.upiId ? <KeyValue label="UPI ID" value={bank.upiId} /> : null}
          </Panel>
        ) : (
          <Notice tone="warning" text="No bank account is saved. Add one to receive payouts." />
        )}
        <Text variant="displaySm" accessibilityRole="header">
          {bank ? 'Change your account' : 'Add your account'}
        </Text>
        <BankFields
          form={form}
          errors={errors}
          onChange={(patch) => {
            setForm((f) => ({ ...f, ...patch }));
            const keys = Object.keys(patch) as (keyof BankForm)[];
            if (keys.some((k) => errors[k])) setErrors((e) => ({ ...e, ...Object.fromEntries(keys.map((k) => [k, undefined])) }));
          }}
        />
        <Notice tone="info" icon="ShieldCheck" text="The account must be in your own name. Payouts already being processed still go to the old account." />
      </View>
      <FormProblem show={Object.values(errors).some(Boolean)} text="Some bank details need correcting. Check the fields marked in red above." />

      <ConfirmSheet
        visible={confirm}
        onClose={() => setConfirm(false)}
        title="Send future payouts to this account?"
        body={`${form.holderName.trim()}, ${maskAccount(form.accountNumber).toLowerCase()}, IFSC ${form.ifsc}. Every payout from now on goes here.`}
        confirmLabel="Save this account"
        cancelLabel="Go back and check"
        onConfirm={() => {
          saveBank({ holderName: form.holderName.trim(), accountNumber: form.accountNumber, ifsc: form.ifsc, upiId: form.upiId || undefined });
          toast('Bank details saved.', { tone: 'success' });
          router.back();
        }}
      />
    </Screen>
  );
}
