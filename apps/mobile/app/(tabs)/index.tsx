import React, { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { IconName } from '@freshlyhub/icons';
import { CATEGORIES, HUB_STORES, isSafeUrl } from '@freshlyhub/shared';
import type { Product } from '@freshlyhub/shared';
import {
  CategoryRailSkeleton,
  FhIcon,
  ProductCard,
  ProductGridSkeleton,
  UiStateOverlayBanner,
} from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_GAP = 10;
const H_PAD = 14;
const TWO_COL_WIDTH = Math.floor((SCREEN_WIDTH - H_PAD * 2 - CARD_GAP) / 2);

const FLASH_INITIAL_SECONDS = 2 * 3600 + 41 * 60 + 18;

function formatCountdown(totalSeconds: number): { hh: string; mm: string; ss: string } {
  const safe = Math.max(0, totalSeconds);
  const hh = String(Math.floor(safe / 3600)).padStart(2, '0');
  const mm = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return { hh, mm, ss };
}

export default function HomeScreen() {
  const router = useRouter();
  const {
    state,
    store,
    colors,
    radii,
    activeHub,
    activeAddress,
    unreadNotifications,
    formatPrice,
    t,
  } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [flashSecs, setFlashSecs] = useState(FLASH_INITIAL_SECONDS);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setFlashSecs((prev) => (prev > 0 ? prev - 1 : FLASH_INITIAL_SECONDS));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const flashDeals = useMemo(
    () => state.products.filter((p) => p.isFlashDeal).slice(0, 8),
    [state.products]
  );

  const buyAgainProducts = useMemo(() => {
    const orderedIds = new Set<string>();
    for (const order of state.orders) {
      for (const item of order.items) orderedIds.add(item.productId);
    }
    const matched = state.products.filter((p) => orderedIds.has(p.id));
    return (matched.length > 0 ? matched : state.products.filter((p) => p.isBestSelling)).slice(0, 6);
  }, [state.orders, state.products]);

  const dealOfDay: Product | undefined = useMemo(
    () => state.products.find((p) => p.isDealOfDay) ?? state.products[0],
    [state.products]
  );

  const clearanceItems = useMemo(
    () => state.products.filter((p) => p.isClearance).slice(0, 6),
    [state.products]
  );

  const mostDemanded = useMemo(
    () => state.products.filter((p) => p.isMostDemanded).slice(0, 6),
    [state.products]
  );

  const bestSelling = useMemo(
    () => state.products.filter((p) => p.isBestSelling).slice(0, 6),
    [state.products]
  );

  const newArrivals = useMemo(
    () => state.products.filter((p) => p.isNewArrival).slice(0, 6),
    [state.products]
  );

  const justForYou = useMemo(() => state.products.slice(0, 12), [state.products]);

  const countdown = formatCountdown(flashSecs);
  const isLoading = state.uiStateOverride === 'loading';

  const renderHorizontalRail = (title: string, subtitle: string, items: Product[], onSeeAll?: () => void) => {
    if (items.length === 0) return null;
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleWrap}>
            <Text style={[styles.sectionTitle, { color: colors.ink }]}>{title}</Text>
            <Text style={[styles.sectionSub, { color: colors.inkMuted }]}>{subtitle}</Text>
          </View>
          {onSeeAll && (
            <Pressable
              onPress={() => {
                triggerLight();
                onSeeAll();
              }}
              hitSlop={8}
              style={styles.seeAllBtn}
            >
              <Text style={[styles.seeAllText, { color: colors.forest }]}>{t.home.viewAll}</Text>
              <FhIcon name="chevron-right" size={14} color={colors.forest} />
            </Pressable>
          )}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.railContent}
        >
          {items.map((item) => (
            <ProductCard key={item.id} product={item} width={156} compact />
          ))}
        </ScrollView>
      </View>
    );
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.canvas }]}>
      {/* Sticky ETA Hub Header */}
      <View
        style={[
          styles.stickyHeader,
          { backgroundColor: colors.canvas, borderBottomColor: colors.border },
        ]}
      >
        <Pressable
          onPress={() => {
            triggerLight();
            router.push('/(onboarding)/location');
          }}
          accessibilityRole="button"
          accessibilityLabel="Change delivery location and hub"
          style={styles.locationBtn}
        >
          <View
            style={[
              styles.etaBadge,
              { backgroundColor: colors.forest, borderRadius: radii.sm },
            ]}
          >
            <FhIcon name="clock-eta" size={12} color={colors.inkOnDark} />
            <Text style={[styles.etaBadgeText, { color: colors.inkOnDark }]}>
              {activeHub.etaMins} MIN
            </Text>
          </View>
          <View style={styles.locationMeta}>
            <View style={styles.locationTop}>
              <Text numberOfLines={1} style={[styles.locationTitle, { color: colors.ink }]}>
                {activeAddress ? `${activeAddress.label.toUpperCase()} : ${activeHub.area}` : activeHub.area}
              </Text>
              <FhIcon name="chevron-down" size={14} color={colors.inkSecondary} />
            </View>
            <Text numberOfLines={1} style={[styles.locationSub, { color: colors.inkMuted }]}>
              {activeHub.name} ({state.activePincode})
            </Text>
          </View>
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => {
              triggerLight();
              router.push('/notifications');
            }}
            accessibilityLabel="Open notifications"
            style={[
              styles.iconBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.md,
              },
            ]}
          >
            <FhIcon name="bell" size={18} color={colors.ink} />
            {unreadNotifications > 0 && (
              <View style={[styles.notifDot, { backgroundColor: colors.vermilion }]}>
                <Text style={styles.notifDotText}>{unreadNotifications > 9 ? '9+' : unreadNotifications}</Text>
              </View>
            )}
          </Pressable>
          <Pressable
            onPress={() => {
              triggerLight();
              router.push('/stores');
            }}
            accessibilityLabel="View local hubs"
            style={[
              styles.iconBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.md,
              },
            ]}
          >
            <FhIcon name="store-hub" size={18} color={colors.forest} />
          </Pressable>
        </View>
      </View>

      {/* Scrollable Feed */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Search Shortcut Bar */}
        <View style={styles.padH}>
          <Pressable
            onPress={() => {
              triggerLight();
              router.push('/(tabs)/search');
            }}
            accessibilityRole="search"
            accessibilityLabel="Search groceries, river fish, dairy"
            style={[
              styles.searchBar,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderStrong,
                borderRadius: radii.md,
              },
            ]}
          >
            <FhIcon name="search" size={18} color={colors.forest} />
            <Text numberOfLines={1} style={[styles.searchPlaceholder, { color: colors.inkMuted }]}>
              {t.home.searchPlaceholder}
            </Text>
            <View style={[styles.searchTag, { backgroundColor: colors.surfaceSunken, borderRadius: radii.xs }]}>
              <Text style={[styles.searchTagText, { color: colors.inkSecondary }]}>
                {state.products.length} items
              </Text>
            </View>
          </Pressable>
        </View>

        {/* UI State Override Banner (excluding loading which replaces body grids cleanly) */}
        {state.uiStateOverride !== 'default' && state.uiStateOverride !== 'loading' && (
          <UiStateOverlayBanner />
        )}

        {/* Quick 9-Department Rail */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.ink }]}>Shop by Department</Text>
            <Pressable
              onPress={() => {
                triggerLight();
                router.push('/(tabs)/categories');
              }}
              hitSlop={8}
              style={styles.seeAllBtn}
            >
              <Text style={[styles.seeAllText, { color: colors.forest }]}>All 9</Text>
              <FhIcon name="chevron-right" size={14} color={colors.forest} />
            </Pressable>
          </View>
          {isLoading ? (
            <View style={styles.padH}>
              <CategoryRailSkeleton />
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.deptRail}
            >
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat.id}
                  onPress={() => {
                    triggerLight();
                    router.push({ pathname: '/(tabs)/categories', params: { categoryId: cat.id } });
                  }}
                  style={styles.deptItem}
                >
                  <View
                    style={[
                      styles.deptTile,
                      {
                        backgroundColor: cat.fallbackColor,
                        borderColor: colors.border,
                        borderRadius: radii.md,
                      },
                    ]}
                  >
                    <FhIcon name={cat.iconName as IconName} size={22} color="#141A16" />
                  </View>
                  <Text numberOfLines={2} style={[styles.deptLabel, { color: colors.inkSecondary }]}>
                    {cat.shortName}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Vermilion Flash Deal Banner + Live Countdown */}
        <View style={styles.padH}>
          <View
            style={[
              styles.flashBanner,
              { backgroundColor: colors.vermilion, borderRadius: radii.lg },
            ]}
          >
            <View style={styles.flashTopRow}>
              <View style={styles.flashTitleRow}>
                <View style={styles.flashIconWrap}>
                  <FhIcon name="flash" size={16} color={colors.vermilion} fill={colors.vermilion} />
                </View>
                <View>
                  <Text style={[styles.flashEyebrow, { color: 'rgba(253, 252, 249, 0.88)' }]}>
                    MORNING CATCH DROP
                  </Text>
                  <Text style={[styles.flashTitle, { color: colors.inkOnAccent }]}>
                    {t.home.flashDeals}
                  </Text>
                </View>
              </View>
              <View style={styles.timerGroup}>
                {[countdown.hh, countdown.mm, countdown.ss].map((seg, idx) => (
                  <View key={idx} style={styles.timerBox}>
                    <Text style={[styles.timerDigits, { color: colors.vermilion }]}>{seg}</Text>
                  </View>
                ))}
              </View>
            </View>
            <Text style={[styles.flashSub, { color: 'rgba(253, 252, 249, 0.92)' }]}>
              Ice-packed river fish, farm greens, and Assam dairy at up to 35% off until stock lasts.
            </Text>
            <View style={styles.flashFooter}>
              <Pressable
                onPress={() => {
                  triggerLight();
                  router.push({ pathname: '/(tabs)/search', params: { deals: '1' } });
                }}
                style={[styles.flashCta, { borderRadius: radii.sm }]}
              >
                <Text style={[styles.flashCtaText, { color: colors.ink }]}>Shop Flash Drop</Text>
                <FhIcon name="arrow-right" size={14} color={colors.ink} />
              </Pressable>
              <Text style={styles.flashCode}>CODE: FRESH50</Text>
            </View>
          </View>
        </View>

        {/* Flash Deal Horizontal Strip */}
        {isLoading ? (
          <View style={[styles.padH, { marginTop: 16 }]}>
            <ProductGridSkeleton count={4} />
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[styles.railContent, { marginTop: 12 }]}
          >
            {flashDeals.map((item) => (
              <ProductCard key={item.id} product={item} width={154} compact />
            ))}
          </ScrollView>
        )}

        {/* Buy Again Rail */}
        {!isLoading &&
          renderHorizontalRail(
            'Buy Again',
            'One tap to refill your kitchen regulars',
            buyAgainProducts,
            () => router.push('/(tabs)/orders')
          )}

        {/* Deal of the Day Spotlight Card */}
        {!isLoading && dealOfDay && (
          <View style={[styles.section, styles.padH]}>
            <View style={styles.sectionHeaderNoPad}>
              <Text style={[styles.sectionTitle, { color: colors.ink }]}>{t.home.dealOfDay}</Text>
              <View style={[styles.dotdTag, { backgroundColor: colors.forestSoft, borderRadius: radii.xs }]}>
                <Text style={[styles.dotdTagText, { color: colors.forest }]}>HARVEST PICK</Text>
              </View>
            </View>
            <Pressable
              onPress={() => {
                triggerLight();
                router.push(`/product/${dealOfDay.id}`);
              }}
              style={[
                styles.dotdCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderStrong,
                  borderRadius: radii.lg,
                },
              ]}
            >
              <View
                style={[
                  styles.dotdMedia,
                  { backgroundColor: dealOfDay.fallbackColor, borderRadius: radii.md },
                ]}
              >
                {!state.liteMode && !heroImgFailed && isSafeUrl(dealOfDay.imageUrl) ? (
                  <Image
                    source={{ uri: dealOfDay.imageUrl }}
                    style={styles.dotdImg}
                    resizeMode="cover"
                    onError={() => setHeroImgFailed(true)}
                  />
                ) : (
                  <View style={styles.dotdFallback}>
                    <FhIcon name="leaf" size={28} color="#141A16" />
                    <Text style={styles.dotdFallbackText}>{dealOfDay.fallbackLabel}</Text>
                  </View>
                )}
                {dealOfDay.discountPct > 0 && (
                  <View style={[styles.dotdDiscount, { backgroundColor: colors.vermilion, borderRadius: radii.xs }]}>
                    <Text style={styles.dotdDiscountText}>{dealOfDay.discountPct}% OFF</Text>
                  </View>
                )}
              </View>
              <View style={styles.dotdBody}>
                <Text style={[styles.dotdOrigin, { color: colors.leaf }]}>{dealOfDay.freshnessTag}</Text>
                <Text numberOfLines={2} style={[styles.dotdName, { color: colors.ink }]}>
                  {dealOfDay.name}
                </Text>
                <Text numberOfLines={2} style={[styles.dotdDesc, { color: colors.inkMuted }]}>
                  {dealOfDay.subtitle}
                </Text>
                <View style={styles.dotdBottom}>
                  <View>
                    <Text style={[styles.dotdPrice, { color: colors.ink }]}>
                      {formatPrice(dealOfDay.price)}
                    </Text>
                    {dealOfDay.mrp > dealOfDay.price && (
                      <Text style={[styles.dotdMrp, { color: colors.inkSubtle }]}>
                        {formatPrice(dealOfDay.mrp)}
                      </Text>
                    )}
                  </View>
                  <Pressable
                    onPress={() => {
                      const ok = store.addToCart(dealOfDay.id, dealOfDay.variants[0]?.id, 1);
                      if (ok) triggerSuccess();
                    }}
                    style={[
                      styles.dotdAddBtn,
                      { backgroundColor: colors.forest, borderRadius: radii.sm },
                    ]}
                  >
                    <FhIcon name="plus" size={14} color={colors.inkOnDark} strokeWidth={2.4} />
                    <Text style={[styles.dotdAddText, { color: colors.inkOnDark }]}>ADD</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          </View>
        )}

        {/* Local Hubs / Stores Carousel */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleWrap}>
              <Text style={[styles.sectionTitle, { color: colors.ink }]}>Verified Local Hubs</Text>
              <Text style={[styles.sectionSub, { color: colors.inkMuted }]}>
                Shop directly from Guwahati counters and farms
              </Text>
            </View>
            <Pressable
              onPress={() => {
                triggerLight();
                router.push('/stores');
              }}
              hitSlop={8}
              style={styles.seeAllBtn}
            >
              <Text style={[styles.seeAllText, { color: colors.forest }]}>All Hubs</Text>
              <FhIcon name="chevron-right" size={14} color={colors.forest} />
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.railContent}
          >
            {HUB_STORES.map((hub) => {
              const isSelected = hub.id === activeHub.id;
              return (
                <Pressable
                  key={hub.id}
                  onPress={() => {
                    triggerLight();
                    router.push(`/stores/${hub.id}`);
                  }}
                  style={[
                    styles.hubCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: isSelected ? colors.forest : colors.border,
                      borderRadius: radii.lg,
                    },
                  ]}
                >
                  <View style={styles.hubCardTop}>
                    <View
                      style={[
                        styles.hubIconBox,
                        { backgroundColor: hub.fallbackColor, borderRadius: radii.sm },
                      ]}
                    >
                      <FhIcon name="store-hub" size={18} color="#FDFCF9" />
                    </View>
                    <View style={[styles.hubEtaPill, { backgroundColor: colors.forestSoft, borderRadius: radii.xs }]}>
                      <Text style={[styles.hubEtaText, { color: colors.forest }]}>{hub.etaMins} min</Text>
                    </View>
                  </View>
                  <Text numberOfLines={1} style={[styles.hubName, { color: colors.ink }]}>
                    {hub.name}
                  </Text>
                  <Text numberOfLines={1} style={[styles.hubArea, { color: colors.inkMuted }]}>
                    {hub.area} ({hub.distanceKm.toFixed(1)} km)
                  </Text>
                  <View style={styles.hubMetaRow}>
                    <FhIcon name="star" size={11} color={colors.gold} fill={colors.gold} />
                    <Text style={[styles.hubRating, { color: colors.inkSecondary }]}>
                      {hub.rating.toFixed(1)}
                    </Text>
                    <Text style={[styles.hubDot, { color: colors.inkSubtle }]}>•</Text>
                    <Text style={[styles.hubStatus, { color: hub.isOpen ? colors.leaf : colors.danger }]}>
                      {hub.isOpen ? 'Open' : 'Closed'}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Quick Links Row (Brands / Wishlist / Compare) */}
        <View style={[styles.padH, styles.quickStrip]}>
          {[
            { icon: 'tag-coupon' as IconName, label: 'Brands A to Z', route: '/brands' },
            { icon: 'heart' as IconName, label: `Wishlist (${state.wishlistIds.length})`, route: '/wishlist' },
            { icon: 'compare' as IconName, label: `Compare (${state.compareIds.length})`, route: '/compare' },
          ].map((tile) => (
            <Pressable
              key={tile.route}
              onPress={() => {
                triggerLight();
                router.push(tile.route as any);
              }}
              style={[
                styles.quickTile,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radii.md,
                },
              ]}
            >
              <FhIcon name={tile.icon} size={16} color={colors.forest} />
              <Text numberOfLines={1} style={[styles.quickTileText, { color: colors.ink }]}>
                {tile.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Clearance Sale, Most Demanded, Best Selling, New Arrivals */}
        {!isLoading && (
          <>
            {renderHorizontalRail(
              'Clearance Sale',
              'Same-day batches priced to clear fast',
              clearanceItems,
              () => router.push({ pathname: '/(tabs)/search', params: { deals: '1' } })
            )}
            {renderHorizontalRail(
              'Most Demanded',
              'Fastest-moving baskets across Guwahati today',
              mostDemanded
            )}
            {renderHorizontalRail(
              t.home.bestSellers,
              'Trusted daily picks rated by local kitchens',
              bestSelling
            )}
            {renderHorizontalRail(
              t.home.freshArrivals,
              'Small-batch Assam arrivals added this week',
              newArrivals
            )}
          </>
        )}

        {/* 2-Column Just For You Grid */}
        <View style={[styles.section, styles.padH]}>
          <View style={styles.sectionHeaderNoPad}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.ink }]}>Just For You</Text>
              <Text style={[styles.sectionSub, { color: colors.inkMuted }]}>
                Curated from {activeHub.name}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                triggerLight();
                router.push('/(tabs)/search');
              }}
              hitSlop={8}
              style={styles.seeAllBtn}
            >
              <Text style={[styles.seeAllText, { color: colors.forest }]}>Explore</Text>
              <FhIcon name="chevron-right" size={14} color={colors.forest} />
            </Pressable>
          </View>
          {isLoading ? (
            <ProductGridSkeleton count={6} />
          ) : (
            <View style={styles.twoColGrid}>
              {justForYou.map((item) => (
                <ProductCard key={item.id} product={item} width={TWO_COL_WIDTH} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  stickyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: H_PAD,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flex: 1,
  },
  etaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  etaBadgeText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  locationMeta: {
    flex: 1,
  },
  locationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  locationSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDotText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9,
    fontWeight: '800',
    color: '#FDFCF9',
  },
  scrollContent: {
    paddingTop: 12,
    paddingBottom: 160,
  },
  padH: {
    paddingHorizontal: H_PAD,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
  },
  searchPlaceholder: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    flex: 1,
  },
  searchTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  searchTagText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  section: {
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: H_PAD,
    marginBottom: 10,
    gap: 8,
  },
  sectionHeaderNoPad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8,
  },
  sectionTitleWrap: {
    flex: 1,
  },
  sectionTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  sectionSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    marginTop: 2,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  deptRail: {
    paddingHorizontal: H_PAD,
    gap: 10,
  },
  deptItem: {
    width: 68,
    alignItems: 'center',
    gap: 6,
  },
  deptTile: {
    width: 60,
    height: 60,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deptLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14,
  },
  flashBanner: {
    marginTop: 18,
    padding: 16,
    gap: 10,
  },
  flashTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  flashTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  flashIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FDFCF9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashEyebrow: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  flashTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 18,
    fontWeight: '800',
  },
  timerGroup: {
    flexDirection: 'row',
    gap: 4,
  },
  timerBox: {
    backgroundColor: '#FDFCF9',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 5,
    minWidth: 28,
    alignItems: 'center',
  },
  timerDigits: {
    fontFamily: nativeFonts.mono,
    fontSize: 12,
    fontWeight: '800',
  },
  flashSub: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    lineHeight: 18,
  },
  flashFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  flashCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FDFCF9',
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  flashCtaText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '800',
  },
  flashCode: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '800',
    color: '#FDFCF9',
    letterSpacing: 0.6,
  },
  railContent: {
    paddingHorizontal: H_PAD,
    gap: 10,
  },
  dotdTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dotdTagText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  dotdCard: {
    flexDirection: 'row',
    borderWidth: 1,
    padding: 10,
    gap: 12,
  },
  dotdMedia: {
    width: 118,
    height: 126,
    overflow: 'hidden',
    position: 'relative',
  },
  dotdImg: {
    width: '100%',
    height: '100%',
  },
  dotdFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    gap: 4,
  },
  dotdFallbackText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 11,
    fontWeight: '700',
    color: '#141A16',
    textAlign: 'center',
  },
  dotdDiscount: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  dotdDiscountText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '800',
    color: '#FDFCF9',
  },
  dotdBody: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  dotdOrigin: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  dotdName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 19,
  },
  dotdDesc: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  dotdBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  dotdPrice: {
    fontFamily: nativeFonts.mono,
    fontSize: 17,
    fontWeight: '800',
  },
  dotdMrp: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  dotdAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  dotdAddText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12,
    fontWeight: '800',
  },
  hubCard: {
    width: 194,
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
  hubCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hubIconBox: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubEtaPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  hubEtaText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '800',
  },
  hubName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '800',
    marginTop: 2,
  },
  hubArea: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  hubMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  hubRating: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  hubDot: {
    fontSize: 12,
  },
  hubStatus: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
    fontWeight: '700',
  },
  quickStrip: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 18,
  },
  quickTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  quickTileText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 11.5,
    fontWeight: '700',
  },
  twoColGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
