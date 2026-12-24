import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MAX_COMPARE_ITEMS, isSafeUrl } from '@freshlyhub/shared';
import type { Product } from '@freshlyhub/shared';
import {
  EmptyStateView,
  FhButton,
  FhIcon,
  UiStateOverlayBanner,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

const COL_WIDTH = 166;
const LABEL_WIDTH = 98;

export default function CompareScreen() {
  const router = useRouter();
  const { state, store, colors, radii, formatPrice } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const compareProducts = useMemo(() => {
    const map = new Map(state.products.map((p) => [p.id, p]));
    return state.compareIds
      .map((id) => map.get(id))
      .filter((p): p is Product => Boolean(p));
  }, [state.products, state.compareIds]);

  const rows: Array<{ key: string; label: string; render: (p: Product) => string }> = [
    { key: 'price', label: 'Price', render: (p) => formatPrice(p.variants[0]?.price ?? p.price) },
    { key: 'weight', label: 'Unit Weight', render: (p) => p.variants[0]?.unitWeight ?? p.unitLabel },
    { key: 'origin', label: 'Origin', render: (p) => p.origin },
    { key: 'fresh', label: 'Freshness', render: (p) => p.freshnessTag },
    { key: 'rating', label: 'Rating', render: (p) => `${p.rating.toFixed(1)} (${p.reviewCount})` },
    { key: 'stock', label: 'Stock', render: (p) => {
      const stock = p.variants[0]?.stock ?? p.stock;
      return stock > 0 ? `${stock} in stock` : 'Out of stock';
    }},
    { key: 'moq', label: 'MOQ', render: (p) => `${p.moq} unit${p.moq > 1 ? 's' : ''}` },
  ];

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
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Compare Products</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            {compareProducts.length} of {MAX_COMPARE_ITEMS} items selected
          </Text>
        </View>
        <FhButton
          label="Add Item"
          size="sm"
          variant="secondary"
          icon="plus"
          onPress={() => router.push('/(tabs)/search')}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <UiStateOverlayBanner />

        {compareProducts.length === 0 ? (
          <EmptyStateView
            icon="compare"
            title="Nothing to compare yet"
            message={`Add up to ${MAX_COMPARE_ITEMS} items from search or product pages to compare price, origin, weight, freshness, and stock side by side.`}
            actionLabel="Explore Catalog"
            onAction={() => router.push('/(tabs)/search')}
          />
        ) : (
          <>
            <View
              style={[
                styles.tipBanner,
                { backgroundColor: colors.forestSoft, borderColor: colors.forestBorder, borderRadius: radii.md },
              ]}
            >
              <FhIcon name="info" size={14} color={colors.forest} />
              <Text style={[styles.tipText, { color: colors.forest }]}>
                Scroll horizontally to inspect all {compareProducts.length} selected items side by side.
              </Text>
            </View>

            <View
              style={[
                styles.tableCard,
                { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
              ]}
            >
              <ScrollView horizontal showsHorizontalScrollIndicator>
                <View>
                  {/* Product Header Row */}
                  <View style={[styles.tableRow, { borderBottomColor: colors.border }]}>
                    <View
                      style={[
                        styles.labelCell,
                        { backgroundColor: colors.surfaceRaised, borderRightColor: colors.border },
                      ]}
                    >
                      <Text style={[styles.cornerText, { color: colors.inkMuted }]}>ITEM</Text>
                    </View>
                    {compareProducts.map((p) => {
                      const showPhoto =
                        !state.liteMode && !failedImages[p.id] && isSafeUrl(p.imageUrl);
                      return (
                        <View
                          key={p.id}
                          style={[styles.productCol, { borderRightColor: colors.border }]}
                        >
                          <Pressable
                            onPress={() => router.push(`/product/${p.id}`)}
                            style={[styles.prodThumb, { backgroundColor: p.fallbackColor, borderRadius: radii.sm }]}
                          >
                            {showPhoto ? (
                              <Image
                                source={{ uri: p.imageUrl }}
                                style={styles.thumbImg}
                                resizeMode="cover"
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [p.id]: true }))
                                }
                              />
                            ) : (
                              <View style={styles.fallbackBox}>
                                <FhIcon name="leaf" size={20} color="#141A16" />
                                <Text numberOfLines={2} style={styles.fallbackText}>
                                  {p.fallbackLabel}
                                </Text>
                              </View>
                            )}
                          </Pressable>
                          <Text numberOfLines={2} style={[styles.prodName, { color: colors.ink }]}>
                            {p.name}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  {/* Spec Rows */}
                  {rows.map((row, rowIdx) => (
                    <View
                      key={row.key}
                      style={[
                        styles.tableRow,
                        {
                          borderBottomColor: colors.border,
                          backgroundColor: rowIdx % 2 === 1 ? colors.surfaceRaised : colors.surface,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.labelCell,
                          { backgroundColor: colors.surfaceRaised, borderRightColor: colors.border },
                        ]}
                      >
                        <Text style={[styles.rowLabel, { color: colors.inkSecondary }]}>
                          {row.label}
                        </Text>
                      </View>
                      {compareProducts.map((p) => (
                        <View
                          key={`${row.key}-${p.id}`}
                          style={[styles.valueCell, { borderRightColor: colors.border }]}
                        >
                          <Text
                            numberOfLines={2}
                            style={[
                              styles.valueText,
                              {
                                color: row.key === 'price' ? colors.forest : colors.ink,
                                fontFamily:
                                  row.key === 'price' || row.key === 'rating' || row.key === 'moq'
                                    ? nativeFonts.mono
                                    : nativeFonts.body,
                                fontWeight: row.key === 'price' ? '800' : '600',
                              },
                            ]}
                          >
                            {row.render(p)}
                          </Text>
                        </View>
                      ))}
                    </View>
                  ))}

                  {/* Action Row */}
                  <View style={styles.actionRow}>
                    <View
                      style={[
                        styles.labelCell,
                        { backgroundColor: colors.surfaceRaised, borderRightColor: colors.border },
                      ]}
                    >
                      <Text style={[styles.rowLabel, { color: colors.inkSecondary }]}>Actions</Text>
                    </View>
                    {compareProducts.map((p) => {
                      const variant = p.variants[0];
                      const out = (variant?.stock ?? p.stock) <= 0;
                      return (
                        <View
                          key={`act-${p.id}`}
                          style={[styles.actionCell, { borderRightColor: colors.border }]}
                        >
                          <FhButton
                            label={out ? 'Out of Stock' : 'Add to Cart'}
                            variant="primary"
                            size="sm"
                            disabled={out}
                            onPress={() => {
                              triggerSuccess();
                              store.addToCart(p.id, variant?.id, 1);
                            }}
                            fullWidth
                          />
                          <FhButton
                            label="Remove"
                            variant="ghost"
                            size="sm"
                            icon="trash"
                            onPress={() => {
                              triggerLight();
                              store.toggleCompare(p.id);
                            }}
                            fullWidth
                            textStyle={{ color: colors.danger }}
                          />
                        </View>
                      );
                    })}
                  </View>
                </View>
              </ScrollView>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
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
  flexOne: { flex: 1 },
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
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 36,
    gap: 12,
  },
  tipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  tipText: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  tableCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  actionRow: {
    flexDirection: 'row',
  },
  labelCell: {
    width: LABEL_WIDTH,
    paddingHorizontal: 10,
    paddingVertical: 12,
    justifyContent: 'center',
    borderRightWidth: 1,
  },
  cornerText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  rowLabel: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12,
    fontWeight: '700',
  },
  productCol: {
    width: COL_WIDTH,
    padding: 10,
    gap: 8,
    borderRightWidth: 1,
  },
  prodThumb: {
    width: '100%',
    height: 104,
    overflow: 'hidden',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  fallbackBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 6,
  },
  fallbackText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 10.5,
    fontWeight: '700',
    color: '#141A16',
    textAlign: 'center',
  },
  prodName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 17,
    minHeight: 34,
  },
  valueCell: {
    width: COL_WIDTH,
    paddingHorizontal: 10,
    paddingVertical: 12,
    justifyContent: 'center',
    borderRightWidth: 1,
  },
  valueText: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  actionCell: {
    width: COL_WIDTH,
    padding: 10,
    gap: 4,
    borderRightWidth: 1,
  },
});
