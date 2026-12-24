import React, { useMemo } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COUPONS, HUB_STORES } from '@freshlyhub/shared';
import {
  EmptyStateView,
  FhButton,
  FhIcon,
  ProductCard,
  UiStateOverlayBanner,
} from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = Math.floor((SCREEN_WIDTH - 28 - 10) / 2);

export default function StoreDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, store, activeHub, colors, radii, formatPrice } = useFreshly();
  const { triggerSuccess } = useSafeHaptics();

  const hub = useMemo(
    () => HUB_STORES.find((h) => h.id === id) ?? HUB_STORES[0],
    [id]
  );

  const hubProducts = useMemo(
    () => state.products.filter((p) => p.hubId === hub.id),
    [state.products, hub.id]
  );

  const hubCoupons = useMemo(() => COUPONS.slice(0, 3), []);
  const isSelected = hub.id === activeHub.id;

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.canvas }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
          ]}
        >
          <FhIcon name="chevron-left" size={20} color={colors.ink} />
        </Pressable>
        <Text numberOfLines={1} style={[styles.headerTitle, { color: colors.ink }]}>
          {hub.name}
        </Text>
        <Pressable
          onPress={() => router.push('/inbox')}
          style={[
            styles.backBtn,
            { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
          ]}
          accessibilityLabel="Chat with hub"
        >
          <FhIcon name="chat" size={17} color={colors.forest} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {state.uiStateOverride !== 'default' && <UiStateOverlayBanner />}

        {/* Storefront Banner */}
        <View
          style={[
            styles.heroCard,
            { backgroundColor: hub.fallbackColor, borderRadius: radii.lg },
          ]}
        >
          <View style={styles.heroTop}>
            <View style={styles.heroBadge}>
              <FhIcon name="store-hub" size={24} color="#FDFCF9" />
            </View>
            <View style={styles.etaPill}>
              <FhIcon name="clock-eta" size={12} color="#0B4631" />
              <Text style={styles.etaPillText}>{hub.etaMins} MIN</Text>
            </View>
          </View>
          <Text style={styles.heroName}>{hub.name}</Text>
          <Text style={styles.heroAddr}>{hub.addressLine}</Text>
          <View style={styles.heroMetaRow}>
            <View style={styles.heroStat}>
              <FhIcon name="star" size={12} color="#F7C948" fill="#F7C948" />
              <Text style={styles.heroStatText}>
                {hub.rating.toFixed(1)} ({hub.reviewCount})
              </Text>
            </View>
            <Text style={styles.heroStatText}>{hub.openHours}</Text>
            <Text style={styles.heroStatText}>Min {formatPrice(hub.minOrder)}</Text>
          </View>
          <View style={{ marginTop: 6 }}>
            <FhButton
              label={isSelected ? 'Selected as Your Active Hub' : 'Shop From This Hub'}
              variant={isSelected ? 'secondary' : 'accent'}
              size="sm"
              onPress={() => {
                triggerSuccess();
                store.setActiveHub(hub.id);
              }}
            />
          </View>
        </View>

        {/* Coupons Rail */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>Hub Offers & Coupons</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {hubCoupons.map((c) => {
              const applied = state.appliedCouponCode === c.code;
              return (
                <Pressable
                  key={c.code}
                  onPress={() => {
                    triggerSuccess();
                    store.applyCoupon(c.code);
                  }}
                  style={[
                    styles.couponCard,
                    {
                      backgroundColor: applied ? colors.forestSoft : colors.surface,
                      borderColor: applied ? colors.forest : colors.borderStrong,
                      borderRadius: radii.md,
                    },
                  ]}
                >
                  <Text style={[styles.couponCode, { color: colors.forest }]}>{c.code}</Text>
                  <Text numberOfLines={1} style={[styles.couponTitle, { color: colors.ink }]}>
                    {c.title}
                  </Text>
                  <Text style={[styles.couponMin, { color: colors.inkMuted }]}>
                    Min {formatPrice(c.minOrder)} | {applied ? 'Applied' : 'Tap to apply'}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Hub Catalog */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>
            Catalog at {hub.area} ({hubProducts.length})
          </Text>
          {hubProducts.length === 0 ? (
            <EmptyStateView
              icon="bag"
              title="Catalog updating for this hub"
              message="Check back shortly or browse our Guwahati Club Master Hub inventory."
              actionLabel="Browse Master Hub"
              onAction={() => router.replace('/(tabs)')}
            />
          ) : (
            <View style={styles.grid}>
              {hubProducts.map((item) => (
                <ProductCard key={item.id} product={item} width={CARD_WIDTH} />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontFamily: nativeFonts.displayBold,
    fontSize: 16,
    fontWeight: '800',
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 40,
    gap: 16,
  },
  heroCard: {
    padding: 16,
    gap: 7,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(253, 252, 249, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  etaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F7F6F0',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  etaPillText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '800',
    color: '#0B4631',
  },
  heroName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 20,
    fontWeight: '800',
    color: '#FDFCF9',
    marginTop: 2,
  },
  heroAddr: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    color: 'rgba(253, 252, 249, 0.88)',
  },
  heroMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    marginTop: 2,
  },
  heroStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroStatText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
    color: '#FDFCF9',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 16,
    fontWeight: '800',
  },
  couponCard: {
    width: 196,
    borderWidth: 1,
    padding: 12,
    gap: 3,
  },
  couponCode: {
    fontFamily: nativeFonts.mono,
    fontSize: 13.5,
    fontWeight: '800',
  },
  couponTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  couponMin: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
