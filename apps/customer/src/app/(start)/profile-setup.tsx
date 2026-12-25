import { useAuthStore, useT, validateEmail, validateRequired } from '@freshlyhub/core';
import { Button, Input, Screen, Text, spacing } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { continueAfterSignIn } from '@/lib/afterSignIn';
import { useState } from 'react';
import { View } from 'react-native';

export default function ProfileSetupScreen() {
  const router = useRouter();
  const t = useT();
  const completeProfile = useAuthStore((s) => s.completeProfile);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [referral, setReferral] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const submit = () => {
    const next = { name: validateRequired(name, 'your name'), email: email ? validateEmail(email) : undefined };
    setErrors(next);
    if (next.name || next.email) return;
    completeProfile({ name, email, referralCode: referral });
    continueAfterSignIn(router);
  };

  return (
    <Screen noBack padded footer={<Button title={t('common.continue')} onPress={submit} />}>
      <View style={{ gap: spacing.sm, paddingTop: spacing.lg }}>
        <Text variant="displayXl" accessibilityRole="header">
          {t('profile.title')}
        </Text>
        <Text variant="bodyMd" color="muted">
          Your name goes on the order so the rider knows who to ask for.
        </Text>
      </View>
      <View style={{ marginTop: spacing.lg, gap: spacing.base }}>
        <Input label={t('profile.name')} value={name} onChangeText={setName} error={errors.name} autoFocus autoCapitalize="words" textContentType="name" autoComplete="name" returnKeyType="next" />
        <Input label={t('profile.email')} value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" textContentType="emailAddress" autoComplete="email" hint="For invoices and order receipts." />
        <Input label={t('profile.referral')} value={referral} onChangeText={(v) => setReferral(v.toUpperCase())} autoCapitalize="characters" icon="Gift" hint="A friend's code adds a welcome reward to your wallet." />
      </View>
    </Screen>
  );
}
