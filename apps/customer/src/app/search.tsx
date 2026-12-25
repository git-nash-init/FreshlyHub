import {
  CATEGORIES, TRENDING_SEARCHES, api, suggestTerms, useDebounced, useQuery, useSearchStore, type Product,
} from '@freshlyhub/core';
import {
  AddButton, Chip, EmptyState, ErrorState, Icon, IconButton, ListRow, ListSkeleton, Photo, Price, Row, Screen, SearchField, SectionHeader, Tap, Text,
  layout, radius, spacing, useTheme,
} from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Keyboard, ScrollView, View } from 'react-native';
import { ProductListView } from '@/components/browse/ProductListView';
import { StaleNotice, useListBottomInset } from '@/components/browse/layout';
import { CartBar } from '@/components/CartBar';
import { ProductRail, useProductActions } from '@/components/ProductActions';

/** Search. `q` opens straight on results: /search?q=rohu */
export default function SearchScreen() {
  const params = useLocalSearchParams<{ q?: string }>();
  const initial = (params.q ?? '').trim();
  const [text, setText] = useState(initial);
  /** The term whose results are showing. Null while the user is still typing. */
  const [query, setQuery] = useState<string | null>(initial || null);
  const addRecent = useSearchStore((s) => s.addRecent);

  const search = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    Keyboard.dismiss();
    setText(clean);
    setQuery(clean);
    addRecent(clean);
  };

  return (
    <Screen
      scroll={false}
      center={
        <View style={{ flex: 1, flexDirection: 'row', paddingRight: spacing.sm }}>
          <SearchField
            value={text}
            onChangeText={(value) => {
              setText(value);
              setQuery(null);
            }}
            onSubmitEditing={() => search(text)}
            placeholder="Search for groceries"
            autoFocus={!initial}
            autoCapitalize="none"
          />
        </View>
      }
    >
      {query ? <Results key={query} query={query} onSearch={search} /> : text.trim() ? <Suggestions text={text.trim()} onSearch={search} /> : <Discover onSearch={search} />}
    </Screen>
  );
}

function TermChips({ title, terms, onSearch }: { title: string; terms: string[]; onSearch: (term: string) => void }) {
  return (
    <View style={{ paddingHorizontal: layout.gutter, gap: spacing.md }}>
      <Text variant="titleMd" accessibilityRole="header">
        {title}
      </Text>
      <Row gap="sm" wrap>
        {terms.map((term) => (
          <Chip key={term} label={term} onPress={() => onSearch(term)} />
        ))}
      </Row>
    </View>
  );
}

/** Before typing: what you searched for last, what others are searching for, and what is selling. */
function Discover({ onSearch }: { onSearch: (term: string) => void }) {
  const { colors } = useTheme();
  const bottomInset = useListBottomInset();
  const recent = useSearchStore((s) => s.recent);
  const removeRecent = useSearchStore((s) => s.removeRecent);
  const clearRecent = useSearchStore((s) => s.clearRecent);
  const popular = useQuery(() => api.products({ tag: 'bestseller' }), []);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: spacing.sm, paddingBottom: spacing.xl + bottomInset, gap: spacing.lg }}>
        {recent.length > 0 ? (
          <View>
            <Row justify="space-between" style={{ paddingLeft: layout.gutter, paddingRight: spacing.sm }}>
              <Text variant="titleMd" accessibilityRole="header">
                Recent searches
              </Text>
              <Tap onPress={clearRecent} label="Clear all recent searches" style={{ minHeight: layout.minTouch, justifyContent: 'center', paddingHorizontal: spacing.sm }}>
                <Text variant="titleSm" style={{ textDecorationLine: 'underline' }}>
                  Clear all
                </Text>
              </Tap>
            </Row>
            {recent.map((term) => (
              <Row key={term} style={{ paddingLeft: layout.gutter, paddingRight: spacing.sm }}>
                <Tap onPress={() => onSearch(term)} hitSlop={0} label={`Search for ${term}`} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48 }}>
                  <Icon name="ClockCounterClockwise" size={20} color={colors.muted} />
                  <Text variant="bodyMd" numberOfLines={1} style={{ flex: 1 }}>
                    {term}
                  </Text>
                </Tap>
                <IconButton icon="X" label={`Remove ${term} from recent searches`} onPress={() => removeRecent(term)} size={44} color={colors.muted} />
              </Row>
            ))}
          </View>
        ) : null}

        <TermChips title="Trending in Guwahati" terms={TRENDING_SEARCHES} onSearch={onSearch} />

        {popular.status === 'error' ? (
          <ErrorState error={popular.error} onRetry={popular.refetch} fill={false} />
        ) : (
          <View>
            {popular.data ? <StaleNotice error={popular.error} onRetry={popular.refetch} /> : null}
            <SectionHeader title="Popular right now" />
            <ProductRail products={popular.data?.slice(0, 10)} />
          </View>
        )}
      </ScrollView>
      <CartBar />
    </View>
  );
}

/** While typing: the typed term, close spellings, matching aisles and the best product matches. */
function Suggestions({ text, onSearch }: { text: string; onSearch: (term: string) => void }) {
  const router = useRouter();
  const bottomInset = useListBottomInset();
  const debounced = useDebounced(text, 250);
  const q = debounced.toLowerCase();
  const terms = suggestTerms(debounced, 4).filter((term) => term !== q);
  const aisles = CATEGORIES.flatMap((category) => [
    ...(category.name.toLowerCase().includes(q) || category.shortName.toLowerCase().includes(q)
      ? [{ key: category.id, title: category.name, subtitle: 'Category', href: `/category/${category.id}`, image: category.image, categoryId: category.id }]
      : []),
    ...category.subcategories
      .filter((sub) => sub.name.toLowerCase().includes(q))
      .map((sub) => ({ key: `${category.id}-${sub.id}`, title: sub.name, subtitle: `In ${category.name}`, href: `/category/${category.id}?sub=${sub.id}`, image: category.image, categoryId: category.id })),
  ]).slice(0, 4);
  const matches = useQuery(() => api.products({ text: debounced }), [debounced]);
  const products = matches.data?.slice(0, 5);
  const settled = debounced === text && !matches.isRefreshing;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xl + bottomInset }}>
        <ListRow icon="MagnifyingGlass" title={`Search for "${text}"`} onPress={() => onSearch(text)} chevron={false} />
        {terms.map((term) => (
          <ListRow key={term} icon="MagnifyingGlass" title={term} onPress={() => onSearch(term)} chevron={false} />
        ))}
        {aisles.map((aisle) => (
          <ListRow
            key={aisle.key}
            leading={<Photo imageKey={aisle.image} categoryId={aisle.categoryId} width={40} radius={radius.sm + 2} />}
            title={aisle.title}
            subtitle={aisle.subtitle}
            onPress={() => router.push(aisle.href)}
          />
        ))}

        {matches.status === 'error' ? (
          <ErrorState error={matches.error} onRetry={matches.refetch} fill={false} />
        ) : !products ? (
          <ListSkeleton rows={3} />
        ) : products.length > 0 ? (
          <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.base, opacity: settled ? 1 : 0.5 }}>
            <Text variant="titleSm" color="muted" accessibilityRole="header">
              Products
            </Text>
            {products.map((product) => (
              <SuggestedProduct key={product.id} product={product} />
            ))}
          </View>
        ) : settled && terms.length === 0 && aisles.length === 0 ? (
          <Text variant="bodySm" color="muted" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.base, maxWidth: 420 }}>
            Nothing matches yet. Check the spelling, or keep typing.
          </Text>
        ) : null}
      </ScrollView>
      <CartBar />
    </View>
  );
}

/** A product match you can add without leaving the search. */
function SuggestedProduct({ product }: { product: Product }) {
  const actions = useProductActions();
  const variant = product.variants.find((v) => v.inStock) ?? product.variants[0];
  return (
    <Row gap="md" style={{ paddingVertical: spacing.md }}>
      <Tap feedback="none" onPress={() => actions.open(product)} label={product.name} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Photo imageKey={product.image} categoryId={product.categoryId} width={56} radius={radius.sm + 2} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="titleSm" numberOfLines={2}>
            {product.name}
          </Text>
          <Text variant="captionSm" color="muted">
            {variant.label}
          </Text>
          <Price price={variant.price} mrp={variant.mrp} />
        </View>
      </Tap>
      <AddButton product={product} onOptions={actions.options} onNotify={actions.notify} />
    </Row>
  );
}

function Results({ query, onSearch }: { query: string; onSearch: (term: string) => void }) {
  return <ProductListView base={{ text: query }} empty={<NoResults query={query} onSearch={onSearch} />} />;
}

/** Recovery when a search finds nothing: say what was searched, then offer ways forward. */
function NoResults({ query, onSearch }: { query: string; onSearch: (term: string) => void }) {
  const router = useRouter();
  const close = suggestTerms(query, 4).filter((term) => term !== query.toLowerCase());
  const bestsellers = useQuery(() => api.products({ tag: 'bestseller' }), []);
  return (
    <View style={{ gap: spacing.lg }}>
      <EmptyState
        icon="MagnifyingGlass"
        title={`No results for "${query}"`}
        body="Check the spelling, or try a shorter, more general word such as rice, fish or tea."
        actionLabel="Browse categories"
        onAction={() => router.replace('/(tabs)/categories')}
        fill={false}
      />
      {close.length > 0 ? <TermChips title="Did you mean" terms={close} onSearch={onSearch} /> : null}
      <TermChips title="Trending in Guwahati" terms={TRENDING_SEARCHES} onSearch={onSearch} />
      {bestsellers.status === 'error' ? null : (
        <View>
          <SectionHeader title="Bestsellers" />
          <ProductRail products={bestsellers.data?.slice(0, 10)} />
        </View>
      )}
    </View>
  );
}
