import { DEMO_RIDER, formatPhone, useRiderStore, useT } from '@freshlyhub/core';
import { OtpInput, Screen, Text, haptic, spacing } from '@freshlyhub/ui-native';
import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { BigButton, Notice, TextLink } from '@/components/ui';
import { resetTo } from '@/lib/nav';

const RESEND_SECONDS = 30;

export default function OtpScreen() {
  const router = useRouter();
  const t = useT();
  const phone = useRiderStore((s) => s.pendingPhone);
  const verifyOtp = useRiderStore((s) => s.verifyOtp);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [verifying, setVerifying] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [done, setDone] = useState(false);
  // Kept for the screen's lifetime: the store clears the pending number once the code is accepted.
  const [sentTo] = useState(phone);

  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  if (!phone && !done) return <Redirect href="/login" />;

  const verify = (value: string) => {
    if (verifying) return;
    setVerifying(true);
    setTimeout(() => {
      const result = verifyOtp(value);
      setVerifying(false);
      if (!result.ok) {
        haptic('error');
        setError(result.error);
        setCode('');
        return;
      }
      haptic('success');
      setDone(true);
      // The launch gate sends new partners to registration and approved partners onwards.
      resetTo(router, '/');
    }, 600);
  };

  const isDemoNumber = sentTo === DEMO_RIDER.phone;

  return (
    <Screen padded footer={<BigButton title={t('otp.verify')} onPress={() => verify(code)} loading={verifying} disabled={code.length < 4} />}>
      <View style={{ gap: spacing.sm, paddingTop: spacing.sm }}>
        <Text variant="displayXl" accessibilityRole="header">
          {t('otp.title')}
        </Text>
        <Text variant="bodyMd" color="body">
          {t('otp.body', { phone: sentTo ? formatPhone(sentTo) : '' })}
        </Text>
      </View>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        <OtpInput
          value={code}
          onChange={(v) => {
            setCode(v);
            if (error) setError(undefined);
          }}
          error={!!error}
          onComplete={verify}
        />
        {error ? (
          <Text variant="bodyMd" color="error" accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}
      </View>

      <View style={{ marginTop: spacing.lg }}>
        {seconds > 0 ? (
          <Text variant="bodyMd" color="body" style={{ fontVariant: ['tabular-nums'] }}>
            {t('otp.resendIn', { seconds })}
          </Text>
        ) : (
          <TextLink
            title={t('otp.resend')}
            align="left"
            onPress={() => {
              setSeconds(RESEND_SECONDS);
              setCode('');
              setError(undefined);
            }}
          />
        )}
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <Notice
          tone="info"
          text={
            isDemoNumber
              ? 'Demo build: any 4 digits sign in to the approved demo account. 0000 shows the wrong-code message.'
              : 'Demo build: any 4 digits start a new registration for this number. 0000 shows the wrong-code message.'
          }
        />
      </View>
    </Screen>
  );
}
