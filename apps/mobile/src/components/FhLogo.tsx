import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path } from 'react-native-svg';
import { BRAND_COLORS, LOGO_MARK_PATHS } from '@freshlyhub/icons';
import type { LogoTheme } from '@freshlyhub/icons';
import { nativeFonts } from '../hooks/useFreshly';

export interface FhLogoProps {
  variant?: 'mark' | 'horizontal' | 'stacked';
  theme?: LogoTheme;
  size?: number;
  withTagline?: boolean;
  onDarkSurface?: boolean;
}

/**
 * Native FreshlyHub 2.0 geometric leaf-pin emblem & wordmark.
 */
export const FhLogo: React.FC<FhLogoProps> = ({
  variant = 'horizontal',
  theme = 'light',
  size = 40,
  withTagline = false,
  onDarkSurface = false,
}) => {
  const palette = BRAND_COLORS[theme];
  const leafColor = onDarkSurface ? '#F7F6F0' : palette.leaf;
  const foldColor = onDarkSurface ? '#CFE1D6' : palette.leafAccent;
  const ribbonColor = onDarkSurface ? '#0B4631' : palette.ribbon;
  const wordmarkPrimary = onDarkSurface ? '#F7F6F0' : palette.wordmarkPrimary;
  const wordmarkAccent = onDarkSurface ? '#7AD6A0' : palette.wordmarkAccent;
  const taglineColor = onDarkSurface ? '#C8CFC5' : palette.tagline;
  const clipId = `fh-native-clip-${theme}-${onDarkSurface ? 'inv' : 'std'}-${size}`;

  const mark = (
    <Svg width={size} height={size} viewBox={LOGO_MARK_PATHS.viewBox} fill="none">
      <Defs>
        <ClipPath id={clipId}>
          <Path d={LOGO_MARK_PATHS.pinBody} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${clipId})`}>
        <Path d={LOGO_MARK_PATHS.pinBody} fill={leafColor} />
        <Path d={LOGO_MARK_PATHS.leafFold} fill={foldColor} />
        <Path d={LOGO_MARK_PATHS.speedRibbon} fill={ribbonColor} />
        <Circle
          cx={LOGO_MARK_PATHS.hubDot.cx}
          cy={LOGO_MARK_PATHS.hubDot.cy}
          r={LOGO_MARK_PATHS.hubDot.r}
          fill={palette.dot}
        />
      </G>
    </Svg>
  );

  if (variant === 'mark') {
    return mark;
  }

  if (variant === 'stacked') {
    return (
      <View style={styles.stacked}>
        {mark}
        <Text
          style={[
            styles.wordmark,
            {
              color: wordmarkPrimary,
              fontSize: Math.max(20, Math.round(size * 0.44)),
              marginTop: 10,
            },
          ]}
        >
          Freshly
          <Text style={{ color: wordmarkAccent }}>Hub</Text>
        </Text>
        {withTagline && (
          <Text style={[styles.tagline, { color: taglineColor, marginTop: 4 }]}>
            NEIGHBORHOOD FRESH
          </Text>
        )}
      </View>
    );
  }

  return (
    <View style={styles.horizontal}>
      {mark}
      <View style={styles.wordmarkWrap}>
        <Text
          style={[
            styles.wordmark,
            {
              color: wordmarkPrimary,
              fontSize: Math.max(18, Math.round(size * 0.56)),
            },
          ]}
        >
          Freshly
          <Text style={{ color: wordmarkAccent }}>Hub</Text>
        </Text>
        {withTagline && (
          <Text style={[styles.tagline, { color: taglineColor }]}>
            FRESH AT YOUR DOOR
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  horizontal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stacked: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmarkWrap: {
    justifyContent: 'center',
  },
  wordmark: {
    fontFamily: nativeFonts.displayBold,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  tagline: {
    fontFamily: nativeFonts.body,
    fontSize: 9.5,
    fontWeight: '600',
    letterSpacing: 1.4,
    marginTop: 1,
  },
});
