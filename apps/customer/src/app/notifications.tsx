import { timeAgo, useNotificationStore, type AppNotification, type NotificationKind } from '@freshlyhub/core';
import { Button, EmptyState, Icon, Row, Screen, Tap, Text, layout, spacing, useTheme, useToast, type IconName } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { daysAgo } from '@/components/account/common';

const KIND: Record<NotificationKind, { icon: IconName; label: string }> = {
  order: { icon: 'Package', label: 'Order update' },
  offer: { icon: 'SealPercent', label: 'Offer' },
  wallet: { icon: 'Wallet', label: 'Wallet' },
  system: { icon: 'Megaphone', label: 'Announcement' },
};

export default function NotificationsScreen() {
  const router = useRouter();
  const toast = useToast();
  const items = useNotificationStore((s) => s.items);
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);

  const sorted = [...items].sort((a, b) => b.at.localeCompare(a.at));
  const today = sorted.filter((n) => daysAgo(n.at) === 0);
  const earlier = sorted.filter((n) => daysAgo(n.at) > 0);
  const unread = items.filter((n) => !n.read).length;

  const open = (n: AppNotification) => {
    if (!n.read) markRead(n.id);
    if (n.href) router.push(n.href);
  };

  if (sorted.length === 0) {
    return (
      <Screen title="Notifications">
        <EmptyState
          icon="Bell"
          title="No notifications yet"
          body="Order updates appear here as your delivery moves. Offers appear only if you turn them on."
          actionLabel="Notification settings"
          onAction={() => router.push('/settings')}
        />
      </Screen>
    );
  }

  return (
    <Screen
      title="Notifications"
      subtitle={unread ? `${unread} unread` : 'All read'}
      right={
        unread ? (
          <Button
            title="Mark all as read"
            variant="ghost"
            size="sm"
            onPress={() => {
              markAllRead();
              toast('All notifications marked as read.');
            }}
          />
        ) : undefined
      }
    >
      <Section title="Today" items={today} onOpen={open} />
      <Section title="Earlier" items={earlier} onOpen={open} />
    </Screen>
  );
}

function Section({ title, items, onOpen }: { title: string; items: AppNotification[]; onOpen: (n: AppNotification) => void }) {
  const { colors } = useTheme();
  if (items.length === 0) return null;
  return (
    <View>
      <Text variant="titleSm" color="muted" accessibilityRole="header" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.base, paddingBottom: spacing.xs }}>
        {title}
      </Text>
      {items.map((n, i) => {
        const kind = KIND[n.kind];
        return (
          <View key={n.id}>
            <Tap
              onPress={() => onOpen(n)}
              hitSlop={0}
              label={`${n.read ? '' : 'Unread. '}${kind.label}. ${n.title}. ${n.body} ${timeAgo(n.at)}${n.href ? '. Opens details' : ''}`}
              style={{ backgroundColor: n.read ? 'transparent' : colors.surfaceSoft }}
            >
              <Row gap="md" align="flex-start" style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.md, minHeight: 72 }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: n.read ? colors.surfaceSoft : colors.canvas, borderWidth: n.read ? 0 : 1, borderColor: colors.hairline, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={kind.icon} size={20} color={colors.ink} weight={n.read ? 'regular' : 'fill'} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant={n.read ? 'bodyMd' : 'titleMd'}>{n.title}</Text>
                  <Text variant="bodySm" color="body">
                    {n.body}
                  </Text>
                  <Text variant="captionSm" color="muted" style={{ marginTop: 2 }}>
                    {n.read ? timeAgo(n.at) : `New, ${timeAgo(n.at).toLowerCase()}`}
                  </Text>
                </View>
                {n.read ? (
                  n.href ? <Icon name="CaretRight" size={16} color={colors.mutedSoft} /> : null
                ) : (
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary, marginTop: 6 }} />
                )}
              </Row>
            </Tap>
            {i < items.length - 1 ? <View style={{ height: 1, backgroundColor: colors.hairlineSoft, marginLeft: layout.gutter + 52 }} /> : null}
          </View>
        );
      })}
    </View>
  );
}
