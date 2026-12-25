import { useAppStore, useT } from '@freshlyhub/core';
import { Button, LogoMark, Row, Screen, Text, radius, shadow, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

function NotificationPreview({ title, body, time, faded }: { title: string; body: string; time: string; faded?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[{ backgroundColor: colors.canvas, borderRadius: radius.lg, padding: spacing.base, opacity: faded ? 0.55 : 1, transform: [{ scale: faded ? 0.94 : 1 }] }, shadow]}>
      <Row gap="md" align="flex-start">
        <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
          <LogoMark size={28} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Row justify="space-between">
            <Text variant="titleSm">{title}</Text>
            <Text variant="captionSm" color="muted">
              {time}
            </Text>
          </Row>
          <Text variant="bodySm" color="body">
            {body}
          </Text>
        </View>
      </Row>
    </View>
  );
}

export default function NotifyPrimerScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const t = useT();
  const setNotify = useAppStore((s) => s.setNotify);
  const setOnboarded = useAppStore((s) => s.setOnboarded);

  const finish = (allow: boolean) => {
    // The system permission prompt is wired in with push delivery; for now this records the choice.
    setNotify({ notifyOrders: allow, notificationPrimerSeen: true });
    setOnboarded(true);
    router.dismissAll();
    router.replace('/(tabs)');
  };

  return (
    <Screen
      bare
      padded
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button title={t('notifications.allow')} icon="BellRinging" onPress={() => finish(true)} />
          <Button title={t('notifications.later')} variant="ghost" onPress={() => finish(false)} />
        </View>
      }
    >
      <View style={{ marginTop: spacing.xl, backgroundColor: colors.surfaceSoft, borderRadius: radius.lg, padding: spacing.lg, paddingTop: spacing.xl, gap: spacing.sm }}>
        <NotificationPreview title="Order packed" body="Your order has left the store." time="6 min ago" faded />
        <NotificationPreview title="Dipankar is 2 minutes away" body="Keep your delivery code ready: 4827" time="now" />
      </View>
      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        <Text variant="displayXl" accessibilityRole="header">
          {t('notifications.title')}
        </Text>
        <Text variant="bodyMd" color="muted">
          {t('notifications.body')} Offers stay off unless you turn them on in Settings.
        </Text>
      </View>
    </Screen>
  );
}
