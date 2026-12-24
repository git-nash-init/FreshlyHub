import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import type { IconName } from '@freshlyhub/icons';
import type { NotificationItem, NotificationKind } from '@freshlyhub/shared';
import {
  EmptyStateView,
  FhButton,
  FhIcon,
  UiStateOverlayBanner,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

const GROUP_ORDER: Array<{
  key: 'orders' | 'offers' | 'wallet' | 'restocks';
  title: string;
  kinds: NotificationKind[];
  icon: IconName;
}> = [
  { key: 'orders', title: 'Orders', kinds: ['order'], icon: 'truck-rider' },
  { key: 'offers', title: 'Offers', kinds: ['offer'], icon: 'tag-coupon' },
  { key: 'wallet', title: 'Wallet', kinds: ['wallet', 'system'], icon: 'wallet' },
  { key: 'restocks', title: 'Restocks', kinds: ['restock'], icon: 'leaf' },
];

function resolveNotificationRoute(raw?: string): string | null {
  if (!raw) return null;
  if (raw.startsWith('/track/')) {
    const orderId = raw.replace('/track/', '');
    return `/orders/${orderId}/track`;
  }
  if (raw === '/orders') return '/(tabs)/orders';
  return raw;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { state, store, colors, radii, unreadNotifications } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const grouped = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      ...group,
      items: state.notifications.filter((n) => group.kinds.includes(n.kind)),
    })).filter((g) => g.items.length > 0);
  }, [state.notifications]);

  const handleTap = (item: NotificationItem) => {
    triggerLight();
    store.markNotificationRead(item.id);
    const target = resolveNotificationRoute(item.targetRoute);
    if (target) {
      router.push(target as never);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.sm }]}
        >
          <FhIcon name="chevron-left" size={20} color={colors.ink} />
        </Pressable>
        <View style={styles.flexOne}>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Notifications</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            {unreadNotifications > 0
              ? `${unreadNotifications} unread update${unreadNotifications === 1 ? '' : 's'}`
              : 'All caught up'}
          </Text>
        </View>
        {unreadNotifications > 0 && (
          <FhButton
            label="Mark All Read"
            size="sm"
            variant="ghost"
            onPress={() => {
              triggerSuccess();
              store.markAllNotificationsRead();
            }}
          />
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <UiStateOverlayBanner />

        {state.notifications.length === 0 ? (
          <EmptyStateView
            icon="bell"
            title="No notifications yet"
            message="Order dispatch updates, restock alerts, bonus credits, and fresh deals will appear here."
            actionLabel="Browse Fresh Deals"
            onAction={() => router.push('/(tabs)')}
          />
        ) : (
          grouped.map((group) => (
            <View key={group.key} style={styles.groupBlock}>
              <View style={styles.groupHead}>
                <FhIcon name={group.icon} size={15} color={colors.forest} />
                <Text style={[styles.groupTitle, { color: colors.ink }]}>{group.title}</Text>
                <Text style={[styles.groupCount, { color: colors.inkSubtle }]}>
                  {group.items.length}
                </Text>
              </View>

              <View
                style={[
                  styles.groupCard,
                  { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
                ]}
              >
                {group.items.map((item, idx) => (
                  <Pressable
                    key={item.id}
                    onPress={() => handleTap(item)}
                    style={({ pressed }) => [
                      styles.itemRow,
                      {
                        backgroundColor: pressed
                          ? colors.surfaceSunken
                          : !item.read
                            ? colors.forestSoft
                            : 'transparent',
                        borderBottomColor: colors.border,
                        borderBottomWidth: idx < group.items.length - 1 ? 1 : 0,
                      },
                    ]}
                  >
                    <View style={styles.dotCol}>
                      {!item.read ? (
                        <View style={[styles.unreadDot, { backgroundColor: colors.vermilion }]} />
                      ) : (
                        <View style={[styles.readDot, { backgroundColor: colors.borderStrong }]} />
                      )}
                    </View>
                    <View style={styles.flexOne}>
                      <View style={styles.itemHead}>
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.itemTitle,
                            {
                              color: colors.ink,
                              fontWeight: item.read ? '700' : '800',
                            },
                          ]}
                        >
                          {item.title}
                        </Text>
                        <Text style={[styles.itemTime, { color: colors.inkSubtle }]}>
                          {item.createdAt}
                        </Text>
                      </View>
                      <Text style={[styles.itemBody, { color: colors.inkSecondary }]}>
                        {item.body}
                      </Text>
                    </View>
                    <FhIcon name="chevron-right" size={15} color={colors.inkSubtle} />
                  </Pressable>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flexOne: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 18,
    fontWeight: '800',
  },
  headerSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  scroll: {
    padding: 16,
    paddingBottom: 36,
    gap: 16,
  },
  groupBlock: {
    gap: 8,
  },
  groupHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  groupTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
  },
  groupCount: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  groupCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
  },
  dotCol: {
    width: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  readDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    opacity: 0.45,
  },
  itemHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    flex: 1,
  },
  itemTime: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
  },
  itemBody: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 2,
  },
});
