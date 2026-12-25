import { DEMO_RIDER, formatPhone, useRiderStore, useT, validatePhone } from '@freshlyhub/core';
import { Input, Logo, Screen, Text, spacing } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { BigButton, Notice, TextLink } from '@/components/ui';

export default function LoginScreen() {
  const router = useRouter();
  const t = useT();
  const startLogin = useRiderStore((s) => s.startLogin);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  const send = () => {
    const problem = validatePhone(phone);
    if (problem) return setError(problem);
    setError(undefined);
    setSending(true);
    // Stands in for the SMS request.
    setTimeout(() => {
      startLogin(phone);
      setSending(false);
      router.push('/otp');
    }, 700);
  };

  return (
    <Screen bare padded footer={<BigButton title={t('auth.sendCode')} onPress={send} loading={sending} />}>
      <View style={{ gap: spacing.sm, paddingTop: spacing.xl }}>
        <Logo size={28} suffix="Partner" />
        <Text variant="displayXl" accessibilityRole="header" style={{ marginTop: spacing.lg }}>
          {t('auth.title')}
        </Text>
        <Text variant="bodyMd" color="body">
          {t('auth.body')} New partners can register with the same number.
        </Text>
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <Input
          label={t('auth.phone')}
          prefix="+91"
          value={phone}
          onChangeText={(v) => {
            setPhone(v.replace(/\D/g, '').slice(0, 10));
            if (error) setError(undefined);
          }}
          keyboardType="number-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          maxLength={10}
          error={error}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={send}
        />
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
        <Notice
          tone="info"
          text={`Demo build. ${formatPhone(DEMO_RIDER.phone)} signs in to an approved partner account with earnings and orders. Any other number starts registration.`}
          actionLabel="Fill"
          onAction={() => {
            setPhone(DEMO_RIDER.phone);
            setError(undefined);
          }}
        />
        <TextLink title="Read the terms and privacy policy" onPress={() => router.push('/legal')} />
      </View>
    </Screen>
  );
}
