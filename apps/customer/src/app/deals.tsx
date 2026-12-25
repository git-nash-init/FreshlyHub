import { api, formatPrice, pluralize, useCountdown, useQuery, type Product } from '@freshlyhub/core';
import { EmptyState, ErrorState, Icon, IconButton, Screen, SectionHeader, Skeleton, Text, layout, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { displayVariant } from '@/components/browse/filters';
import { GridHeader, StaleNotice, useListBottomInset } from '@/components/browse/layout';
import { CartBar } from '@/components/CartBar';
import { ProductGrid, ProductRail } from '@/components/ProductActions';

const UNDER = 99;
const saving = (product: Product) => {
  const v = displayVariant(product);
  return v.mrp - v.price;
};

/** Deals ending soon: one countdown, then every discounted product with the biggest discount first. */
export default function DealsScreen() {
  const router = useRouter();
  const bottomInset = useListBottomInset();
  const deals = useQuery(async () => {
    const [home, products] = await Promise.all([api.home(), api.products({ tag: 'deal', sort: 'discount' })]);
    return { endsAt: home.flashDeals.endsAt, products };
  }, []);
  const countdown = useCountdown(deals.data?.endsAt);
  const { refetch } = deals;
  const loaded = !!deals.data;

  // When the timer runs out, load the next round of deals and its new end time.
  // The short wait makes sure the request lands after the hour has turned.
  useEffect(() => {
    if (!countdown.done || !loaded) return;
    const timer = setTimeout(refetch, 1500);
    return () => clearTimeout(timer);
  }, [countdown.done, loaded, refetch]);

  const products = deals.data?.products;
  const under = products?.filter((p) => displayVariant(p).price <= UNDER);
  const biggest = products ? [...products].sort((a, b) => saving(b) - saving(a)).slice(0, 8) : undefined;
  const hasDeals = !products || products.length > 0;

  const header = (
    <GridHeader loaded={loaded}>
      {loaded ? <StaleNotice error={deals.error} onRetry={deals.refetch} /> : null}
      {hasDeals ? (
        <View style={{ gap: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md }}>
          <CountdownBanner label={loaded ? countdown.label : undefined} hours={countdown.hours} minutes={countdown.minutes} done={countdown.done && loaded} />
          {!under || under.length > 0 ? (
            <View>
              <SectionHeader title={`Under ${formatPrice(UNDER)}`} />
              <ProductRail products={under} />
            </View>
          ) : null}
          <View>
            <SectionHeader title="Biggest savings" subtitle="Most rupees off the marked price" />
            <ProductRail products={biggest} />
          </View>
          <SectionHeader title="All deals" subtitle={products ? `${pluralize(products.length, 'product')}, biggest discount first` : undefined} />
        </View>
      ) : null}
    </GridHeader>
  );

  return (
    <Screen title="Deals ending soon" scroll={false} right={<IconButton icon="MagnifyingGlass" label="Search" onPress={() => router.push('/search')} size={44} />}>
      {deals.status === 'error' ? (
        <ErrorState error={deals.error} onRetry={deals.refetch} />
      ) : (
        <ProductGrid
          products={products}
          header={header}
          onRefresh={deals.refetch}
          refreshing={deals.isRefreshing}
          bottomInset={bottomInset}
          empty={
            <EmptyState
              icon="SealPercent"
              title="No deals right now"
              body="New deals start through the day. Coupons on the offers page still work."
              actionLabel="See offers and coupons"
              onAction={() => router.push('/offers')}
              fill={false}
            />
          }
        />
      )}
      <CartBar />
    </Screen>
  );
}

/** Turmeric is the deal colour, so the timer is the one place on this page that uses it. */
function CountdownBanner({ label, hours, minutes, done }: { label: string | undefined; hours: number; minutes: number; done: boolean }) {
  const { colors } = useTheme();
  if (!label) {
    return (
      <View style={{ paddingHorizontal: layout.gutter }}>
        <Skeleton height={76} radius={radius.lg} />
      </View>
    );
  }
  return (
    <View
      accessible
      accessibilityLabel={done ? 'These deals have ended. The next round is loading.' : `Deals end in ${hours > 0 ? `${pluralize(hours, 'hour')} and ` : ''}${pluralize(minutes, 'minute')}`}
      style={{ marginHorizontal: layout.gutter, borderRadius: radius.lg, backgroundColor: colors.deal, paddingVertical: spacing.md, paddingHorizontal: spacing.base, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
    >
      <Icon name="Timer" size={28} color={colors.dealInk} weight="fill" />
      <View style={{ flex: 1 }}>
        <Text variant="titleMd" style={{ color: colors.dealInk }}>
          {done ? 'These deals have ended' : 'Prices end in'}
        </Text>
        <Text variant="captionSm" style={{ color: colors.dealInk }}>
          {done ? 'The next round is loading' : 'Then they go back to the usual price'}
        </Text>
      </View>
      {done ? null : (
        <Text variant="displayXl" style={{ color: colors.dealInk, fontVariant: ['tabular-nums'] }}>
          {label}
        </Text>
      )}
    </View>
  );
}
