import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CATEGORIES,
  filterAndSortProducts,
  suggestSearchTerms,
} from '@freshlyhub/shared';
import type { SortOption } from '@freshlyhub/shared';
import {
  FhIcon,
  NoResultsView,
  ProductCard,
  ProductGridSkeleton,
  UiStateOverlayBanner,
} from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

const SCREEN_WIDTH = Dimensions.get('window').width;
const H_PAD = 14;
const CARD_GAP = 10;
const CARD_WIDTH = Math.floor((SCREEN_WIDTH - H_PAD * 2 - CARD_GAP) / 2);

const TRENDING_TAGS = [
  'Rohu steaks',
  'Malai paneer',
  'Joha rice',
  'Poi xaak',
  'Assam tea',
  'Brown eggs',
  'Kaji nemu',
  'Bhut jolokia',
];

const PRICE_CAPS: Array<{ label: string; value: number | null }> = [
  { label: 'Any price', value: null },
  { label: 'Under ₹100', value: 100 },
  { label: 'Under ₹250', value: 250 },
  { label: 'Under ₹500', value: 500 },
];

const SORT_CHIPS: Array<{ label: string; value: SortOption }> = [
  { label: 'Featured', value: 'featured' },
  { label: 'Low Price', value: 'price_asc' },
  { label: 'High Price', value: 'price_desc' },
  { label: 'Top Rated', value: 'rating_desc' },
  { label: 'Discount', value: 'discount_desc' },
];

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; deals?: string }>();
  const { state, store, colors, radii } = useFreshly();
  const { triggerLight } = useSafeHaptics();

  const [query, setQuery] = useState(params.q ?? '');
  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [dealsOnly, setDealsOnly] = useState(params.deals === '1');
  const [vegOnly, setVegOnly] = useState(false);

  const results = useMemo(
    () =>
      filterAndSortProducts(state.products, {
        query,
        categoryId: selectedCatId,
        maxPrice,
        sortBy,
        dealsOnly,
        vegOnly,
      }),
    [state.products, query, selectedCatId, maxPrice, sortBy, dealsOnly, vegOnly]
  );

  const typoSuggestions = useMemo(
    () => suggestSearchTerms(query, state.products, 5),
    [query, state.products]
  );

  const hasActiveFilter = Boolean(
    query.trim() || selectedCatId || maxPrice !== null || dealsOnly || vegOnly || sortBy !== 'featured'
  );

  const handleApplyTerm = (term: string) => {
    triggerLight();
    setQuery(term);
    store.addSearchHistory(term);
  };

  const handleSubmit = () => {
    if (query.trim()) {
      store.addSearchHistory(query.trim());
    }
  };

  const handleResetFilters = () => {
    triggerLight();
    setQuery('');
    setSelectedCatId(null);
    setMaxPrice(null);
    setSortBy('featured');
    setDealsOnly(false);
    setVegOnly(false);
  };

  const isLoading = state.uiStateOverride === 'loading';

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.canvas }]}>
      {/* Sticky Search Header */}
      <View
        style={[
          styles.searchHeader,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <View
          style={[
            styles.inputWrap,
            {
              backgroundColor: colors.surfaceRaised,
              borderColor: query.trim() ? colors.forest : colors.borderStrong,
              borderRadius: radii.md,
            },
          ]}
        >
          <FhIcon name="search" size={18} color={colors.forest} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSubmit}
            placeholder="Search rohu, paneer, joha rice, spices..."
            placeholderTextColor={colors.inkSubtle}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.input, { color: colors.ink }]}
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => {
                triggerLight();
                setQuery('');
              }}
              hitSlop={8}
              accessibilityLabel="Clear search query"
            >
              <FhIcon name="close" size={16} color={colors.inkMuted} />
            </Pressable>
          )}
        </View>
        {hasActiveFilter && (
          <Pressable onPress={handleResetFilters} hitSlop={8}>
            <Text style={[styles.resetText, { color: colors.vermilion }]}>Reset</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {state.uiStateOverride !== 'default' && state.uiStateOverride !== 'loading' && (
          <UiStateOverlayBanner />
        )}

        {/* Recent Search History */}
        {state.searchHistory.length > 0 && !query.trim() && (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={[styles.sectionTitle, { color: colors.ink }]}>Recent Searches</Text>
              <Pressable
                onPress={() => {
                  triggerLight();
                  store.clearSearchHistory();
                }}
                hitSlop={8}
              >
                <Text style={[styles.clearText, { color: colors.inkMuted }]}>Clear All</Text>
              </Pressable>
            </View>
            <View style={styles.chipWrap}>
              {state.searchHistory.map((term) => (
                <Pressable
                  key={term}
                  onPress={() => handleApplyTerm(term)}
                  style={[
                    styles.historyChip,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <FhIcon name="clock-eta" size={12} color={colors.inkMuted} />
                  <Text style={[styles.chipText, { color: colors.inkSecondary }]}>{term}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Trending Tags */}
        {!query.trim() && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.ink, marginBottom: 8 }]}>
              Trending in Guwahati
            </Text>
            <View style={styles.chipWrap}>
              {TRENDING_TAGS.map((tag) => (
                <Pressable
                  key={tag}
                  onPress={() => handleApplyTerm(tag)}
                  style={[
                    styles.trendChip,
                    {
                      backgroundColor: colors.forestSoft,
                      borderColor: colors.forestBorder,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <FhIcon name="flame" size={12} color={colors.vermilion} />
                  <Text style={[styles.chipText, { color: colors.forest }]}>{tag}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Category Filter Strip */}
        <View style={styles.filterBlock}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            <Pressable
              onPress={() => {
                triggerLight();
                setSelectedCatId(null);
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: selectedCatId === null ? colors.forest : colors.surface,
                  borderColor: selectedCatId === null ? colors.forest : colors.border,
                  borderRadius: radii.pill,
                },
              ]}
            >
              <Text style={[styles.filterChipText, { color: selectedCatId === null ? colors.inkOnDark : colors.ink }]}>
                All Aisles
              </Text>
            </Pressable>
            {CATEGORIES.map((cat) => {
              const active = selectedCatId === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => {
                    triggerLight();
                    setSelectedCatId(active ? null : cat.id);
                  }}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? colors.forest : colors.surface,
                      borderColor: active ? colors.forest : colors.border,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <Text style={[styles.filterChipText, { color: active ? colors.inkOnDark : colors.ink }]}>
                    {cat.shortName}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Price + Toggle Strip */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {PRICE_CAPS.map((cap) => {
              const active = maxPrice === cap.value;
              return (
                <Pressable
                  key={cap.label}
                  onPress={() => {
                    triggerLight();
                    setMaxPrice(cap.value);
                  }}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? colors.surfaceSunken : colors.surface,
                      borderColor: active ? colors.forest : colors.border,
                      borderRadius: radii.sm,
                    },
                  ]}
                >
                  <Text style={[styles.filterChipText, { color: active ? colors.forest : colors.inkSecondary }]}>
                    {cap.label}
                  </Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => {
                triggerLight();
                setDealsOnly((prev) => !prev);
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: dealsOnly ? colors.vermilionSoft : colors.surface,
                  borderColor: dealsOnly ? colors.vermilion : colors.border,
                  borderRadius: radii.sm,
                },
              ]}
            >
              <Text style={[styles.filterChipText, { color: dealsOnly ? colors.vermilion : colors.inkSecondary }]}>
                Deals Only
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                triggerLight();
                setVegOnly((prev) => !prev);
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: vegOnly ? colors.leafSoft : colors.surface,
                  borderColor: vegOnly ? colors.leaf : colors.border,
                  borderRadius: radii.sm,
                },
              ]}
            >
              <Text style={[styles.filterChipText, { color: vegOnly ? colors.leaf : colors.inkSecondary }]}>
                Veg Only
              </Text>
            </Pressable>
          </ScrollView>

          {/* Sort Options Strip */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {SORT_CHIPS.map((s) => {
              const active = sortBy === s.value;
              return (
                <Pressable
                  key={s.value}
                  onPress={() => {
                    triggerLight();
                    setSortBy(s.value);
                  }}
                  style={[
                    styles.sortChip,
                    {
                      backgroundColor: active ? colors.ink : 'transparent',
                      borderColor: active ? colors.ink : colors.borderStrong,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <Text style={[styles.sortChipText, { color: active ? colors.canvas : colors.inkSecondary }]}>
                    {s.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Typo Auto-Correction Hint Banner */}
        {query.trim().length > 1 && results.length > 0 && typoSuggestions.length > 0 && (
          <View
            style={[
              styles.didYouMean,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.sm,
              },
            ]}
          >
            <Text style={[styles.didYouMeanLabel, { color: colors.inkMuted }]}>Related terms:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {typoSuggestions.map((term) => (
                <Pressable key={term} onPress={() => handleApplyTerm(term)}>
                  <Text style={[styles.didYouMeanLink, { color: colors.forest }]}>{term}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Result Count Row */}
        <View style={styles.resultHead}>
          <Text style={[styles.resultCount, { color: colors.inkSecondary }]}>
            {results.length} {results.length === 1 ? 'product' : 'products'}
            {query.trim() ? ` for "${query.trim()}"` : ''}
          </Text>
          <Pressable
            onPress={() => {
              triggerLight();
              router.push('/brands');
            }}
          >
            <Text style={[styles.brandJump, { color: colors.forest }]}>Browse Brands</Text>
          </Pressable>
        </View>

        {/* Results Grid / Rich No Results State */}
        {isLoading ? (
          <ProductGridSkeleton count={6} />
        ) : state.uiStateOverride === 'no-results' || results.length === 0 ? (
          <NoResultsView
            query={query.trim() || undefined}
            suggestions={
              typoSuggestions.length > 0
                ? typoSuggestions
                : ['Rohu steaks', 'Malai paneer', 'Joha rice', 'Assam tea']
            }
            onSelectSuggestion={(term) => {
              if (state.uiStateOverride === 'no-results') {
                store.setUiStateOverride('default');
              }
              handleApplyTerm(term);
            }}
            onClearFilters={() => {
              if (state.uiStateOverride === 'no-results') {
                store.setUiStateOverride('default');
              }
              handleResetFilters();
            }}
          />
        ) : (
          <View style={styles.grid}>
            {results.map((item) => (
              <ProductCard key={item.id} product={item} width={CARD_WIDTH} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: H_PAD,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    fontFamily: nativeFonts.body,
    fontSize: 14,
    paddingVertical: 0,
  },
  resetText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: H_PAD,
    paddingTop: 12,
    paddingBottom: 160,
    gap: 12,
  },
  section: {
    gap: 4,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sectionTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14.5,
    fontWeight: '800',
  },
  clearText: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  historyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  trendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipText: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  filterBlock: {
    gap: 8,
  },
  filterRow: {
    gap: 7,
  },
  filterChip: {
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  filterChipText: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '700',
  },
  sortChip: {
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  sortChipText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  didYouMean: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  didYouMeanLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    fontWeight: '600',
  },
  didYouMeanLink: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  resultHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  resultCount: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
    fontWeight: '700',
  },
  brandJump: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
