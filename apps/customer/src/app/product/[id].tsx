import {
  API_ERROR_COPY, api, discountPercent, formatCompact, formatDate, formatPrice, getBrand, pluralize, useCartStore, useDeliveryContext, useQuery,
  useWishlistStore, type ApiError, type ProductDetail, type Review,
} from '@freshlyhub/core';
import {
  AddButton, Avatar, Badge, Button, Chip, DealTag, DietMark, EmptyState, ErrorState, FooterBar, Icon, IconButton, Photo, Price, ProgressBar, Rating, Row,
  Screen, SectionHeader, Sheet, Skeleton, Tap, Text, WishlistButton, layout, radius, shadow, spacing, useTheme, useToast, type IconButtonProps,
} from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, Share, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatClock } from '@/components/browse/filters';
import { StaleNotice, SubHeading } from '@/components/browse/layout';
import { ProductRail, useProductActions } from '@/components/ProductActions';

/** Widest the page gets on tablets; the photo and text column stay readable. */
const MAX_WIDTH = 720;

function usePhotoSize() {
  const { width, height } = useWindowDimensions();
  const photoWidth = Math.min(width, MAX_WIDTH);
  return { photoWidth, photoHeight: Math.min(photoWidth, Math.round(height * 0.6)) };
}

export default function ProductScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const detail = useQuery(() => api.product(id), [id]);

  if (detail.status === 'error') {
    return (
      <Screen title="Product" scroll={false}>
        {detail.error?.code === 'not_found' ? (
          <EmptyState
            icon="Package"
            title={API_ERROR_COPY.not_found.title}
            body={API_ERROR_COPY.not_found.body}
            actionLabel="Browse categories"
            onAction={() => router.replace('/(tabs)/categories')}
          />
        ) : (
          <ErrorState error={detail.error} onRetry={detail.refetch} />
        )}
      </Screen>
    );
  }
  if (!detail.data) return <DetailSkeleton />;
  return <Detail key={detail.data.product.id} data={detail.data} staleError={detail.error} onRetry={detail.refetch} />;
}

/** Round lifted surface for controls that sit over the photo. */
function Floating({ children }: { children: ReactNode }) {
  const { colors, isDark } = useTheme();
  return <View style={[{ borderRadius: 22, backgroundColor: isDark ? colors.surfaceStrong : colors.canvas }, shadow]}>{children}</View>;
}

function FloatingButton(props: IconButtonProps) {
  return (
    <Floating>
      <IconButton {...props} size={44} />
    </Floating>
  );
}

function TopBar({ children }: { children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <Row justify="space-between" pointerEvents="box-none" style={{ position: 'absolute', top: insets.top + spacing.sm, left: spacing.md, right: spacing.md }}>
      <FloatingButton icon="ArrowLeft" label="Go back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))} />
      <Row gap="sm">{children}</Row>
    </Row>
  );
}

function Detail({ data, staleError, onRetry }: { data: ProductDetail; staleError: ApiError | undefined; onRetry: () => void }) {
  const { product, reviews, related, moreFromStore, store } = data;
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const actions = useProductActions();
  const delivery = useDeliveryContext();
  const { photoWidth, photoHeight } = usePhotoSize();
  const [variantId, setVariantId] = useState(() => (product.variants.find((v) => v.inStock) ?? product.variants[0]).id);
  const [expanded, setExpanded] = useState(false);
  const [allReviews, setAllReviews] = useState(false);
  const compareIds = useWishlistStore((s) => s.compareIds);
  const toggleCompare = useWishlistStore((s) => s.toggleCompare);
  const cartCount = useCartStore((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const reviewsY = useRef(0);

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const off = discountPercent(variant);
  const brand = getBrand(product.brandId);
  const inCompare = compareIds.includes(product.id);
  const longDescription = product.description.length > 120;
  const tagBadges = [
    product.tags.includes('bestseller') ? 'Bestseller' : null,
    product.tags.includes('new') ? 'New' : null,
    product.tags.includes('organic') ? 'Organic' : null,
  ].filter((x): x is string => !!x);

  const share = async () => {
    try {
      await Share.share({ message: `${product.name}, ${variant.label}, ${formatPrice(variant.price)} on FreshlyHub` });
    } catch {
      toast('Sharing is not available on this device.', { tone: 'error' });
    }
  };
  const compare = () => {
    const openCompare = { label: 'Compare', onPress: () => router.push('/compare') };
    const problem = toggleCompare(product.id);
    if (problem) toast(problem, { tone: 'error', action: openCompare });
    else if (!inCompare) toast('Added to compare.', { action: openCompare });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView ref={scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <View style={{ width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}>
          <Photo imageKey={product.image} categoryId={product.categoryId} alt={product.name} width={photoWidth} height={photoHeight} radius={0} dimmed={!variant.inStock} />
          <StaleNotice error={staleError} onRetry={onRetry} />

          <View style={{ padding: layout.gutter, gap: spacing.lg }}>
            <View style={{ gap: spacing.sm }}>
              {off >= 5 || tagBadges.length > 0 || product.tags.includes('local') ? (
                <Row gap="sm" wrap>
                  <DealTag percent={off} />
                  {product.tags.includes('local') ? <Badge label="From Assam" tone="success" icon="Leaf" /> : null}
                  {tagBadges.map((label) => (
                    <Badge key={label} label={label} />
                  ))}
                </Row>
              ) : null}
              {brand ? (
                <Tap onPress={() => router.push(`/brand/${brand.id}`)} label={`${brand.name}. See everything from this brand`} style={{ alignSelf: 'flex-start', minHeight: 32, justifyContent: 'center' }}>
                  <Text variant="titleSm" color="primary">
                    {brand.name}
                  </Text>
                </Tap>
              ) : null}
              <Row gap="sm" align="flex-start">
                {product.diet === 'none' ? null : (
                  <View style={{ marginTop: 6 }}>
                    <DietMark diet={product.diet} size={16} />
                  </View>
                )}
                <Text variant="displayLg" accessibilityRole="header" style={{ flex: 1 }}>
                  {product.name}
                </Text>
              </Row>
              <Tap
                onPress={() => scroll.current?.scrollTo({ y: Math.max(0, photoHeight + reviewsY.current - 72), animated: true })}
                label={`Rated ${product.rating.toFixed(1)} out of 5 by ${product.ratingCount} people. Go to reviews`}
                style={{ alignSelf: 'flex-start', minHeight: 32, justifyContent: 'center' }}
              >
                <Row gap="sm">
                  <Rating value={product.rating} size={14} />
                  <Text variant="bodySm" color="muted" style={{ textDecorationLine: 'underline' }}>
                    {formatCompact(product.ratingCount)} ratings
                  </Text>
                </Row>
              </Tap>
            </View>

            <View style={{ gap: spacing.sm }}>
              <SubHeading>{product.variants.length > 1 ? 'Choose a pack size' : 'Pack size'}</SubHeading>
              <Row gap="sm" wrap align="stretch" accessibilityRole="radiogroup">
                {product.variants.map((v) => {
                  const selected = v.id === variant.id;
                  const percent = discountPercent(v);
                  return (
                    <Tap
                      key={v.id}
                      feedback="none"
                      haptics="select"
                      hitSlop={0}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      label={`${v.label}, ${formatPrice(v.price)}${percent >= 5 ? `, ${percent}% off` : ''}${v.inStock ? '' : ', out of stock'}`}
                      onPress={() => setVariantId(v.id)}
                      style={{
                        minWidth: 108, minHeight: 80, gap: 4, borderRadius: radius.md, justifyContent: 'center',
                        padding: selected ? spacing.md - 1 : spacing.md, borderWidth: selected ? 2 : 1, borderColor: selected ? colors.ink : colors.hairline,
                        backgroundColor: v.inStock ? colors.canvas : colors.surfaceSoft,
                      }}
                    >
                      <Text variant="titleSm" color={v.inStock ? 'ink' : 'muted'}>
                        {v.label}
                      </Text>
                      <Row gap="xs" align="baseline">
                        <Text variant="price" color={v.inStock ? 'ink' : 'muted'}>
                          {formatPrice(v.price)}
                        </Text>
                        {v.mrp > v.price ? (
                          <Text variant="captionSm" color="muted" strike style={{ fontVariant: ['tabular-nums'] }}>
                            {formatPrice(v.mrp)}
                          </Text>
                        ) : null}
                      </Row>
                      {v.inStock ? (
                        <DealTag percent={percent} />
                      ) : (
                        <Text variant="badge" color="muted">
                          Out of stock
                        </Text>
                      )}
                    </Tap>
                  );
                })}
              </Row>
            </View>

            <Row gap="md" style={{ backgroundColor: colors.surfaceSoft, borderRadius: radius.md, paddingVertical: spacing.md, paddingLeft: spacing.md, paddingRight: spacing.xs }}>
              <Icon name="Lightning" size={22} color={store.isOpen && delivery.serviceable ? colors.primary : colors.muted} weight="fill" />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="titleSm" style={{ fontVariant: ['tabular-nums'] }}>
                  {!store.isOpen ? `Closed now. Opens at ${formatClock(store.opensAt)}` : delivery.serviceable ? `Delivery in ${delivery.etaMin} min` : 'Set your location to see the delivery time'}
                </Text>
                <Text variant="captionSm" color="muted" numberOfLines={1}>
                  {delivery.areaName ? `To ${delivery.areaName}, Guwahati` : 'We deliver across Guwahati'}
                </Text>
              </View>
              <Tap onPress={() => router.push('/location')} label="Change delivery location" style={{ minHeight: layout.minTouch, justifyContent: 'center', paddingHorizontal: spacing.sm }}>
                <Text variant="titleSm" style={{ textDecorationLine: 'underline' }}>
                  Change
                </Text>
              </Tap>
            </Row>

            <Row gap="md" wrap>
              <Chip icon="Scales" label={inCompare ? 'Added to compare' : 'Add to compare'} selected={inCompare} onPress={compare} />
              {compareIds.length > 0 ? (
                <Tap onPress={() => router.push('/compare')} style={{ minHeight: 36, justifyContent: 'center' }}>
                  <Text variant="titleSm" style={{ textDecorationLine: 'underline' }}>
                    Compare {pluralize(compareIds.length, 'product')}
                  </Text>
                </Tap>
              ) : null}
            </Row>

            <View style={{ gap: spacing.sm }}>
              <SubHeading>About this product</SubHeading>
              <Text variant="bodyMd" color="body" numberOfLines={longDescription && !expanded ? 3 : undefined} style={{ maxWidth: 640 }}>
                {product.description}
              </Text>
              {longDescription ? (
                <Tap onPress={() => setExpanded(!expanded)} accessibilityState={{ expanded }} style={{ alignSelf: 'flex-start', minHeight: 32, justifyContent: 'center' }}>
                  <Text variant="titleSm" style={{ textDecorationLine: 'underline' }}>
                    {expanded ? 'Show less' : 'Read more'}
                  </Text>
                </Tap>
              ) : null}
            </View>

            {product.highlights.length > 0 ? (
              <View style={{ gap: spacing.sm }}>
                <SubHeading>Highlights</SubHeading>
                <View style={{ borderRadius: radius.md, borderWidth: 1, borderColor: colors.hairline, paddingHorizontal: spacing.base }}>
                  {product.highlights.map((row, i) => (
                    <Row key={row.label} gap="md" align="flex-start" style={{ paddingVertical: spacing.md, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.hairlineSoft }}>
                      <Text variant="bodySm" color="muted" style={{ width: 96 }}>
                        {row.label}
                      </Text>
                      <Text variant="bodySm" style={{ flex: 1 }}>
                        {row.value}
                      </Text>
                    </Row>
                  ))}
                </View>
              </View>
            ) : null}

            <View style={{ gap: spacing.xs }}>
              <SubHeading>Sold by</SubHeading>
              <Tap onPress={() => router.push(`/store/${store.id}`)} hitSlop={0} label={`${store.name}, ${store.area}. Open store page`} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
                <Photo imageKey={store.image} width={56} radius={radius.sm + 2} dimmed={!store.isOpen} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="titleMd" numberOfLines={1}>
                    {store.name}
                  </Text>
                  <Text variant="bodySm" color="muted" numberOfLines={1}>
                    {store.area}, {store.distanceKm} km away
                  </Text>
                </View>
                <Rating value={store.rating} size={13} />
                <Icon name="CaretRight" size={18} color={colors.mutedSoft} />
              </Tap>
            </View>

            <View style={{ gap: spacing.md }} onLayout={(e) => void (reviewsY.current = e.nativeEvent.layout.y)}>
              <SubHeading>Ratings and reviews</SubHeading>
              {reviews.length === 0 ? (
                <Text variant="bodySm" color="muted">
                  No one has reviewed this yet. You can rate it after your order is delivered.
                </Text>
              ) : (
                <>
                  <RatingSummary rating={product.rating} ratingCount={product.ratingCount} reviews={reviews} />
                  <View>
                    {reviews.slice(0, 2).map((review) => (
                      <ReviewItem key={review.id} review={review} />
                    ))}
                  </View>
                  {reviews.length > 2 ? <Button title={`See all ${reviews.length} reviews`} variant="secondary" size="sm" block onPress={() => setAllReviews(true)} /> : null}
                </>
              )}
            </View>
          </View>

          {related.length > 0 ? (
            <View style={{ paddingTop: spacing.sm }}>
              <SectionHeader title="You may also like" />
              <ProductRail products={related} />
            </View>
          ) : null}
          {moreFromStore.length > 0 ? (
            <View style={{ paddingTop: spacing.lg }}>
              <SectionHeader title="More from this store" actionLabel="See all" onAction={() => router.push(`/store/${store.id}`)} />
              <ProductRail products={moreFromStore} />
            </View>
          ) : null}
        </View>
      </ScrollView>

      <TopBar>
        <FloatingButton icon="ShareNetwork" label="Share this product" onPress={share} />
        <Floating>
          <WishlistButton productId={product.id} size={44} />
        </Floating>
        {cartCount > 0 ? <FloatingButton icon="ShoppingBag" label={`View cart, ${pluralize(cartCount, 'item')}`} badge={cartCount} onPress={() => router.push('/cart')} /> : null}
      </TopBar>

      <FooterBar>
        <Row gap="md" style={{ width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="captionSm" color="muted" numberOfLines={1}>
              {variant.label}
              {variant.inStock ? '' : ', out of stock'}
            </Text>
            <Price price={variant.price} mrp={variant.mrp} size="lg" />
          </View>
          <AddButton product={product} variant={variant} size="lg" onNotify={actions.notify} />
        </Row>
      </FooterBar>

      <Sheet visible={allReviews} onClose={() => setAllReviews(false)} title={`${reviews.length} reviews`}>
        {reviews.map((review) => (
          <ReviewItem key={review.id} review={review} />
        ))}
      </Sheet>
    </View>
  );
}

/** The overall score beside a breakdown of the written reviews by star. */
function RatingSummary({ rating, ratingCount, reviews }: { rating: number; ratingCount: number; reviews: Review[] }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: spacing.sm }}>
      <Row gap="lg">
        <View style={{ alignItems: 'center', gap: 2, minWidth: 88 }} accessible accessibilityLabel={`Rated ${rating.toFixed(1)} out of 5 from ${ratingCount} ratings`}>
          <Row gap="xs">
            <Text variant="displayXl" style={{ fontVariant: ['tabular-nums'] }}>
              {rating.toFixed(1)}
            </Text>
            <Icon name="Star" size={20} color={colors.star} weight="fill" />
          </Row>
          <Text variant="captionSm" color="muted">
            {formatCompact(ratingCount)} ratings
          </Text>
        </View>
        <View style={{ flex: 1, gap: 6, maxWidth: 360 }}>
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = reviews.filter((r) => Math.round(r.rating) === stars).length;
            return (
              <Row key={stars} gap="sm" accessible accessibilityLabel={`${stars} star: ${pluralize(count, 'review')}`}>
                <Text variant="captionSm" color="muted" style={{ width: 10, fontVariant: ['tabular-nums'] }}>
                  {stars}
                </Text>
                <View style={{ flex: 1 }}>
                  <ProgressBar value={count / reviews.length} color={colors.ink} />
                </View>
                <Text variant="captionSm" color="muted" align="right" style={{ width: 16, fontVariant: ['tabular-nums'] }}>
                  {count}
                </Text>
              </Row>
            );
          })}
        </View>
      </Row>
      <Text variant="captionSm" color="muted">
        Bars show the {pluralize(reviews.length, 'written review')}.
      </Text>
    </View>
  );
}

function ReviewItem({ review }: { review: Review }) {
  const { colors, isDark } = useTheme();
  return (
    <View style={{ gap: spacing.sm, paddingVertical: spacing.md, borderTopWidth: 1, borderTopColor: colors.hairlineSoft }}>
      <Row gap="md">
        <Avatar name={review.author} size={36} color={isDark ? colors.surfaceStrong : colors.ink} />
        <View style={{ flex: 1 }}>
          <Text variant="titleSm">{review.author}</Text>
          <Text variant="captionSm" color="muted">
            {formatDate(review.date)}
          </Text>
        </View>
        <Rating value={review.rating} size={13} />
      </Row>
      <Text variant="bodySm" color="body" style={{ maxWidth: 640 }}>
        {review.comment}
      </Text>
      {review.storeReply ? (
        <View style={{ backgroundColor: colors.surfaceSoft, borderRadius: radius.sm, padding: spacing.md, gap: 2 }}>
          <Text variant="captionSm" color="muted">
            Reply from the store
          </Text>
          <Text variant="bodySm" color="body">
            {review.storeReply}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function DetailSkeleton() {
  const { colors, isDark } = useTheme();
  const { photoWidth, photoHeight } = usePhotoSize();
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }} accessibilityLabel="Loading product">
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={{ width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }}>
        <Skeleton width={photoWidth} height={photoHeight} radius={0} />
        <View style={{ padding: layout.gutter, gap: spacing.md }}>
          <Skeleton width={90} height={14} />
          <Skeleton width="75%" height={26} />
          <Skeleton width={120} height={14} />
          <Row gap="sm" style={{ marginTop: spacing.sm }}>
            <Skeleton width={108} height={80} radius={radius.md} />
            <Skeleton width={108} height={80} radius={radius.md} />
          </Row>
          <Skeleton height={60} radius={radius.md} style={{ marginTop: spacing.sm }} />
          <Skeleton width="100%" height={14} />
          <Skeleton width="85%" height={14} />
        </View>
      </View>
      <TopBar />
    </View>
  );
}
