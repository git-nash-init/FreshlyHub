import { useRiderStore } from '@freshlyhub/core';
import { spacing } from '@freshlyhub/ui-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Notice } from '@/components/ui';
import { BankFields, FormProblem, KycStep, checkBank, nextKycHref, type BankErrors, type BankForm } from '@/features/kyc/shared';

export default function KycBankScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const rider = useRiderStore((s) => s.rider);
  const application = useRiderStore((s) => s.application);
  const bank = useRiderStore((s) => s.bank);
  const saveBank = useRiderStore((s) => s.saveBank);
  const [form, setForm] = useState<BankForm>({
    holderName: bank?.holderName ?? application?.name ?? '',
    accountNumber: bank?.accountNumber ?? '',
    confirmAccount: bank?.accountNumber ?? '',
    ifsc: bank?.ifsc ?? '',
    upiId: bank?.upiId ?? '',
  });
  const [errors, setErrors] = useState<BankErrors>({});

  if (!rider) return <Redirect href="/" />;

  const submit = () => {
    const next = checkBank(form);
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    saveBank({ holderName: form.holderName.trim(), accountNumber: form.accountNumber, ifsc: form.ifsc, upiId: form.upiId || undefined });
    if (from === 'review') router.back();
    else router.replace(nextKycHref('bank'));
  };

  return (
    <KycStep step="bank" title="Bank details" intro="Your weekly payouts and any withdrawals are sent to this account. It must be in your own name." onSubmit={submit}>
      <BankFields
        form={form}
        errors={errors}
        onChange={(patch) => {
          setForm((f) => ({ ...f, ...patch }));
          const keys = Object.keys(patch) as (keyof BankForm)[];
          if (keys.some((k) => errors[k])) setErrors((e) => ({ ...e, ...Object.fromEntries(keys.map((k) => [k, undefined])) }));
        }}
      />
      <View style={{ marginTop: spacing.base }}>
        <Notice tone="info" icon="ShieldCheck" text="We use these details only to pay you. Demo build: they are stored on this phone and not sent anywhere." />
      </View>
      <FormProblem show={Object.values(errors).some(Boolean)} text="Some bank details need correcting. Check the fields marked in red above." />
    </KycStep>
  );
}
