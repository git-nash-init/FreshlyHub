import { Screen, Switch, spacing } from '@freshlyhub/ui-native';
import { View } from 'react-native';
import { MenuRow, Notice } from '@/components/ui';
import { useLocalStore, type NotifySettings } from '@/store/local';

const ROWS: { key: keyof NotifySettings; title: string; subtitle: string; locked?: boolean }[] = [
  { key: 'requests', title: 'New order requests', subtitle: 'Alert when a request arrives, even if the app is in the background' },
  { key: 'sound', title: 'Request sound', subtitle: 'Loud ring for 30 seconds while a request waits' },
  { key: 'payouts', title: 'Payouts and cash', subtitle: 'When a payout is sent, paid or fails, and cash limit reminders' },
  { key: 'incentives', title: 'Incentives', subtitle: 'New targets and when you are close to one' },
  { key: 'safety', title: 'Safety and weather alerts', subtitle: 'Always on, so you are warned about rain, floods and road closures', locked: true },
];

export default function NotificationSettingsScreen() {
  const notify = useLocalStore((s) => s.notify);
  const setNotify = useLocalStore((s) => s.setNotify);
  return (
    <Screen title="Notification settings">
      <View style={{ paddingTop: spacing.sm }}>
        {ROWS.map((row) => (
          <MenuRow
            key={row.key}
            title={row.title}
            subtitle={row.subtitle}
            trailing={<Switch value={row.locked ? true : notify[row.key]} disabled={row.locked} onChange={(v) => setNotify({ [row.key]: v })} label={row.title} />}
          />
        ))}
      </View>
      {notify.requests ? null : (
        <View style={{ padding: spacing.base }} accessibilityLiveRegion="polite">
          <Notice tone="warning" text="With request alerts off you only see new orders while this app is open on the Home screen." />
        </View>
      )}
    </Screen>
  );
}
