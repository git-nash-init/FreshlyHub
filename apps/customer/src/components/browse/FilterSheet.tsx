import { pluralize } from '@freshlyhub/core';
import { Button, Checkbox, Chip, Radio, Row, Sheet, Tap, Text, layout, spacing } from '@freshlyhub/ui-native';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { PRICE_BUCKETS, SORT_OPTIONS, clearFilters, filterCount, type BrandOption, type Filters } from './filters';

export interface FilterSheetProps {
  /** Which sheet is open: the sort list, the filter form, or neither. */
  mode: 'sort' | 'filters' | null;
  onClose: () => void;
  value: Filters;
  onApply: (next: Filters) => void;
  /** Brands to offer. Pass an empty list to hide the section. */
  brands: BrandOption[];
  /** Show the veg / non-veg choice (pointless on lists with no food). */
  showDiet: boolean;
  /** How many products a set of filters would show, for the line above Apply. */
  countFor: (f: Filters) => number;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: spacing.sm, paddingBottom: spacing.lg }}>
      <Text variant="titleSm" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

/** Sort picks apply at once. Filters are edited as a draft and applied together. */
export function FilterSheet({ mode, onClose, value, onApply, brands, showDiet, countFor }: FilterSheetProps) {
  const [draft, setDraft] = useState(value);
  const [openMode, setOpenMode] = useState(mode);
  // Start each visit from the filters currently applied, not from an abandoned draft.
  if (mode !== openMode) {
    setOpenMode(mode);
    if (mode) setDraft(value);
  }

  const toggleBrand = (id: string) =>
    setDraft((d) => ({ ...d, brandIds: d.brandIds.includes(id) ? d.brandIds.filter((x) => x !== id) : [...d.brandIds, id] }));
  const matches = mode === 'filters' ? countFor(draft) : 0;

  return (
    <>
      <Sheet visible={mode === 'sort'} onClose={onClose} title="Sort by">
        <View accessibilityRole="radiogroup">
          {SORT_OPTIONS.map((option) => {
            const selected = value.sort === option.key;
            return (
              <Tap
                key={option.key}
                hitSlop={0}
                haptics="select"
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => {
                  onApply({ ...value, sort: option.key });
                  onClose();
                }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 52 }}
              >
                <Radio selected={selected} />
                <Text variant={selected ? 'titleMd' : 'bodyMd'}>{option.label}</Text>
              </Tap>
            );
          })}
        </View>
      </Sheet>

      <Sheet
        visible={mode === 'filters'}
        onClose={onClose}
        title="Filters"
        footer={
          <View style={{ gap: spacing.sm }}>
            <Text variant="caption" color={matches === 0 ? 'error' : 'muted'} align="center" accessibilityLiveRegion="polite">
              {matches === 0 ? 'No products match these filters' : `${pluralize(matches, 'product')} ${matches === 1 ? 'matches' : 'match'}`}
            </Text>
            <Row gap="md">
              <Button title="Clear all" variant="secondary" disabled={filterCount(draft) === 0} onPress={() => setDraft(clearFilters(draft))} style={{ flex: 1 }} />
              <Button
                title="Apply filters"
                onPress={() => {
                  onApply(draft);
                  onClose();
                }}
                style={{ flex: 1.4 }}
              />
            </Row>
          </View>
        }
      >
        <Section title="Price">
          <Row gap="sm" wrap>
            {PRICE_BUCKETS.map((bucket) => (
              <Chip key={bucket.id} label={bucket.label} selected={draft.priceId === bucket.id} onPress={() => setDraft((d) => ({ ...d, priceId: d.priceId === bucket.id ? undefined : bucket.id }))} />
            ))}
          </Row>
        </Section>

        {brands.length > 1 ? (
          <Section title="Brand">
            <View>
              {brands.map((brand) => (
                <Checkbox key={brand.id} label={`${brand.name} (${brand.count})`} checked={draft.brandIds.includes(brand.id)} onChange={() => toggleBrand(brand.id)} />
              ))}
            </View>
          </Section>
        ) : null}

        {showDiet ? (
          <Section title="Diet">
            <Row gap="sm" wrap>
              <Chip label="Vegetarian" selected={draft.diet === 'veg'} onPress={() => setDraft((d) => ({ ...d, diet: d.diet === 'veg' ? undefined : 'veg' }))} />
              <Chip label="Non-vegetarian" selected={draft.diet === 'nonveg'} onPress={() => setDraft((d) => ({ ...d, diet: d.diet === 'nonveg' ? undefined : 'nonveg' }))} />
            </Row>
          </Section>
        ) : null}

        <Section title="Availability and offers">
          <View style={{ minHeight: layout.minTouch }}>
            <Checkbox label="In stock only" checked={draft.inStockOnly} onChange={(v) => setDraft((d) => ({ ...d, inStockOnly: v }))} />
            <Checkbox label="On offer only" checked={draft.dealsOnly} onChange={(v) => setDraft((d) => ({ ...d, dealsOnly: v }))} />
          </View>
        </Section>
      </Sheet>
    </>
  );
}
