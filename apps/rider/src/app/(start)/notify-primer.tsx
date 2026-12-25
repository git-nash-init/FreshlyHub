import { formatPrice, useAppStore } from '@freshlyhub/core';
import { Button, LogoMark, Row, Screen, Text, radius, shadow, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { BigButton } from '@/components/ui';
import { useChrome } from '@/lib/chrome';
import { resetTo } from '@/lib/nav';
import { useLocalStore } from '@/store/local';

function NotificationPreview({ title, body, time, faded }: { title: string; body: string; time: string; faded?: boolean }) {
  const { colors } = useTheme();
  const chrome = useChrome();
  return (
    <View style={[{ backgroundColor: colors.canvas, borderRadius: radius.lg, padding: spacing.base, opacity: faded ? 0.6 : 1, transform: [{ scale: faded ? 0.94 : 1 }] }, shadow]}>
      <Row gap="md" align="flex-start">
        <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: chrome.bg, alignItems: 'center', justifyContent: 'center' }}>
          <LogoMark size={28} color={chrome.fg} />
        </View>
        <View style={{ flex: 1 }}>
          <Row justify="space-between">
            <Text variant="titleSm">{title}</Text>
            <Text variant="captionSm" color="body">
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
  const setAppNotify = useAppStore((s) => s.setNotify);
  const setOnboarded = useAppStore((s) => s.setOnboarded);
  const setNotify = useLocalStore((s) => s.setNotify);

  const finish = (allow: boolean) => {
    // The system permission prompt arrives with push delivery; for now this records the choice.
    setAppNotify({ notifyOrders: allow, notificationPrimerSeen: true });
    setNotify({ requests: allow, payouts: allow });
    setOnboarded(true);
    resetTo(router, '/(tabs)');
  };

  return (
    <Screen
      bare
      padded
      footer={
        <View style={{ gap: spacing.xs }}>
          <BigButton title="Turn on notifications" icon="BellRinging" onPress={() => finish(true)} />
          <Button title="Not now" variant="ghost" onPress={() => finish(false)} />
        </View>
      }
    >
      <View style={{ marginTop: spacing.xl, backgroundColor: colors.surfaceSoft, borderRadius: radius.lg, padding: spacing.lg, paddingTop: spacing.xl, gap: spacing.sm }}>
        <NotificationPreview title="Payout sent" body={`${formatPrice(4820)} is on its way to your bank account.`} time="Yesterday" faded />
        <NotificationPreview title="New order request" body={`${formatPrice(38)} for 2.1 km. Respond within 30 seconds.`} time="now" />
      </View>
      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        <Text variant="displayXl" accessibilityRole="header">
          Do not miss an order request
        </Text>
        <Text variant="bodyMd" color="body">
          Requests wait only 30 seconds. Notifications tell you about new requests, payouts and incentives even when your phone is in your pocket. You can change this in Account at any time.
        </Text>
      </View>
    </Screen>
  );
}
