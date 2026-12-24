import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CATEGORIES } from '@freshlyhub/shared';
import type { IconName } from '@freshlyhub/icons';
import { FhButton, FhIcon } from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

export default function PreferencesOnboardingScreen() {
  const router = useRouter();
  const { state, store, colors, radii, t } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [selected, setSelected] = useState<string[]>(
    state.selectedPreferences.length > 0
      ? state.selectedPreferences
      : ['Fruits & Vegetables', 'Fish & Seafood', 'Local Assam Specials']
  );

  const toggleItem = (label: string) => {
    triggerLight();
    setSelected((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleFinish = (skip = false) => {
    triggerSuccess();
    store.completeOnboarding(skip ? undefined : selected);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.canvas }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
          <FhIcon name="chevron-left" size={22} color={colors.ink} />
        </Pressable>
        <Text style={[styles.stepTag, { color: colors.inkMuted }]}>STEP 3 OF 3</Text>
        <Pressable onPress={() => handleFinish(true)} hitSlop={10}>
          <Text style={[styles.skipText, { color: colors.inkMuted }]}>
            {t.onboarding.skip}
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.ink }]}>
          {t.onboarding.prefsTitle}
        </Text>
        <Text style={[styles.subtitle, { color: colors.inkMuted }]}>
          We will prioritize morning stock alerts and deals for the aisles your kitchen buys every week.
        </Text>

        <View style={styles.grid}>
          {CATEGORIES.map((cat) => {
            const active =
              selected.includes(cat.name) || selected.includes(cat.shortName);
            return (
              <Pressable
                key={cat.id}
                onPress={() => toggleItem(cat.name)}
                style={[
                  styles.chipCard,
                  {
                    backgroundColor: active ? colors.forestSoft : colors.surface,
                    borderColor: active ? colors.forest : colors.border,
                    borderRadius: radii.lg,
                  },
                ]}
              >
                <View style={styles.cardTop}>
                  <View
                    style={[
                      styles.iconWrap,
                      {
                        backgroundColor: active ? colors.forest : cat.fallbackColor,
                        borderRadius: radii.sm,
                      },
                    ]}
                  >
                    <FhIcon
                      name={cat.iconName as IconName}
                      size={18}
                      color={active ? colors.inkOnDark : '#141A16'}
                    />
                  </View>
                  <View
                    style={[
                      styles.checkRing,
                      {
                        borderColor: active ? colors.forest : colors.borderStrong,
                        backgroundColor: active ? colors.forest : 'transparent',
                        borderRadius: radii.pill,
                      },
                    ]}
                  >
                    {active && (
                      <FhIcon name="check" size={12} color={colors.inkOnDark} strokeWidth={2.5} />
                    )}
                  </View>
                </View>
                <Text numberOfLines={2} style={[styles.catName, { color: colors.ink }]}>
                  {cat.name}
                </Text>
                <Text numberOfLines={1} style={[styles.catSub, { color: colors.inkMuted }]}>
                  {cat.subCategories.length} aisles
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { backgroundColor: colors.canvas, borderTopColor: colors.border },
        ]}
      >
        <Text style={[styles.countText, { color: colors.inkMuted }]}>
          {selected.length} department{selected.length === 1 ? '' : 's'} selected
        </Text>
        <FhButton
          label="Enter FreshlyHub"
          onPress={() => handleFinish(false)}
          variant="primary"
          size="lg"
          iconRight="arrow-right"
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTag: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  skipText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
  },
  body: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 14,
  },
  title: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: nativeFonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  chipCard: {
    width: '48.2%',
    borderWidth: 1.5,
    padding: 12,
    marginBottom: 12,
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconWrap: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkRing: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    lineHeight: 18,
    fontWeight: '700',
  },
  catSub: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 18,
    borderTopWidth: 1,
    gap: 8,
  },
  countText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
    fontWeight: '600',
    textAlign: 'center',
  },
});
