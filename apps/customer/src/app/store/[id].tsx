import { api, formatCompact, getCategory, pluralize, useChatStore, useQuery, type Store } from '@freshlyhub/core';
import {
  Badge, Button, Chip, EmptyState, ErrorState, Icon, IconButton, Photo, Row, Screen, Skeleton, Text, layout, radius, spacing, useTheme, type IconName,
} from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { formatClock } from '@/components/browse/filters';
import { GridHeader, StaleNotice, SubHeading, useListBottomInset } from '@/components/browse/layout';
import { CartBar } from '@/components/CartBar';
import { ProductGrid } from '@/components/ProductActions';

/** One store: who they are, when they are open, and their shelves filtered by category. */
export default function StoreScreen() {
  const router = useRouter();
  const bottomInset = useListBottomInset();
  const { id } = useLocalSearchParams<{ id: string }>();
  const result = useQuery(() => api.store(id), [id]);
  const openChat = useChatStore((s) => s.open);
  const [categoryId, setCategoryId] = useState<string>();

  if (result.status === 'error') {
    return (
      <Screen title="Store" scroll={false}>
        {result.error?.code === 'not_found' ? (
          <EmptyState icon="Storefront" title="We could not find this store" body="It may have stopped delivering on FreshlyHub. Other stores near you are open." actionLabel="See all stores" onAction={() => router.replace('/stores')} />
        ) : (
          <ErrorState error={result.error} onRetry={result.refetch} />
        )}
      </Screen>
    );
  }

  const store = result.data?.store;
  const products = result.data?.products;
  const categories = [...new Set(products?.map((p) => p.categoryId))].flatMap((cid) => getCategory(cid) ?? []);
  const active = categories.find((c) => c.id === categoryId);
  const shown = active ? products?.filter((p) => p.categoryId === active.id) : products;

  const chat = (s: Store) => {
    const threadId = openChat({ id: `chat-${s.id}`, with: 'store', title: s.name, subtitle: s.area });
    router.push(`/chat/${threadId}`);
  };

  const header = (
    <GridHeader loaded={!!shown}>
      {store ? (
        <View>
          <StaleNotice error={result.error} onRetry={result.refetch} />
          <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, gap: spacing.base, width: '100%', maxWidth: 720, alignSelf: 'center' }}>
            <View>
              <Photo imageKey={store.image} alt={`${store.name} storefront`} width="100%" height={168} radius={radius.lg} dimmed={!store.isOpen} />
              <View style={{ position: 'absolute', top: spacing.md, left: spacing.md }}>
                <Badge label={store.isOpen ? 'Open now' : `Closed. Opens at ${formatClock(store.opensAt)}`} tone={store.isOpen ? 'success' : 'dark'} />
              </View>
            </View>

            <View style={{ gap: spacing.xs }}>
              <Text variant="displayLg" accessibilityRole="header">
                {store.name}
              </Text>
              <Text variant="bodySm" color="muted" style={{ maxWidth: 520 }}>
                {store.kind === 'hub' ? 'FreshlyHub store' : 'Partner store'}. {store.speciality}.
              </Text>
            </View>

            <Facts store={store} />

            <View style={{ gap: spacing.md }}>
              <InfoLine icon="MapPin" text={store.address} />
              <InfoLine icon="Clock" text={`Open ${formatClock(store.opensAt)} to ${formatClock(store.closesAt)}`} />
            </View>

            <Button title="Chat with store" variant="secondary" icon="ChatCircleDots" onPress={() => chat(store)} />
          </View>

          <View style={{ paddingTop: spacing.lg, gap: spacing.md }}>
            <View style={{ paddingHorizontal: layout.gutter }}>
              <SubHeading>Shop this store</SubHeading>
            </View>
            {categories.length > 1 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: spacing.sm }}>
                <Chip label="All" selected={!active} onPress={() => setCategoryId(undefined)} />
                {categories.map((c) => (
                  <Chip key={c.id} label={c.name} selected={c.id === active?.id} onPress={() => setCategoryId(c.id)} />
                ))}
              </ScrollView>
            ) : null}
            <Text variant="caption" color="muted" style={{ paddingHorizontal: layout.gutter, paddingBottom: spacing.md }} accessibilityLiveRegion="polite">
              {pluralize(shown?.length ?? 0, 'product')}
              {active ? ` in ${active.name}` : ''}
            </Text>
          </View>
        </View>
      ) : (
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: spacing.lg, gap: spacing.md }} accessibilityLabel="Loading store">
          <Skeleton height={168} radius={radius.lg} />
          <Skeleton width="60%" height={24} />
          <Skeleton width="85%" height={14} />
          <Skeleton height={68} radius={radius.md} />
          <Skeleton width="90%" height={14} />
          <Skeleton width="55%" height={14} />
        </View>
      )}
    </GridHeader>
  );

  return (
    <Screen title={store?.name ?? 'Store'} scroll={false} right={<IconButton icon="MagnifyingGlass" label="Search" onPress={() => router.push('/search')} size={44} />}>
      <ProductGrid
        products={shown}
        header={header}
        onRefresh={result.refetch}
        refreshing={result.isRefreshing}
        bottomInset={bottomInset}
        empty={
          <EmptyState
            icon="Basket"
            title="Nothing on the shelves right now"
            body="This store has not listed any products today. Other stores near you are open."
            actionLabel="See all stores"
            onAction={() => router.replace('/stores')}
            fill={false}
          />
        }
      />
      <CartBar />
    </Screen>
  );
}

/** Rating, delivery time and distance side by side. */
function Facts({ store }: { store: Store }) {
  const { colors } = useTheme();
  const facts: { icon: IconName; value: string; label: string }[] = [
    { icon: 'Star', value: store.rating.toFixed(1), label: `${formatCompact(store.ratingCount)} ratings` },
    { icon: 'Lightning', value: store.isOpen ? `${store.etaMin} min` : formatClock(store.opensAt), label: store.isOpen ? 'Delivery time' : 'Opens at' },
    { icon: 'MapPin', value: `${store.distanceKm} km`, label: 'From you' },
  ];
  return (
    <Row style={{ borderRadius: radius.md, borderWidth: 1, borderColor: colors.hairline, paddingVertical: spacing.md }}>
      {facts.map((fact, i) => (
        <View key={fact.label} accessible accessibilityLabel={`${fact.label}: ${fact.value}`} style={{ flex: 1, alignItems: 'center', gap: 2, borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: colors.hairlineSoft }}>
          <Row gap="xs">
            <Icon name={fact.icon} size={15} color={colors.ink} weight="fill" />
            <Text variant="titleMd" style={{ fontVariant: ['tabular-nums'] }}>
              {fact.value}
            </Text>
          </Row>
          <Text variant="captionSm" color="muted">
            {fact.label}
          </Text>
        </View>
      ))}
    </Row>
  );
}

function InfoLine({ icon, text }: { icon: IconName; text: string }) {
  const { colors } = useTheme();
  return (
    <Row gap="md" align="flex-start">
      <Icon name={icon} size={20} color={colors.muted} />
      <Text variant="bodySm" color="body" style={{ flex: 1, maxWidth: 520 }}>
        {text}
      </Text>
    </Row>
  );
}
