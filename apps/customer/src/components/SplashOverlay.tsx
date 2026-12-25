import { LogoMark, type } from '@freshlyhub/ui-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

/**
 * Continues the native splash: the mark settles in, the name rises under it,
 * then the green sheet lifts away to reveal the app. The one staged moment of motion in the app.
 */
export function SplashOverlay() {
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const mark = useSharedValue(reduced ? 1 : 0.82);
  const name = useSharedValue(0);
  const sheet = useSharedValue(1);

  useEffect(() => {
    mark.set(withSpring(1, { damping: 12, stiffness: 140 }));
    name.set(withDelay(180, withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) })));
    sheet.set(
      withDelay(
        reduced ? 500 : 1050,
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
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#0C8346', alignItems: 'center', justifyContent: 'center' }, sheetStyle]}>
      <Animated.View style={markStyle}>
        <LogoMark size={120} color="#FFFFFF" />
      </Animated.View>
      <Animated.View style={nameStyle}>
        <Text style={[type('displayXl'), { color: '#FFFFFF', fontSize: 30, lineHeight: 38, marginTop: 6 }]}>FreshlyHub</Text>
      </Animated.View>
    </Animated.View>
  );
}
