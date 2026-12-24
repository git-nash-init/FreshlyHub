import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ViewToken } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import { FhButton, FhLogo } from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SlideItem {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  statLabel: string;
  statValue: string;
}

const SLIDE_ILLUSTRATIONS = [
  function HarvestIllustration({ forest, leaf, vermilion, soft }: { forest: string; leaf: string; vermilion: string; soft: string }) {
    return (
      <Svg width={220} height={190} viewBox="0 0 220 190" fill="none">
        <Rect x="16" y="18" width="188" height="154" rx="18" fill={soft} />
        <Circle cx="110" cy="96" r="56" fill="#FDFCF9" stroke={forest} strokeWidth="2" strokeDasharray="5 5" />
        <Path
          d="M72 118C72 78 104 46 150 44C148 92 114 122 72 118Z"
          fill={forest}
        />
        <Path
          d="M72 118C92 94 114 74 136 58"
          stroke={soft}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <Circle cx="148" cy="118" r="24" fill={vermilion} />
        <Path
          d="M140 118L146 124L157 112"
          stroke="#FDFCF9"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Rect x="42" y="128" width="84" height="32" rx="8" fill="#FDFCF9" stroke={leaf} strokeWidth="2" />
        <Line x1="56" y1="144" x2="112" y2="144" stroke={forest} strokeWidth="3.5" strokeLinecap="round" />
      </Svg>
    );
  },
  function MultiHubIllustration({ forest, leaf, vermilion, soft }: { forest: string; leaf: string; vermilion: string; soft: string }) {
    return (
      <Svg width={220} height={190} viewBox="0 0 220 190" fill="none">
        <Rect x="16" y="18" width="188" height="154" rx="18" fill={soft} />
        <G stroke={forest} strokeWidth="2.5" strokeDasharray="6 5">
          <Line x1="64" y1="68" x2="110" y2="118" />
          <Line x1="156" y1="68" x2="110" y2="118" />
          <Line x1="110" y1="54" x2="110" y2="118" />
        </G>
        <Rect x="42" y="46" width="44" height="36" rx="9" fill="#FDFCF9" stroke={forest} strokeWidth="2.2" />
        <Circle cx="64" cy="64" r="7" fill={leaf} />
        <Rect x="88" y="34" width="44" height="36" rx="9" fill="#FDFCF9" stroke={forest} strokeWidth="2.2" />
        <Circle cx="110" cy="52" r="7" fill={vermilion} />
        <Rect x="134" y="46" width="44" height="36" rx="9" fill="#FDFCF9" stroke={forest} strokeWidth="2.2" />
        <Circle cx="156" cy="64" r="7" fill={forest} />
        <Rect x="62" y="110" width="96" height="44" rx="11" fill={forest} />
        <Line x1="80" y1="128" x2="140" y2="128" stroke="#FDFCF9" strokeWidth="3.5" strokeLinecap="round" />
        <Line x1="80" y1="140" x2="118" y2="140" stroke="#9BE2B6" strokeWidth="2.8" strokeLinecap="round" />
      </Svg>
    );
  },
  function GuaranteeIllustration({ forest, leaf, vermilion, soft }: { forest: string; leaf: string; vermilion: string; soft: string }) {
    return (
      <Svg width={220} height={190} viewBox="0 0 220 190" fill="none">
        <Rect x="16" y="18" width="188" height="154" rx="18" fill={soft} />
        <Path
          d="M110 38L158 56V96C158 128 136 149 110 158C84 149 62 128 62 96V56L110 38Z"
          fill="#FDFCF9"
          stroke={forest}
          strokeWidth="3"
        />
        <Path
          d="M110 50L146 64V94C146 118 129 135 110 143C91 135 74 118 74 94V64L110 50Z"
          fill={forest}
        />
        <Path
          d="M94 96L106 108L128 84"
          stroke="#FDFCF9"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Rect x="128" y="122" width="54" height="28" rx="7" fill={vermilion} />
        <Line x1="140" y1="136" x2="170" y2="136" stroke="#FDFCF9" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="3 4" />
        <Circle cx="58" cy="134" r="14" fill={leaf} />
      </Svg>
    );
  },
];

export default function WelcomeOnboardingScreen() {
  const router = useRouter();
  const { state, colors, radii, t } = useFreshly();
  const { triggerLight } = useSafeHaptics();
  const listRef = useRef<FlatList<SlideItem>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const slides: SlideItem[] = [
    {
      id: 'harvest',
      kicker: 'STEP 01 • FRESHNESS',
      title: t.onboarding.slide1Title,
      subtitle: t.onboarding.slide1Sub,
      statLabel: 'AVG DISPATCH',
      statValue: '12 MINS',
    },
    {
      id: 'multihub',
      kicker: 'STEP 02 • MULTI-HUB',
      title: t.onboarding.slide2Title,
      subtitle: t.onboarding.slide2Sub,
      statLabel: 'GUWAHATI HUBS',
      statValue: '6 STORES',
    },
    {
      id: 'guarantee',
      kicker: 'STEP 03 • PROTECTION',
      title: t.onboarding.slide3Title,
      subtitle: t.onboarding.slide3Sub,
      statLabel: 'REFUND PROMISE',
      statValue: 'OTP SAFE',
    },
  ];

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<ViewToken> }) => {
      if (viewableItems[0]?.index !== null && viewableItems[0]?.index !== undefined) {
        setActiveIndex(viewableItems[0].index);
      }
    }
  ).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 55 }).current;

  const handleNext = () => {
    triggerLight();
    if (activeIndex < slides.length - 1) {
      listRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    } else {
      router.push('/(onboarding)/location');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.canvas }]}>
      <View style={styles.topBar}>
        <FhLogo variant="horizontal" size={32} theme={state.theme} />
        <Pressable
          onPress={() => router.push('/(onboarding)/location')}
          hitSlop={10}
          style={[styles.skipBtn, { backgroundColor: colors.surfaceSunken, borderRadius: radii.pill }]}
        >
          <Text style={[styles.skipText, { color: colors.inkSecondary }]}>
            {t.onboarding.skip}
          </Text>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewConfig}
        renderItem={({ item, index }) => {
          const Illustration = SLIDE_ILLUSTRATIONS[index];
          return (
            <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
              <View style={styles.illustrationWrap}>
                <Illustration
                  forest={colors.forest}
                  leaf={colors.leaf}
                  vermilion={colors.vermilion}
                  soft={colors.forestSoft}
                />
              </View>

              <View
                style={[
                  styles.statPill,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radii.pill,
                  },
                ]}
              >
                <Text style={[styles.statLabel, { color: colors.inkMuted }]}>
                  {item.statLabel}
                </Text>
                <Text style={[styles.statValue, { color: colors.forest }]}>
                  {item.statValue}
                </Text>
              </View>

              <Text style={[styles.kicker, { color: colors.vermilion }]}>
                {item.kicker}
              </Text>
              <Text style={[styles.title, { color: colors.ink }]}>{item.title}</Text>
              <Text style={[styles.subtitle, { color: colors.inkMuted }]}>
                {item.subtitle}
              </Text>
            </View>
          );
        }}
      />

      <View style={styles.bottomArea}>
        <View style={styles.dots}>
          {slides.map((s, idx) => {
            const active = idx === activeIndex;
            return (
              <View
                key={s.id}
                style={[
                  styles.dot,
                  {
                    width: active ? 26 : 8,
                    backgroundColor: active ? colors.forest : colors.borderStrong,
                    borderRadius: radii.pill,
                  },
                ]}
              />
            );
          })}
        </View>

        <FhButton
          label={activeIndex === slides.length - 1 ? 'Choose Delivery Hub' : t.onboarding.next}
          onPress={handleNext}
          variant="primary"
          size="lg"
          iconRight="arrow-right"
          fullWidth
        />

        <Pressable
          onPress={() => router.push('/(auth)/login')}
          style={styles.loginLink}
        >
          <Text style={[styles.loginText, { color: colors.inkMuted }]}>
            Already have an account?{' '}
            <Text style={{ color: colors.forest, fontWeight: '700' }}>Sign In</Text>
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
  },
  skipBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  skipText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  slide: {
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  illustrationWrap: {
    marginBottom: 8,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  statLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
  },
  statValue: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
    fontWeight: '800',
  },
  kicker: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 6,
  },
  title: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: nativeFonts.body,
    fontSize: 14.5,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 330,
  },
  bottomArea: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    gap: 16,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  dot: {
    height: 7,
  },
  loginLink: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  loginText: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
  },
});
