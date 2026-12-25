import { DEMO_OTP_HINT, DEMO_USER, formatPhone, useAppStore, useAuthStore, useT, validatePhone } from '@freshlyhub/core';
import { Button, InlineNotice, Input, LogoMark, Row, Screen, Tap, Text, goBack, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';

export default function LoginScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const t = useT();
  const startLogin = useAuthStore((s) => s.startLogin);
  const continueAsGuest = useAuthStore((s) => s.continueAsGuest);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  const send = (number = phone) => {
    const problem = validatePhone(number);
    if (problem) return setError(problem);
    setError(undefined);
    setSending(true);
    // Stands in for the SMS request.
    setTimeout(() => {
      startLogin(number);
      setSending(false);
      router.push('/otp');
    }, 700);
  };

  return (
    <Screen padded onBack={() => router.back()}>
      <View style={{ gap: spacing.sm, paddingTop: spacing.sm }}>
        <LogoMark size={48} />
        <Text variant="displayXl" accessibilityRole="header" style={{ marginTop: spacing.md }}>
          {t('auth.title')}
        </Text>
        <Text variant="bodyMd" color="muted">
          {t('auth.body')}
        </Text>
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.base }}>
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
          onSubmitEditing={() => send()}
        />
        <Button title={t('auth.sendCode')} onPress={() => send()} loading={sending} disabled={phone.length < 10} />
      </View>

      <Row gap="md" style={{ marginVertical: spacing.lg }}>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.hairline }} />
        <Text variant="captionSm" color="muted">
          or
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.hairline }} />
      </Row>

      <View style={{ gap: spacing.md }}>
        <Button title="Continue with Google" icon="GoogleLogo" variant="secondary" onPress={() => send(DEMO_USER.phone)} />
        {Platform.OS === 'ios' ? <Button title="Continue with Apple" icon="AppleLogo" variant="secondary" onPress={() => send(DEMO_USER.phone)} /> : null}
        <Button
          title={t('auth.guest')}
          variant="ghost"
          onPress={() => {
            continueAsGuest();
            if (useAppStore.getState().onboarded) goBack('/(tabs)');
            else router.push('/location-primer');
          }}
        />
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
        <InlineNotice
          tone="info"
          text={`Demo build. Use ${formatPhone(DEMO_USER.phone)} to sign in to an account with orders and a wallet, or any other number to start fresh. ${DEMO_OTP_HINT.replace('Demo build: e', 'E')}`}
          actionLabel="Fill"
          onAction={() => setPhone(DEMO_USER.phone)}
        />
        <Tap onPress={() => router.push('/legal/terms')} label="Read the terms and privacy policy">
          <Text variant="captionSm" color="muted" align="center">
            {t('auth.terms')}
          </Text>
        </Tap>
      </View>
    </Screen>
  );
}
