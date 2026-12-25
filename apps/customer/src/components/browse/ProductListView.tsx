import { api, pluralize, queryProducts, useQuery, type ProductQuery } from '@freshlyhub/core';
import { Chip, EmptyState, ErrorState, Row, Skeleton, Tap, Text, layout, spacing, useTheme } from '@freshlyhub/ui-native';
import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { CartBar } from '@/components/CartBar';
import { ProductGrid } from '@/components/ProductActions';
import { FilterSheet } from './FilterSheet';
import { DEFAULT_FILTERS, appliedChips, brandOptions, clearFilters, filterCount, refine, sortLabel, toQuery, type Filters } from './filters';
import { GridHeader, StaleNotice, useListBottomInset } from './layout';

export interface ProductListViewProps {
  /** The fixed part of the query: the category, tag, brand, store or search text this screen is about. */
  base: ProductQuery;
  /** Pinned above the sort and filter bar, e.g. subcategory chips. */
  top?: ReactNode;
  /** Scrolls with the grid, above the result count, e.g. a brand description. */
  intro?: ReactNode;
  /** Shown when the list is empty before any filter is applied. */
  empty: ReactNode;
  /** Hide the brand filter on screens that are already about one brand. */
  hideBrands?: boolean;
}

/**
 * The body of every product list screen: sort and filter bar, result count, applied filters,
 * the grid, and its loading, empty and error states. Render it inside `<Screen scroll={false}>`.
 */
export function ProductListView({ base, top, intro, empty, hideBrands }: ProductListViewProps) {
  const { colors } = useTheme();
  const bottomInset = useListBottomInset();
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sheet, setSheet] = useState<'sort' | 'filters' | null>(null);
  const [pulled, setPulled] = useState(false);

  const query = toQuery(base, filters);
  const list = useQuery(() => api.products(query), [JSON.stringify(query)]);
  const products = list.data ? refine(list.data, filters) : undefined;
  const active = filterCount(filters);
  const chips = appliedChips(filters);

  // Filter options come from the unfiltered list, so choosing one brand does not hide the others.
  const everything = queryProducts(base);
  const brands = hideBrands ? [] : brandOptions(everything);
  const showDiet = everything.some((p) => p.diet === 'veg') && everything.some((p) => p.diet === 'nonveg');
  const countFor = (f: Filters) => refine(queryProducts(toQuery(base, f)), f).length;

  // The pull-to-refresh spinner is for pulls only; a filter change dims the grid instead.
  useEffect(() => {
    if (!list.isRefreshing) setPulled(false);
  }, [list.isRefreshing]);
  const refresh = () => {
    setPulled(true);
    list.refetch();
  };

  const nothingAtAll = !!products && products.length === 0 && active === 0;
  const showBar = list.status !== 'error' && !nothingAtAll;

  const header = (
    <GridHeader loaded={!!products && products.length > 0}>
      {list.data ? <StaleNotice error={list.error} onRetry={list.refetch} /> : null}
      {intro}
      <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.md, paddingBottom: spacing.md, gap: spacing.sm }}>
        {products ? (
          <Text variant="caption" color="muted" accessibilityLiveRegion="polite">
            {pluralize(products.length, 'product')}
          </Text>
        ) : (
          <Skeleton width={84} height={14} />
        )}
        {chips.length > 0 ? (
          <Row gap="sm" wrap>
            {chips.map((chip) => (
              <Chip key={chip.key} label={chip.label} onRemove={() => setFilters(chip.without)} />
            ))}
            <Tap onPress={() => setFilters(clearFilters(filters))} style={{ height: 36, justifyContent: 'center', paddingHorizontal: spacing.xs }}>
              <Text variant="titleSm" style={{ textDecorationLine: 'underline' }}>
                Clear all
              </Text>
            </Tap>
          </Row>
        ) : null}
      </View>
    </GridHeader>
  );

  return (
    <View style={{ flex: 1 }}>
      {top}
      {showBar ? (
        <View style={{ borderBottomWidth: 1, borderBottomColor: colors.hairlineSoft }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.sm, gap: spacing.sm }}>
            <Chip icon="SortAscending" label={filters.sort === 'relevance' ? 'Sort' : sortLabel(filters.sort)} selected={filters.sort !== 'relevance'} onPress={() => setSheet('sort')} />
            <Chip icon="SlidersHorizontal" label={active ? `Filters (${active})` : 'Filters'} selected={active > 0} onPress={() => setSheet('filters')} />
            <Chip label="In stock" selected={filters.inStockOnly} onPress={() => setFilters({ ...filters, inStockOnly: !filters.inStockOnly })} />
            <Chip label="Deals" selected={filters.dealsOnly} onPress={() => setFilters({ ...filters, dealsOnly: !filters.dealsOnly })} />
          </ScrollView>
        </View>
      ) : null}

      {list.status === 'error' ? (
        <ErrorState error={list.error} onRetry={list.refetch} />
      ) : products && products.length === 0 ? (
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xl + bottomInset, flexGrow: 1 }}>
          {active > 0 ? (
            <>
              {header}
              <EmptyState
                icon="Funnel"
                title="No products match these filters"
                body="Remove a filter or two to see more."
                actionLabel="Clear filters"
                onAction={() => setFilters(clearFilters(filters))}
                fill={false}
              />
            </>
          ) : (
            <>
              {list.data ? <StaleNotice error={list.error} onRetry={list.refetch} /> : null}
              {empty}
            </>
          )}
        </ScrollView>
      ) : (
        <View style={{ flex: 1, opacity: list.isRefreshing && !pulled && products ? 0.5 : 1 }}>
          <ProductGrid products={products} header={header} onRefresh={refresh} refreshing={list.isRefreshing && pulled} bottomInset={bottomInset} />
        </View>
      )}

      <FilterSheet mode={sheet} onClose={() => setSheet(null)} value={filters} onApply={setFilters} brands={brands} showDiet={showDiet} countFor={countFor} />
      <CartBar />
    </View>
  );
}
