import React, { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { IconName } from '@freshlyhub/icons';
import { CATEGORIES, filterAndSortProducts } from '@freshlyhub/shared';
import type { SortOption } from '@freshlyhub/shared';
import {
  EmptyStateView,
  FhIcon,
  NoResultsView,
  ProductCard,
  ProductGridSkeleton,
  UiStateOverlayBanner,
} from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

const RAIL_WIDTH = 88;
const PANE_PAD = 10;
const CARD_GAP = 8;
const SCREEN_WIDTH = Dimensions.get('window').width;
const RIGHT_PANE_WIDTH = SCREEN_WIDTH - RAIL_WIDTH;
const GRID_CARD_WIDTH = Math.max(120, Math.floor((RIGHT_PANE_WIDTH - PANE_PAD * 2 - CARD_GAP) / 2));

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating_desc', label: 'Top Rated' },
  { value: 'discount_desc', label: 'Biggest Discount' },
  { value: 'newest', label: 'New Arrivals' },
];

export default function CategoriesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ categoryId?: string }>();
  const { state, store, colors, radii, t } = useFreshly();
  const { triggerLight } = useSafeHaptics();

  const [selectedCatId, setSelectedCatId] = useState<string>(
    params.categoryId && CATEGORIES.some((c) => c.id === params.categoryId)
      ? params.categoryId
      : CATEGORIES[0].id
  );
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [vegOnly, setVegOnly] = useState(false);
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

  useEffect(() => {
    if (params.categoryId && CATEGORIES.some((c) => c.id === params.categoryId)) {
      setSelectedCatId(params.categoryId);
      setSelectedSubId(null);
    }
  }, [params.categoryId]);

  const activeCategory = useMemo(
    () => CATEGORIES.find((c) => c.id === selectedCatId) ?? CATEGORIES[0],
    [selectedCatId]
  );

  const products = useMemo(
    () =>
      filterAndSortProducts(state.products, {
        categoryId: activeCategory.id,
        subCategoryId: selectedSubId,
        vegOnly,
        sortBy,
      }),
    [state.products, activeCategory.id, selectedSubId, vegOnly, sortBy]
  );

  const activeSortLabel = SORT_OPTIONS.find((s) => s.value === sortBy)?.label ?? 'Featured';
  const isLoading = state.uiStateOverride === 'loading';

  const handleSelectCategory = (catId: string) => {
    triggerLight();
    setSelectedCatId(catId);
    setSelectedSubId(null);
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.canvas }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.headerMeta}>
          <Text style={[styles.title, { color: colors.ink }]}>{t.nav.categories}</Text>
          <Text style={[styles.subtitle, { color: colors.inkMuted }]}>
            9 departments delivered fresh from Guwahati hubs
          </Text>
        </View>
        <Pressable
          onPress={() => {
            triggerLight();
            router.push('/(tabs)/search');
          }}
          accessibilityLabel="Search catalog"
          style={[
            styles.searchBtn,
            {
              backgroundColor: colors.surfaceRaised,
              borderColor: colors.border,
              borderRadius: radii.md,
            },
          ]}
        >
          <FhIcon name="search" size={18} color={colors.forest} />
        </Pressable>
      </View>

      {state.uiStateOverride !== 'default' && state.uiStateOverride !== 'loading' && (
        <UiStateOverlayBanner />
      )}

      {/* Split-Pane Layout */}
      <View style={styles.splitWrap}>
        {/* Left Fixed 88px Department Rail */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={[
            styles.leftRail,
            { backgroundColor: colors.surfaceRaised, borderRightColor: colors.border },
          ]}
          contentContainerStyle={styles.leftRailContent}
        >
          {CATEGORIES.map((cat) => {
            const active = cat.id === activeCategory.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => handleSelectCategory(cat.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  styles.railItem,
                  {
                    backgroundColor: active ? colors.surface : 'transparent',
                    borderLeftColor: active ? colors.forest : 'transparent',
                  },
                ]}
              >
                <View
                  style={[
                    styles.railIconBox,
                    {
                      backgroundColor: active ? cat.fallbackColor : colors.surfaceSunken,
                      borderColor: active ? colors.forest : colors.border,
                      borderRadius: radii.md,
                    },
                  ]}
                >
                  <FhIcon
                    name={cat.iconName as IconName}
                    size={20}
                    color={active ? '#0B4631' : colors.inkSecondary}
                    strokeWidth={active ? 2.1 : 1.7}
                  />
                </View>
                <Text
                  numberOfLines={2}
                  style={[
                    styles.railLabel,
                    {
                      color: active ? colors.forest : colors.inkSecondary,
                      fontWeight: active ? '800' : '600',
                    },
                  ]}
                >
                  {cat.shortName}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Right Scrollable Product Pane */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.rightPane}
          contentContainerStyle={styles.rightContent}
        >
          {/* Category Hero Card */}
          <View
            style={[
              styles.catBanner,
              { backgroundColor: activeCategory.fallbackColor, borderRadius: radii.md },
            ]}
          >
            <View style={styles.catBannerText}>
              <Text style={styles.catBannerTitle}>{activeCategory.name}</Text>
              <Text numberOfLines={2} style={styles.catBannerDesc}>
                {activeCategory.description}
              </Text>
            </View>
            <View style={styles.catBannerCount}>
              <Text style={styles.catBannerCountNum}>{products.length}</Text>
              <Text style={styles.catBannerCountLabel}>items</Text>
            </View>
          </View>

          {/* Sub-Category Filter Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.subChipRow}
          >
            <Pressable
              onPress={() => {
                triggerLight();
                setSelectedSubId(null);
              }}
              style={[
                styles.subChip,
                {
                  backgroundColor: selectedSubId === null ? colors.forest : colors.surface,
                  borderColor: selectedSubId === null ? colors.forest : colors.border,
                  borderRadius: radii.pill,
                },
              ]}
            >
              <Text
                style={[
                  styles.subChipText,
                  { color: selectedSubId === null ? colors.inkOnDark : colors.inkSecondary },
                ]}
              >
                All
              </Text>
            </Pressable>
            {activeCategory.subCategories.map((sub) => {
              const active = selectedSubId === sub.id;
              return (
                <Pressable
                  key={sub.id}
                  onPress={() => {
                    triggerLight();
                    setSelectedSubId(active ? null : sub.id);
                  }}
                  style={[
                    styles.subChip,
                    {
                      backgroundColor: active ? colors.forest : colors.surface,
                      borderColor: active ? colors.forest : colors.border,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.subChipText,
                      { color: active ? colors.inkOnDark : colors.inkSecondary },
                    ]}
                  >
                    {sub.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Sort & Veg Toggle Strip */}
          <View style={styles.toolbar}>
            <Pressable
              onPress={() => {
                triggerLight();
                setSortSheetOpen(true);
              }}
              style={[
                styles.toolBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radii.sm,
                },
              ]}
            >
              <FhIcon name="sort" size={14} color={colors.forest} />
              <Text numberOfLines={1} style={[styles.toolBtnText, { color: colors.ink }]}>
                {activeSortLabel}
              </Text>
              <FhIcon name="chevron-down" size={13} color={colors.inkMuted} />
            </Pressable>

            <Pressable
              onPress={() => {
                triggerLight();
                setVegOnly((prev) => !prev);
              }}
              style={[
                styles.toolBtn,
                {
                  backgroundColor: vegOnly ? colors.leafSoft : colors.surface,
                  borderColor: vegOnly ? colors.leaf : colors.border,
                  borderRadius: radii.sm,
                },
              ]}
            >
              <View style={[styles.vegSquare, { borderColor: colors.leaf }]}>
                <View style={[styles.vegDot, { backgroundColor: colors.leaf }]} />
              </View>
              <Text style={[styles.toolBtnText, { color: vegOnly ? colors.leaf : colors.ink }]}>
                Veg Only
              </Text>
            </Pressable>
          </View>

          {/* Product Grid / States */}
          {isLoading ? (
            <ProductGridSkeleton count={4} />
          ) : state.uiStateOverride === 'empty' ? (
            <EmptyStateView
              title="No products loaded in this aisle"
              message="Reset preview state to browse fresh local inventory."
              actionLabel="Restore Catalog"
              onAction={() => store.setUiStateOverride('default')}
            />
          ) : products.length === 0 ? (
            <NoResultsView
              query={vegOnly ? 'Veg items in this sub-category' : activeCategory.name}
              suggestions={['All items', 'Produce', 'Dairy', 'Staples']}
              onSelectSuggestion={(term) => {
                setVegOnly(false);
                setSelectedSubId(null);
                if (term === 'Produce') setSelectedCatId('cat-produce');
                if (term === 'Dairy') setSelectedCatId('cat-dairy');
                if (term === 'Staples') setSelectedCatId('cat-staples');
              }}
              onClearFilters={() => {
                setVegOnly(false);
                setSelectedSubId(null);
                setSortBy('featured');
              }}
            />
          ) : (
            <View style={styles.grid}>
              {products.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  width={GRID_CARD_WIDTH}
                  compact
                />
              ))}
            </View>
          )}
        </ScrollView>
      </View>

      {/* Sort Sheet Modal */}
      <Modal
        visible={sortSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSortSheetOpen(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSortSheetOpen(false)} />
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderTopLeftRadius: radii.xl,
                borderTopRightRadius: radii.xl,
              },
            ]}
          >
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.ink }]}>Sort products</Text>
              <Pressable onPress={() => setSortSheetOpen(false)} hitSlop={8}>
                <FhIcon name="close" size={20} color={colors.inkSecondary} />
              </Pressable>
            </View>
            {SORT_OPTIONS.map((opt) => {
              const selected = sortBy === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    triggerLight();
                    setSortBy(opt.value);
                    setSortSheetOpen(false);
                  }}
                  style={[
                    styles.sortRow,
                    { borderBottomColor: colors.border },
                  ]}
                >
                  <Text
                    style={[
                      styles.sortLabel,
                      {
                        color: selected ? colors.forest : colors.ink,
                        fontWeight: selected ? '800' : '500',
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {selected && <FhIcon name="check" size={18} color={colors.forest} strokeWidth={2.4} />}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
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
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  headerMeta: {
    flex: 1,
  },
  title: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 19,
    fontWeight: '800',
  },
  subtitle: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    marginTop: 2,
  },
  searchBtn: {
    width: 40,
    height: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splitWrap: {
    flex: 1,
    flexDirection: 'row',
  },
  leftRail: {
    width: RAIL_WIDTH,
    flexGrow: 0,
    flexShrink: 0,
    borderRightWidth: 1,
  },
  leftRailContent: {
    paddingVertical: 6,
    paddingBottom: 160,
  },
  railItem: {
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderLeftWidth: 3,
    gap: 5,
  },
  railIconBox: {
    width: 44,
    height: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  railLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 10.5,
    lineHeight: 13,
    textAlign: 'center',
  },
  rightPane: {
    flex: 1,
  },
  rightContent: {
    padding: PANE_PAD,
    paddingBottom: 160,
    gap: 10,
  },
  catBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    gap: 10,
  },
  catBannerText: {
    flex: 1,
    gap: 3,
  },
  catBannerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '800',
    color: '#141A16',
  },
  catBannerDesc: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
    lineHeight: 15,
    color: '#2F3A33',
  },
  catBannerCount: {
    backgroundColor: 'rgba(253, 252, 249, 0.85)',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
    alignItems: 'center',
  },
  catBannerCountNum: {
    fontFamily: nativeFonts.mono,
    fontSize: 14,
    fontWeight: '800',
    color: '#0B4631',
  },
  catBannerCountLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 9.5,
    fontWeight: '700',
    color: '#3A443D',
  },
  subChipRow: {
    gap: 6,
    paddingVertical: 2,
  },
  subChip: {
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  subChipText: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    fontWeight: '700',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    maxWidth: '62%',
  },
  toolBtnText: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  vegSquare: {
    width: 13,
    height: 13,
    borderWidth: 1.4,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vegDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sheetTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 17,
    fontWeight: '800',
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  sortLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 14.5,
  },
});
