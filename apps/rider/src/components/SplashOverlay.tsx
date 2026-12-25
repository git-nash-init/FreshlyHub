import { LogoMark, type } from '@freshlyhub/ui-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

/** Brand colours of the partner app icon: ink ground, bright Tea Leaf mark. Fixed, because the splash shows before any theme. */
export const SPLASH_INK = '#1F2421';
const SPLASH_MARK = '#34C27A';

/**
 * Continues the native splash: the mark settles in, the name rises under it,
 * then the ink sheet lifts away to reveal the app. The one staged moment of motion in the app.
 */
export function SplashOverlay() {
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const mark = useSharedValue(reduced ? 1 : 0.82);
  const name = useSharedValue(reduced ? 1 : 0);
  const sheet = useSharedValue(1);

  useEffect(() => {
    if (!reduced) {
      mark.set(withSpring(1, { damping: 12, stiffness: 140 }));
      name.set(withDelay(180, withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) })));
    }
    sheet.set(
      withDelay(
        reduced ? 600 : 1100,
        withTiming(0, { duration: 280, easing: Easing.in(Easing.quad) }, (finished) => {
          if (finished) runOnJS(setDone)(true);
        }),
      ),
    );
  }, [mark, name, sheet, reduced]);

  const sheetStyle = useAnimatedStyle(() => ({ opacity: sheet.get() }));
  const markStyle = useAnimatedStyle(() => ({ transform: [{ scale: mark.get() }] }));
  const nameStyle = useAnimatedStyle(() => ({ opacity: name.get(), transform: [{ translateY: (1 - name.get()) * 10 }] }));

  if (done) return null;
  return (
    <Animated.View pointerEvents="none" accessibilityLabel="FreshlyHub Partner" style={[StyleSheet.absoluteFill, { backgroundColor: SPLASH_INK, alignItems: 'center', justifyContent: 'center' }, sheetStyle]}>
      <Animated.View style={markStyle}>
        <LogoMark size={120} color={SPLASH_MARK} />
      </Animated.View>
      <Animated.View style={[nameStyle, { alignItems: 'center' }]}>
        <Text style={[type('displayXl'), { color: '#FFFFFF', fontSize: 30, lineHeight: 38, marginTop: 6 }]}>FreshlyHub</Text>
        <Text style={[type('titleMd'), { color: SPLASH_MARK, marginTop: 2 }]}>Partner</Text>
      </Animated.View>
    </Animated.View>
  );
}
