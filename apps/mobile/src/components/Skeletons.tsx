import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import type { DimensionValue, StyleProp, ViewStyle } from 'react-native';
import { useFreshly } from '../hooks/useFreshly';

export interface SkeletonBlockProps {
  width?: DimensionValue;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({
  width = '100%',
  height,
  borderRadius = 8,
  style,
}) => {
  const { colors, isDark } = useFreshly();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 680,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 680,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: isDark ? colors.surfaceTint : colors.surfaceSunken,
          opacity,
        },
        style,
      ]}
    />
  );
};

export const ProductCardSkeleton: React.FC<{ width?: DimensionValue }> = ({ width = '48%' }) => {
  const { colors, radii } = useFreshly();
  return (
    <View
      style={[
        styles.card,
        {
          width,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radii.lg,
        },
      ]}
    >
      <SkeletonBlock height={116} borderRadius={radii.sm} />
      <View style={styles.gapSm} />
      <SkeletonBlock width="42%" height={12} borderRadius={4} />
      <View style={styles.gapXs} />
      <SkeletonBlock width="90%" height={15} borderRadius={4} />
      <View style={styles.gapXs} />
      <SkeletonBlock width="62%" height={14} borderRadius={4} />
      <View style={styles.gapMd} />
      <View style={styles.rowBetween}>
        <SkeletonBlock width="42%" height={18} borderRadius={5} />
        <SkeletonBlock width="38%" height={32} borderRadius={radii.sm} />
      </View>
    </View>
  );
};

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <View style={styles.grid}>
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </View>
  );
};

export const CategoryRailSkeleton: React.FC = () => {
  return (
    <View style={styles.rail}>
      {Array.from({ length: 5 }).map((_, idx) => (
        <View key={idx} style={styles.railItem}>
          <SkeletonBlock width={62} height={62} borderRadius={12} />
          <SkeletonBlock width={54} height={10} borderRadius={4} />
        </View>
      ))}
    </View>
  );
};

export const PdpSkeleton: React.FC = () => {
  const { radii } = useFreshly();
  return (
    <View style={styles.stackLg}>
      <SkeletonBlock height={280} borderRadius={radii.lg} />
      <SkeletonBlock width="36%" height={18} borderRadius={radii.pill} />
      <SkeletonBlock width="84%" height={26} borderRadius={6} />
      <SkeletonBlock width="62%" height={16} borderRadius={4} />
      <View style={styles.rowGap}>
        <SkeletonBlock width={86} height={44} borderRadius={radii.sm} />
        <SkeletonBlock width={86} height={44} borderRadius={radii.sm} />
        <SkeletonBlock width={86} height={44} borderRadius={radii.sm} />
      </View>
      <SkeletonBlock height={88} borderRadius={radii.md} />
    </View>
  );
};

export const CartSkeleton: React.FC = () => {
  const { radii } = useFreshly();
  return (
    <View style={styles.stackMd}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={styles.cartRow}>
          <SkeletonBlock width={64} height={64} borderRadius={radii.sm} />
          <View style={styles.flexOne}>
            <SkeletonBlock width="78%" height={15} borderRadius={4} />
            <View style={styles.gapXs} />
            <SkeletonBlock width="42%" height={12} borderRadius={4} />
            <View style={styles.gapSm} />
            <SkeletonBlock width="30%" height={16} borderRadius={4} />
          </View>
        </View>
      ))}
      <SkeletonBlock height={132} borderRadius={radii.md} />
    </View>
  );
};

export const TrackingSkeleton: React.FC = () => {
  const { radii } = useFreshly();
  return (
    <View style={styles.stackMd}>
      <SkeletonBlock height={180} borderRadius={radii.lg} />
      <SkeletonBlock height={76} borderRadius={radii.md} />
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={styles.rowGap}>
          <SkeletonBlock width={28} height={28} borderRadius={14} />
          <View style={styles.flexOne}>
            <SkeletonBlock width="58%" height={14} borderRadius={4} />
            <View style={styles.gapXs} />
            <SkeletonBlock width="84%" height={11} borderRadius={4} />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 10,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  rail: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 6,
  },
  railItem: {
    alignItems: 'center',
    gap: 6,
  },
  cartRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowGap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stackMd: {
    gap: 12,
  },
  stackLg: {
    gap: 14,
  },
  flexOne: {
    flex: 1,
  },
  gapXs: { height: 6 },
  gapSm: { height: 8 },
  gapMd: { height: 12 },
});
