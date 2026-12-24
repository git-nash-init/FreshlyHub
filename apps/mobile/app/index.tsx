import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FhLogo, FhIcon } from '@/components';
import { useFreshly, nativeFonts } from '@/hooks';

const MAINTENANCE_MODE = false;

export default function SplashScreen() {
  const router = useRouter();
  const { state, colors, radii, activeHub } = useFreshly();

  const scaleAnim = useRef(new Animated.Value(0.84)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;
  const routedRef = useRef(false);

  const navigateNext = (target?: '/(tabs)' | '/(onboarding)/welcome' | '/maintenance') => {
    if (routedRef.current) return;
    routedRef.current = true;
    if (target) {
      router.replace(target);
      return;
    }
    if (MAINTENANCE_MODE) {
      router.replace('/maintenance');
    } else if (state.onboardingCompleted) {
      router.replace('/(tabs)');
    } else {
      router.replace('/(onboarding)/welcome');
    }
  };

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        speed: 14,
        bounciness: 8,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 520,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 560,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      navigateNext();
    }, 1550);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.canvas }]}>
      <View style={styles.center}>
        <Animated.View
          style={{
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }],
          }}
        >
          <FhLogo
            variant="stacked"
            size={84}
            theme={state.theme}
            withTagline
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.hubBadge,
            {
              backgroundColor: colors.forestSoft,
              borderColor: colors.forestBorder,
              borderRadius: radii.pill,
              opacity: opacityAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <FhIcon name="clock-eta" size={14} color={colors.forest} />
          <Text style={[styles.hubBadgeText, { color: colors.forest }]}>
            {activeHub.area} hub ready in {activeHub.etaMins} mins
          </Text>
        </Animated.View>
      </View>

      <Animated.View style={[styles.footer, { opacity: opacityAnim }]}>
        <Text style={[styles.caption, { color: colors.inkMuted }]}>
          Morning harvest from Guwahati local hubs
        </Text>
        <View style={styles.quickRow}>
          <Pressable onPress={() => navigateNext('/(onboarding)/welcome')}>
            <Text style={[styles.linkText, { color: colors.inkSecondary }]}>
              Tour App
            </Text>
          </Pressable>
          <Text style={{ color: colors.borderStrong }}>•</Text>
          <Pressable onPress={() => navigateNext('/(tabs)')}>
            <Text style={[styles.linkText, { color: colors.forest }]}>
              Enter Storefront
            </Text>
          </Pressable>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  hubBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  hubBadgeText: {
    fontFamily: nativeFonts.mono,
    fontSize: 12,
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
    gap: 10,
    paddingBottom: 8,
  },
  caption: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  linkText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
  },
});
