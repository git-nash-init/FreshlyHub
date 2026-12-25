import { timeAgo, useRiderStore, type NotificationKind } from '@freshlyhub/core';
import { Badge, EmptyState, Row, Screen, Text, layout, spacing, useTheme, useToast, type IconName } from '@freshlyhub/ui-native';
import { View } from 'react-native';
import { BigButton, IconCircle, LoadGate, useLoad } from '@/components/ui';

const KIND_ICON: Record<NotificationKind, IconName> = { order: 'Package', offer: 'Target', wallet: 'Bank', system: 'Megaphone' };

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const load = useLoad();
  const notifications = useRiderStore((s) => s.notifications);
  const markRead = useRiderStore((s) => s.markNotificationsRead);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <Screen
      title="Notifications"
      subtitle={unread > 0 ? `${unread} new` : undefined}
      footer={
        unread > 0 ? (
          <BigButton
            title="Mark all as read"
            icon="Checks"
            variant="dark"
            onPress={() => {
              markRead();
              toast('All notifications marked as read.', { tone: 'success' });
            }}
          />
        ) : undefined
      }
    >
      <LoadGate load={load}>
        {notifications.length === 0 ? (
          <EmptyState icon="Bell" title="No notifications" body="Payout updates, new incentives and safety alerts show here." />
        ) : (
          <View accessibilityLiveRegion="polite">
            {notifications.map((n) => (
              <Row
                key={n.id}
                gap="md"
                align="flex-start"
                accessible
                accessibilityLabel={`${n.read ? '' : 'New. '}${n.title}. ${n.body} ${timeAgo(n.at)}`}
                style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.base, borderBottomWidth: 1, borderBottomColor: colors.hairlineSoft, backgroundColor: n.read ? colors.canvas : colors.surfaceSoft }}
              >
                <IconCircle icon={KIND_ICON[n.kind]} tone={n.read ? 'soft' : 'ink'} size={44} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Row gap="sm" justify="space-between" align="flex-start">
                    <Text variant="titleMd" style={{ flex: 1 }}>
                      {n.title}
                    </Text>
                    {n.read ? null : <Badge label="New" tone="dark" />}
                  </Row>
                  <Text variant="bodyMd" color="body">
                    {n.body}
                  </Text>
                  <Text variant="bodySm" color="body" style={{ marginTop: 2 }}>
                    {timeAgo(n.at)}
                  </Text>
                </View>
              </Row>
            ))}
          </View>
        )}
      </LoadGate>
    </Screen>
  );
}
