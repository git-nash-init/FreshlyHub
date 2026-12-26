import {
  ORDER_STATUS_LABEL, TRENDING_SEARCHES, api, formatPrice, getProduct, useActiveOrder, useAuthStore, useBuyAgainIds, useCountdown,
  useDeliveryContext, useNotificationStore, useQuery, useT, type Banner, type Category, type Order, type Store,
} from '@freshlyhub/core';
import {
  Avatar, Badge, ErrorState, Icon, IconButton, InlineNotice, LogoMark, Photo, Rating, Row, SectionHeader, Skeleton, Tap, Text, layout,
  radius, spacing, useTheme,
} from '@freshlyhub/ui-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductRail } from '@/components/ProductActions';

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const t = useT();
  const feed = useQuery(() => api.home(), []);
  const activeOrder = useActiveOrder();
  const buyAgainIds = useBuyAgainIds();
  const buyAgain = buyAgainIds.flatMap((id) => getProduct(id) ?? []);
  const data = feed.data;

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, paddingTop: insets.top }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        stickyHeaderIndices={[1]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        refreshControl={<RefreshControl refreshing={feed.isRefreshing} onRefresh={feed.refetch} tintColor={colors.primary} colors={[colors.primary]} />}
      >
        <DeliveryHeader />
        <SearchBar />

        {feed.status === 'error' ? (
          <View style={{ paddingTop: spacing.xxl }}>
            <ErrorState error={feed.error} onRetry={feed.refetch} fill={false} />
          </View>
        ) : (
          <View style={{ gap: spacing.xl, paddingTop: spacing.sm }}>
            {feed.error && data ? (
              <View style={{ paddingHorizontal: layout.gutter }}>
                <InlineNotice tone="warning" icon="WifiSlash" text={t('state.offline')} actionLabel={t('common.retry')} onAction={feed.refetch} />
              </View>
            ) : null}

            {activeOrder ? <ActiveOrderStrip order={activeOrder} /> : null}

            <BannerCarousel banners={data?.banners} />

            <View>
              <SectionHeader title={t('home.categories')} />
              <CategoryGrid categories={data?.categories} />
            </View>

            {buyAgain.length > 0 ? (
              <View>
                <SectionHeader title={t('home.buyAgain')} subtitle="From your recent orders" />
                <ProductRail products={buyAgain} />
              </View>
            ) : null}

            {!data || data.flashDeals.products.length > 0 ? (
              <View>
                <SectionHeader title={t('home.flashDeals')} trailing={<Countdown endsAt={data?.flashDeals.endsAt} />} actionLabel={t('common.seeAll')} onAction={() => router.push('/deals')} />
                <ProductRail products={data?.flashDeals.products} />
              </View>
            ) : null}

            <OfferStrip />

            <View>
              <SectionHeader title={t('home.bestsellers')} actionLabel={t('common.seeAll')} onAction={() => router.push({ pathname: '/products', params: { tag: 'bestseller', title: t('home.bestsellers') } })} />
              <ProductRail products={data?.bestsellers} />
            </View>

            <LocalFeature />
            <View style={{ marginTop: -spacing.md }}>
              <ProductRail products={data?.localPicks} />
            </View>

            <View>
              <SectionHeader title={t('home.newArrivals')} actionLabel={t('common.seeAll')} onAction={() => router.push({ pathname: '/products', params: { tag: 'new', title: t('home.newArrivals') } })} />
              <ProductRail products={data?.newArrivals} />
            </View>

            <View>
              <SectionHeader title={t('home.stores')} actionLabel={t('common.seeAll')} onAction={() => router.push('/stores')} />
              <StoreRail stores={data?.stores} />
            </View>

            <View style={{ alignItems: 'center', gap: spacing.xs, paddingTop: spacing.base, opacity: 0.7 }}>
              <LogoMark size={36} color={colors.mutedSoft} dotColor={colors.mutedSoft} />
              <Text variant="captionSm" color="muted">
                Packed fresh in Guwahati
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

/** The header leads with the promise people open the app for: how soon it arrives, and where. */
function DeliveryHeader() {
  const { colors } = useTheme();
  const router = useRouter();
  const t = useT();
  const { etaMin, areaName, address, serviceable, store } = useDeliveryContext();
  const user = useAuthStore((s) => s.user);
  const unread = useNotificationStore((s) => s.items.filter((n) => !n.read).length);
  const place = address ? (address.label === 'other' ? address.area : address.label === 'home' ? 'Home' : 'Work') : areaName;
  const closed = !store.isOpen;
  return (
    <Row gap="sm" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: spacing.xs }}>
      <Tap onPress={() => router.push('/location')} label={`Delivering to ${place ?? 'no location set'}. Change delivery location`} style={{ flex: 1 }}>
        <Row gap="xs">
          <Icon name="Lightning" size={22} color={closed || !serviceable ? colors.muted : colors.primary} weight="fill" />
          <Text variant="displayLg" style={{ fontVariant: ['tabular-nums'] }}>
            {!serviceable ? 'Set your location' : closed ? `Opens ${store.opensAt}` : t('home.deliveryIn', { minutes: etaMin })}
          </Text>
        </Row>
        <Row gap="xxs" style={{ marginTop: 1 }}>
          <Text variant="bodySm" color="body" numberOfLines={1} style={{ flexShrink: 1 }}>
            {place ? `${place}${address ? `, ${address.line1}` : ', Guwahati'}` : 'Choose where to deliver'}
          </Text>
          <Icon name="CaretDown" size={14} color={colors.body} weight="bold" />
        </Row>
      </Tap>
      <IconButton icon="Bell" label={`Notifications${unread ? `, ${unread} unread` : ''}`} badge={unread} onPress={() => router.push('/notifications')} variant="soft" />
      {user ? (
        <Tap onPress={() => router.push('/(tabs)/account')} label="Your account">
          <Avatar name={user.name || 'You'} color={user.avatarColor} size={40} />
        </Tap>
      ) : (
        <IconButton icon="UserCircle" label="Sign in" variant="soft" onPress={() => router.push('/login')} />
      )}
    </Row>
  );
}

/** Looks like a field, behaves like a button: it opens the search screen. The hint cycles through things people look for. */
function SearchBar() {
  const { colors } = useTheme();
  const router = useRouter();
  const t = useT();
  const [i, setI] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setI((n) => (n + 1) % TRENDING_SEARCHES.length), 2600);
    return () => clearInterval(timer);
  }, []);
  return (
    <View style={{ backgroundColor: colors.canvas, paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: spacing.md }}>
      <Tap
        feedback="scale"
        onPress={() => router.push('/search')}
        accessibilityRole="search"
        label="Search for groceries"
        style={{ height: 52, borderRadius: radius.full, backgroundColor: colors.surfaceSoft, borderWidth: 1, borderColor: colors.hairlineSoft, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.base, gap: spacing.md }}
      >
        <Icon name="MagnifyingGlass" size={20} color={colors.ink} weight="bold" />
        <Text variant="bodyMd" color="muted" numberOfLines={1} style={{ flex: 1 }}>
          {t('home.searchPlaceholder', { term: `"${TRENDING_SEARCHES[i]}"` })}
        </Text>
      </Tap>
    </View>
  );
}

function ActiveOrderStrip({ order }: { order: Order }) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <Tap
      feedback="scale"
      onPress={() => router.push(`/order/${order.id}/track`)}
      label={`Order ${order.number}, ${ORDER_STATUS_LABEL[order.status]}. Track order`}
      style={{ marginHorizontal: layout.gutter, borderRadius: radius.md, backgroundColor: colors.ink, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
    >
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={order.status === 'out_for_delivery' ? 'Moped' : 'Package'} size={22} color={colors.canvas} weight="fill" />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="titleSm" color="canvas">
          {ORDER_STATUS_LABEL[order.status]}
        </Text>
        <Text variant="captionSm" color="canvas" style={{ opacity: 0.75 }}>
          {order.items.length} {order.items.length === 1 ? 'item' : 'items'}, {formatPrice(order.bill.total)}
        </Text>
      </View>
      <Text variant="titleSm" color="canvas">
        Track
      </Text>
      <Icon name="CaretRight" size={16} color={colors.canvas} weight="bold" />
    </Tap>
  );
}

function BannerCarousel({ banners }: { banners: Banner[] | undefined }) {
  const { colors } = useTheme();
  const router = useRouter();
  const { width: screen } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const width = Math.min(screen - layout.gutter * 2, 560);
  const height = Math.round(width * 0.5);
  if (!banners) {
    return (
      <View style={{ paddingHorizontal: layout.gutter }}>
        <Skeleton height={height} radius={radius.lg} />
      </View>
    );
  }
  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={width + spacing.md}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: spacing.md }}
        onScroll={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / (width + spacing.md));
          if (i !== index) setIndex(i);
        }}
        scrollEventThrottle={64}
      >
        {banners.map((banner) => (
          <Tap key={banner.id} feedback="scale" onPress={() => router.push(banner.href as never)} label={`${banner.title}. ${banner.subtitle}. ${banner.cta}`}>
            <View style={{ width, height, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceStrong }}>
              <Photo imageKey={banner.image} width={width} height={height} radius={0} />
              <LinearGradient colors={['rgba(0,0,0,0.12)', 'rgba(0,0,0,0.58)', 'rgba(0,0,0,0.82)']} locations={[0, 0.42, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
              <View style={{ position: 'absolute', left: spacing.base, right: spacing.base, bottom: spacing.base, gap: 2 }}>
                <Text variant="displayMd" style={{ color: '#FFFFFF' }}>
                  {banner.title}
                </Text>
                <Text variant="bodySm" style={{ color: 'rgba(255,255,255,0.88)' }} numberOfLines={2}>
                  {banner.subtitle}
                </Text>
                <View style={{ alignSelf: 'flex-start', marginTop: spacing.sm, backgroundColor: '#FFFFFF', borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: 7 }}>
                  <Text variant="buttonSm" style={{ color: '#1F2421' }}>
                    {banner.cta}
                  </Text>
                </View>
              </View>
            </View>
          </Tap>
        ))}
      </ScrollView>
      <Row gap="xs" justify="center" style={{ marginTop: spacing.md }} accessibilityLabel={`Banner ${index + 1} of ${banners.length}`}>
        {banners.map((b, i) => (
          <View key={b.id} style={{ height: 4, width: i === index ? 20 : 6, borderRadius: 2, backgroundColor: i === index ? colors.ink : colors.hairline }} />
        ))}
      </Row>
    </View>
  );
}

function CategoryGrid({ categories }: { categories: Category[] | undefined }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const columns = width >= 700 ? 6 : 4;
  const gap = spacing.md;
  const tile = (Math.min(width, 900) - layout.gutter * 2 - gap * (columns - 1)) / columns;
  if (!categories) {
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap, paddingHorizontal: layout.gutter }}>
        {Array.from({ length: columns * 2 }, (_, i) => (
          <Skeleton key={i} width={tile} height={tile + 28} radius={radius.md} />
        ))}
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: gap, rowGap: spacing.base, paddingHorizontal: layout.gutter }}>
      {categories.map((c) => (
        <Tap key={c.id} feedback="scale" onPress={() => router.push(`/category/${c.id}`)} label={c.name} style={{ width: tile, alignItems: 'center', gap: 6 }}>
          <Photo imageKey={c.image} categoryId={c.id} width={tile} />
          <Text variant="caption" align="center" numberOfLines={2} style={{ fontSize: 12, lineHeight: 15 }}>
            {c.name}
          </Text>
        </Tap>
      ))}
    </View>
  );
}

function Countdown({ endsAt }: { endsAt: string | undefined }) {
  const { label } = useCountdown(endsAt);
  if (!endsAt) return null;
  return <Badge label={label} tone="deal" icon="Timer" />;
}

/** The first-order coupon, shown as a ticket. Turmeric is used here because this is a deal. */
function OfferStrip() {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <Tap
      feedback="scale"
      onPress={() => router.push('/offers')}
      label="Offers and coupons. Rs 100 off your first order with code NAMASKAR"
      style={{ marginHorizontal: layout.gutter, borderRadius: radius.md, backgroundColor: colors.primaryTint, flexDirection: 'row', alignItems: 'center', padding: spacing.base, gap: spacing.md }}
    >
      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFC83D', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="SealPercent" size={24} color="#3D2C00" weight="fill" />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="titleMd">{formatPrice(100)} off your first order</Text>
        <Text variant="bodySm" color="body">
          Use code NAMASKAR at checkout
        </Text>
      </View>
      <Icon name="CaretRight" size={18} color={colors.ink} weight="bold" />
    </Tap>
  );
}

/** Editorial header for the Assam shelf: the one place the home page tells a story instead of listing. */
function LocalFeature() {
  const router = useRouter();
  const t = useT();
  const { width: screen } = useWindowDimensions();
  const width = Math.min(screen, 900) - layout.gutter * 2;
  return (
    <Tap feedback="scale" onPress={() => router.push('/category/assam-specials')} label={`${t('home.local')}. Joha rice, kaji nemu, til pitha and more`} style={{ marginHorizontal: layout.gutter }}>
      <View style={{ height: 168, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, overflow: 'hidden' }}>
        <Photo imageKey="banner-assam" categoryId="assam-specials" width={width} height={168} radius={0} />
        <LinearGradient colors={['rgba(0,0,0,0.05)', 'rgba(0,0,0,0.7)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
        <View style={{ position: 'absolute', left: spacing.base, right: spacing.base, bottom: spacing.base + spacing.md }}>
          <Text variant="displayLg" style={{ color: '#FFFFFF' }}>
            {t('home.local')}
          </Text>
          <Text variant="bodySm" style={{ color: 'rgba(255,255,255,0.88)' }}>
            Joha rice, kaji nemu, til pitha and tea from gardens upriver
          </Text>
        </View>
      </View>
    </Tap>
  );
}

function StoreRail({ stores }: { stores: Store[] | undefined }) {
  const { colors } = useTheme();
  const router = useRouter();
  if (!stores) {
    return (
      <Row gap="md" style={{ paddingHorizontal: layout.gutter }}>
        <Skeleton width={240} height={190} radius={radius.md} />
        <Skeleton width={240} height={190} radius={radius.md} />
      </Row>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: spacing.md }}>
      {stores.map((store) => (
        <Tap key={store.id} feedback="scale" onPress={() => router.push(`/store/${store.id}`)} label={`${store.name}, ${store.speciality}${store.isOpen ? '' : ', closed now'}`} style={{ width: 240 }}>
          <View>
            <Photo imageKey={store.image} width={240} height={140} dimmed={!store.isOpen} />
            {store.isOpen ? null : (
              <View style={{ position: 'absolute', top: 8, left: 8 }}>
                <Badge label={`Opens ${store.opensAt}`} tone="dark" />
              </View>
            )}
          </View>
          <Row justify="space-between" style={{ marginTop: spacing.sm }}>
            <Text variant="titleMd" numberOfLines={1} style={{ flex: 1 }}>
              {store.name}
            </Text>
            <Rating value={store.rating} size={13} />
          </Row>
          <Row gap="xs">
            <Icon name="Lightning" size={13} color={colors.primary} weight="fill" />
            <Text variant="bodySm" color="muted" numberOfLines={1} style={{ flex: 1 }}>
              {store.etaMin} min, {store.speciality}
            </Text>
          </Row>
        </Tap>
      ))}
    </ScrollView>
  );
}
