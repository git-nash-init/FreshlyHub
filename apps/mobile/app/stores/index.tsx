import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HUB_STORES } from '@freshlyhub/shared';
import type { HubType } from '@freshlyhub/shared';
import { FhButton, FhIcon, UiStateOverlayBanner } from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

const HUB_FILTERS: Array<{ id: 'all' | HubType; label: string }> = [
  { id: 'all', label: 'All Hubs' },
  { id: 'master', label: 'Master' },
  { id: 'node', label: 'Express Node' },
  { id: 'partner', label: 'Partner Stores' },
];

export default function StoresIndexScreen() {
  const router = useRouter();
  const { state, store, activeHub, colors, radii, formatPrice } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [filter, setFilter] = useState<'all' | HubType>('all');

  const hubs = useMemo(() => {
    if (filter === 'all') return HUB_STORES;
    return HUB_STORES.filter((h) => h.hubType === filter);
  }, [filter]);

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
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Verified Local Hubs</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            {HUB_STORES.length} Guwahati counters and express nodes
          </Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {HUB_FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <Pressable
              key={f.id}
              onPress={() => {
                triggerLight();
                setFilter(f.id);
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
              <Text style={[styles.filterText, { color: active ? colors.inkOnDark : colors.ink }]}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {state.uiStateOverride !== 'default' && <UiStateOverlayBanner />}

        {hubs.map((hub) => {
          const isActive = hub.id === activeHub.id;
          const productCount = state.products.filter((p) => p.hubId === hub.id).length;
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
                  borderColor: isActive ? colors.forest : colors.border,
                  borderRadius: radii.lg,
                },
              ]}
            >
              <View style={styles.hubTop}>
                <View style={[styles.hubBadge, { backgroundColor: hub.fallbackColor }]}>
                  <FhIcon name="store-hub" size={20} color="#FDFCF9" />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.hubName, { color: colors.ink }]}>{hub.name}</Text>
                  <Text style={[styles.hubArea, { color: colors.inkMuted }]}>
                    {hub.area}, {hub.city} ({hub.distanceKm.toFixed(1)} km)
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: hub.isOpen ? colors.successBg : colors.dangerBg, borderRadius: radii.xs },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: hub.isOpen ? colors.success : colors.danger },
                    ]}
                  >
                    {hub.isOpen ? 'OPEN' : 'CLOSED'}
                  </Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <Text style={[styles.metaChip, { color: colors.forest, backgroundColor: colors.forestSoft }]}>
                  {hub.etaMins} min ETA
                </Text>
                <Text style={[styles.metaChip, { color: colors.inkSecondary, backgroundColor: colors.surfaceRaised }]}>
                  {hub.rating.toFixed(1)} ({hub.reviewCount})
                </Text>
                <Text style={[styles.metaChip, { color: colors.inkSecondary, backgroundColor: colors.surfaceRaised }]}>
                  Min {formatPrice(hub.minOrder)}
                </Text>
                <Text style={[styles.metaChip, { color: colors.inkSecondary, backgroundColor: colors.surfaceRaised }]}>
                  {productCount} items
                </Text>
              </View>

              <View style={styles.specRow}>
                {hub.specialties.map((s) => (
                  <Text key={s} style={[styles.specText, { color: colors.inkMuted }]}>
                    {s}
                  </Text>
                ))}
              </View>

              <View style={styles.cardFoot}>
                <FhButton
                  label={isActive ? 'Active Hub' : 'Set as Hub'}
                  variant={isActive ? 'secondary' : 'primary'}
                  size="sm"
                  onPress={() => {
                    triggerSuccess();
                    store.setActiveHub(hub.id);
                  }}
                />
                <FhButton
                  label="Visit Storefront"
                  iconRight="chevron-right"
                  variant="ghost"
                  size="sm"
                  onPress={() => router.push(`/stores/${hub.id}`)}
                />
              </View>
            </Pressable>
          );
        })}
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
  filterRow: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  filterChip: {
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  filterText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingBottom: 38,
    gap: 12,
  },
  hubCard: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  hubTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hubBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '800',
  },
  hubArea: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '800',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaChip: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  specRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  specText: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    fontWeight: '600',
  },
  cardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
});
