import { formatDateTime, formatPrice, isActiveOrder, pluralize, useAuthStore, useOrderStore, useT, type Order } from '@freshlyhub/core';
import { Button, Card, EmptyState, ErrorState, InlineNotice, ListSkeleton, Photo, Row, Screen, Tabs, Tap, Text, layout, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { OrderStatusBadge, useOrdersSync, useReorder } from '@/components/orders/OrderParts';

type TabKey = 'active' | 'past';

export default function OrdersScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const orders = useOrderStore((s) => s.orders);
  const sync = useOrdersSync();
  const active = orders.filter((o) => isActiveOrder(o.status));
  const past = orders.filter((o) => !isActiveOrder(o.status));
  const [chosenTab, setChosenTab] = useState<TabKey>();
  // Until the customer picks a tab, open on the one that has something happening.
  const tab: TabKey = chosenTab ?? (active.length > 0 || past.length === 0 ? 'active' : 'past');

  if (!user) {
    return (
      <Screen noBack title={t('orders.title')} inTabs>
        <EmptyState icon="Receipt" title="Sign in to see your orders" body="Your current and past orders are kept with your account." actionLabel={t('account.signIn')} onAction={() => router.push('/login')} />
      </Screen>
    );
  }
  if (sync.isLoading) {
    return (
      <Screen noBack title={t('orders.title')} inTabs>
        <ListSkeleton rows={4} />
      </Screen>
    );
  }
  if (sync.status === 'error' && orders.length === 0) {
    return (
      <Screen noBack title={t('orders.title')} inTabs>
        <ErrorState error={sync.error} onRetry={sync.refetch} />
      </Screen>
    );
  }
  if (orders.length === 0) {
    return (
      <Screen noBack title={t('orders.title')} inTabs onRefresh={sync.refetch} refreshing={sync.isRefreshing}>
        <EmptyState icon="Receipt" title={t('orders.empty.title')} body={t('orders.empty.body')} actionLabel={t('cart.empty.cta')} onAction={() => router.navigate('/(tabs)')} />
      </Screen>
    );
  }

  const shown = tab === 'active' ? active : past;
  return (
    <Screen noBack title={t('orders.title')} inTabs scroll={false}>
      <Tabs
        items={[
          { key: 'active', label: 'Active', count: active.length },
          { key: 'past', label: 'Past', count: past.length },
        ]}
        value={tab}
        onChange={setChosenTab}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: layout.gutter, paddingBottom: spacing.xl, gap: spacing.base, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={sync.isRefreshing} onRefresh={sync.refetch} tintColor={colors.primary} colors={[colors.primary]} />}
      >
        {sync.error ? <InlineNotice tone="warning" icon="WifiSlash" text={t('state.offline')} actionLabel={t('common.retry')} onAction={sync.refetch} /> : null}
        {shown.length === 0 ? (
          tab === 'active' ? (
            <EmptyState icon="Moped" title="No active orders" body="Orders that are being packed or are on the way show up here." actionLabel={t('cart.empty.cta')} onAction={() => router.navigate('/(tabs)')} />
          ) : (
            <EmptyState icon="ClockCounterClockwise" title="No past orders" body="Delivered and cancelled orders will be listed here." />
          )
        ) : (
          shown.map((order) => <OrderCard key={order.id} order={order} />)
        )}
      </ScrollView>
    </Screen>
  );
}

function OrderCard({ order }: { order: Order }) {
  const { colors } = useTheme();
  const router = useRouter();
  const t = useT();
  const reorder = useReorder();
  const live = isActiveOrder(order.status);
  const units = order.items.reduce((n, item) => n + item.qty, 0);
  const thumbs = order.items.slice(0, 5);
  const extra = order.items.length - thumbs.length;
  const canRate = order.status === 'delivered' && !order.rating;
  return (
    <Card padding={0}>
      <Tap
        feedback="opacity"
        hitSlop={0}
        onPress={() => router.push(`/order/${order.id}`)}
        label={`Order ${order.number}, ${pluralize(units, 'item')}, ${formatPrice(order.bill.total + order.bill.walletUsed)}, placed ${formatDateTime(order.placedAt)}. Open details`}
        style={{ padding: spacing.base, gap: spacing.md }}
      >
        <Row justify="space-between" gap="sm">
          <OrderStatusBadge order={order} />
          <Text variant="captionSm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
            {formatDateTime(order.placedAt)}
          </Text>
        </Row>
        <Row gap="sm">
          {thumbs.map((item) => (
            <Photo key={`${item.productId}-${item.variantId}`} imageKey={item.image} width={44} radius={10} />
          ))}
          {extra > 0 ? (
            <View style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: colors.surfaceStrong, alignItems: 'center', justifyContent: 'center' }}>
              <Text variant="caption" color="body">
                +{extra}
              </Text>
            </View>
          ) : null}
        </Row>
        <Row justify="space-between" align="flex-end" gap="md">
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="titleMd" style={{ fontVariant: ['tabular-nums'] }}>
              {order.number}
            </Text>
            <Text variant="bodySm" color="muted" numberOfLines={1}>
              {pluralize(units, 'item')}: {order.items.map((item) => item.name).join(', ')}
            </Text>
          </View>
          <Text variant="priceLg">{formatPrice(order.bill.total + order.bill.walletUsed)}</Text>
        </Row>
      </Tap>
      <Row gap="sm" style={{ paddingHorizontal: spacing.base, paddingBottom: spacing.base }}>
        {live ? (
          <Button title={t('orders.track')} icon="MapTrifold" size="sm" block onPress={() => router.push(`/order/${order.id}/track`)} style={{ flex: 1 }} />
        ) : (
          <>
            <Button title={t('orders.reorder')} icon="ArrowClockwise" size="sm" variant="secondary" block onPress={() => reorder(order)} style={{ flex: 1 }} />
            {canRate ? <Button title="Rate" icon="Star" size="sm" variant="secondary" block onPress={() => router.push(`/order/${order.id}/rate`)} style={{ flex: 1 }} /> : null}
          </>
        )}
      </Row>
    </Card>
  );
}
