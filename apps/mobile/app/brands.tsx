import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BRANDS } from '@freshlyhub/shared';
import type { Brand } from '@freshlyhub/shared';
import { FhIcon, NoResultsView } from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

export default function BrandsScreen() {
  const router = useRouter();
  const { state, colors, radii } = useFreshly();
  const { triggerLight } = useSafeHaptics();

  const [query, setQuery] = useState('');
  const [assamOnly, setAssamOnly] = useState(false);

  const groupedBrands = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = BRANDS.filter((b) => {
      if (assamOnly && !b.isLocalAssam) return false;
      if (!q) return true;
      return `${b.name} ${b.origin} ${b.tagline}`.toLowerCase().includes(q);
    }).sort((a, b) => a.name.localeCompare(b.name));

    const map = new Map<string, Brand[]>();
    for (const brand of filtered) {
      const letter = brand.name[0].toUpperCase();
      const bucket = map.get(letter) ?? [];
      bucket.push(brand);
      map.set(letter, bucket);
    }
    return Array.from(map.entries());
  }, [query, assamOnly]);

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.canvas }]}>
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
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Brands A to Z</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            {BRANDS.length} trusted local Assam and national brands
          </Text>
        </View>
      </View>

      <View style={styles.searchBlock}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.borderStrong, borderRadius: radii.md },
          ]}
        >
          <FhIcon name="search" size={17} color={colors.forest} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Filter brands or origin..."
            placeholderTextColor={colors.inkSubtle}
            style={[styles.searchInput, { color: colors.ink }]}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <FhIcon name="close" size={15} color={colors.inkMuted} />
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={() => {
            triggerLight();
            setAssamOnly((prev) => !prev);
          }}
          style={[
            styles.assamChip,
            {
              backgroundColor: assamOnly ? colors.forest : colors.surface,
              borderColor: assamOnly ? colors.forest : colors.border,
              borderRadius: radii.pill,
            },
          ]}
        >
          <FhIcon name="leaf" size={13} color={assamOnly ? colors.inkOnDark : colors.leaf} />
          <Text style={[styles.assamChipText, { color: assamOnly ? colors.inkOnDark : colors.ink }]}>
            Local Assam
          </Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {groupedBrands.length === 0 ? (
          <NoResultsView
            query={query}
            suggestions={['Assam', 'Amul', 'Uzan', 'Purabi']}
            onSelectSuggestion={(term) => setQuery(term)}
            onClearFilters={() => {
              setQuery('');
              setAssamOnly(false);
            }}
          />
        ) : (
          groupedBrands.map(([letter, list]) => (
            <View key={letter} style={styles.group}>
              <View style={[styles.letterBadge, { backgroundColor: colors.surfaceSunken }]}>
                <Text style={[styles.letterText, { color: colors.forest }]}>{letter}</Text>
              </View>
              {list.map((brand) => {
                const count = state.products.filter((p) => p.brandId === brand.id).length;
                return (
                  <Pressable
                    key={brand.id}
                    onPress={() => {
                      triggerLight();
                      router.push({ pathname: '/(tabs)/search', params: { q: brand.name.split(' ')[0] } });
                    }}
                    style={[
                      styles.brandRow,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderRadius: radii.md,
                      },
                    ]}
                  >
                    <View style={[styles.monoLogo, { backgroundColor: brand.fallbackColor }]}>
                      <Text style={styles.monoLogoText}>
                        {brand.name.slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <View style={styles.nameLine}>
                        <Text style={[styles.brandName, { color: colors.ink }]}>{brand.name}</Text>
                        {brand.isLocalAssam && (
                          <View style={[styles.localTag, { backgroundColor: colors.leafSoft }]}>
                            <Text style={[styles.localTagText, { color: colors.leaf }]}>ASSAM</Text>
                          </View>
                        )}
                      </View>
                      <Text numberOfLines={1} style={[styles.brandOrigin, { color: colors.inkMuted }]}>
                        {brand.origin} | {brand.tagline}
                      </Text>
                    </View>
                    <View style={styles.countCol}>
                      <Text style={[styles.countNum, { color: colors.forest }]}>{count}</Text>
                      <FhIcon name="chevron-right" size={14} color={colors.inkMuted} />
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))
        )}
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
    fontFamily: nativeFonts.displayBold,
    fontSize: 17,
    fontWeight: '800',
  },
  headerSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  searchBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    height: 42,
    paddingHorizontal: 11,
  },
  searchInput: {
    flex: 1,
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
  },
  assamChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 11,
    height: 42,
  },
  assamChipText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingBottom: 38,
    gap: 14,
  },
  group: {
    gap: 8,
  },
  letterBadge: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  letterText: {
    fontFamily: nativeFonts.mono,
    fontSize: 12,
    fontWeight: '800',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    padding: 12,
  },
  monoLogo: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monoLogoText: {
    fontFamily: nativeFonts.mono,
    fontSize: 14,
    fontWeight: '800',
    color: '#FDFCF9',
  },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '800',
  },
  localTag: {
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  localTagText: {
    fontFamily: nativeFonts.mono,
    fontSize: 8.5,
    fontWeight: '800',
  },
  brandOrigin: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  countCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  countNum: {
    fontFamily: nativeFonts.mono,
    fontSize: 12.5,
    fontWeight: '800',
  },
});
