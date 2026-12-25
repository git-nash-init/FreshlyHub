import { maskPhone, useAddressStore, useAuthStore, useT } from '@freshlyhub/core';
import { Button, OtpInput, Screen, Tap, Text, haptic, spacing } from '@freshlyhub/ui-native';
import { Redirect, useRouter } from 'expo-router';
import { continueAfterSignIn } from '@/lib/afterSignIn';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

const RESEND_SECONDS = 30;

export default function OtpScreen() {
  const router = useRouter();
  const t = useT();
  const phone = useAuthStore((s) => s.pendingPhone);
  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [verifying, setVerifying] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  if (!phone && !done) return <Redirect href="/login" />;

  const verify = (value: string) => {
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
      if (result.isNewUser) return router.replace('/profile-setup');
      continueAfterSignIn(router);
    }, 600);
  };

  return (
    <Screen padded>
      <View style={{ gap: spacing.sm, paddingTop: spacing.sm }}>
        <Text variant="displayXl" accessibilityRole="header">
          {t('otp.title')}
        </Text>
        <Text variant="bodyMd" color="muted">
          {t('otp.body', { phone: phone ? maskPhone(phone) : '' })}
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
          <Text variant="bodySm" color="error" accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : (
          <Text variant="captionSm" color="muted">
            Demo build: any 4 digits work. 0000 shows the wrong-code message.
          </Text>
        )}
      </View>

      <View style={{ marginTop: spacing.xl, gap: spacing.base }}>
        <Button title={t('otp.verify')} onPress={() => verify(code)} loading={verifying} disabled={code.length < 4} />
        {seconds > 0 ? (
          <Text variant="bodySm" color="muted" align="center" style={{ fontVariant: ['tabular-nums'] }}>
            {t('otp.resendIn', { seconds })}
          </Text>
        ) : (
          <Tap
            onPress={() => {
              setSeconds(RESEND_SECONDS);
              setCode('');
              setError(undefined);
            }}
            style={{ alignSelf: 'center', paddingVertical: spacing.sm }}
          >
            <Text variant="titleSm" color="primary">
              {t('otp.resend')}
            </Text>
          </Tap>
        )}
      </View>
    </Screen>
  );
}
