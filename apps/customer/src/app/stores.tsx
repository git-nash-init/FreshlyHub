import { api, useQuery, type Store } from '@freshlyhub/core';
import { Badge, EmptyState, ErrorState, Icon, IconButton, Photo, Rating, Row, Screen, Skeleton, Tap, Text, layout, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View, useWindowDimensions } from 'react-native';
import { formatClock } from '@/components/browse/filters';
import { StaleNotice, useListBottomInset } from '@/components/browse/layout';
import { CartBar } from '@/components/CartBar';

const CELL_PAD = spacing.sm;

/** Stores that deliver here: open ones first by delivery time, closed ones dimmed at the end. */
export default function StoresScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const columns = width >= 1000 ? 3 : width >= 640 ? 2 : 1;
  const bottomInset = useListBottomInset();
  const stores = useQuery(() => api.stores(), []);
  const sorted = stores.data ? [...stores.data].sort((a, b) => Number(b.isOpen) - Number(a.isOpen) || a.etaMin - b.etaMin) : undefined;
  const openCount = sorted?.filter((s) => s.isOpen).length ?? 0;
  const cell = { width: `${100 / columns}%` as const, paddingHorizontal: CELL_PAD, paddingBottom: spacing.lg };

  return (
    <View style={{ flex: 1 }}>
      <Screen title="Stores near you" onRefresh={stores.refetch} refreshing={stores.isRefreshing} contentStyle={{ paddingBottom: spacing.xl + bottomInset }} right={<IconButton icon="MagnifyingGlass" label="Search" onPress={() => router.push('/search')} size={44} />}>
        {stores.status === 'error' ? (
          <ErrorState error={stores.error} onRetry={stores.refetch} />
        ) : sorted && sorted.length === 0 ? (
          <EmptyState
            icon="Storefront"
            title="No stores deliver here yet"
            body="Try another delivery location. We are adding stores across Guwahati."
            actionLabel="Change location"
            onAction={() => router.push('/location')}
          />
        ) : (
          <>
            {sorted ? <StaleNotice error={stores.error} onRetry={stores.refetch} /> : null}
            <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: spacing.md }}>
              {sorted ? (
                <Text variant="caption" color="muted">
                  {openCount === sorted.length ? `All ${sorted.length} stores are open now` : `${openCount} of ${sorted.length} stores are open now`}
                </Text>
              ) : (
                <Skeleton width={150} height={14} />
              )}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: layout.gutter - CELL_PAD }}>
              {sorted
                ? sorted.map((store) => (
                    <View key={store.id} style={cell}>
                      <StoreCard store={store} onPress={() => router.push(`/store/${store.id}`)} />
                    </View>
                  ))
                : Array.from({ length: columns * 3 }, (_, i) => (
                    <View key={i} style={[cell, { gap: spacing.sm }]}>
                      <Skeleton height={undefined} radius={radius.md} style={{ aspectRatio: 16 / 9 }} />
                      <Skeleton width="65%" height={16} />
                      <Skeleton width="90%" height={12} />
                      <Skeleton width="50%" height={12} />
                    </View>
                  ))}
            </View>
          </>
        )}
      </Screen>
      <CartBar />
    </View>
  );
}

function StoreCard({ store, onPress }: { store: Store; onPress: () => void }) {
  const { colors } = useTheme();
  const open = store.isOpen;
  return (
    <Tap
      feedback="scale"
      onPress={onPress}
      label={`${store.name}, ${store.speciality}. ${open ? `Delivers in ${store.etaMin} minutes` : `Closed now, opens at ${formatClock(store.opensAt)}`}. Rated ${store.rating.toFixed(1)}. ${store.distanceKm} kilometres away`}
      style={{ gap: spacing.sm }}
    >
      <View>
        <Photo imageKey={store.image} width="100%" aspectRatio={16 / 9} dimmed={!open} />
        {open ? null : (
          <View style={{ position: 'absolute', top: 8, left: 8 }}>
            <Badge label={`Closed. Opens at ${formatClock(store.opensAt)}`} tone="dark" />
          </View>
        )}
      </View>
      <View style={{ gap: spacing.xs, opacity: open ? 1 : 0.6 }}>
        <Row gap="sm" justify="space-between">
          <Text variant="titleMd" numberOfLines={1} style={{ flex: 1 }}>
            {store.name}
          </Text>
          <Rating value={store.rating} count={store.ratingCount} size={13} />
        </Row>
        <Text variant="bodySm" color="muted" numberOfLines={1}>
          {store.speciality}
        </Text>
        <Row gap="base" wrap>
          {open ? (
            <Row gap="xxs">
              <Icon name="Lightning" size={14} color={colors.primary} weight="fill" />
              <Text variant="caption" style={{ fontVariant: ['tabular-nums'] }}>
                {store.etaMin} min
              </Text>
            </Row>
          ) : null}
          <Row gap="xxs">
            <Icon name="MapPin" size={14} color={colors.muted} />
            <Text variant="caption" color="body" style={{ fontVariant: ['tabular-nums'] }}>
              {store.distanceKm} km
            </Text>
          </Row>
          <Row gap="xxs">
            <Icon name="Clock" size={14} color={colors.muted} />
            <Text variant="caption" color="body">
              {open ? `Open till ${formatClock(store.closesAt)}` : `Opens at ${formatClock(store.opensAt)}`}
            </Text>
          </Row>
        </Row>
      </View>
    </Tap>
  );
}
