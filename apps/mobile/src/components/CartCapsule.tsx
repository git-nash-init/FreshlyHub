import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFreshly, useSafeHaptics, nativeFonts } from '../hooks/useFreshly';
import { FhIcon } from './FhIcon';

export interface CartCapsuleProps {
  bottomOffset?: number;
}

/**
 * Floating Deep Botanical Forest (#0B4631) Cart Capsule hovering above the tab bar.
 * Shows live item count, savings badge, mono total, and navigates straight to /cart.
 */
export const CartCapsule: React.FC<CartCapsuleProps> = ({ bottomOffset = 12 }) => {
  const router = useRouter();
  const { bill, colors, isDark, radii, formatPrice } = useFreshly();
  const { triggerLight } = useSafeHaptics();

  const slideAnim = useRef(new Animated.Value(bill.itemCount > 0 ? 0 : 80)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: bill.itemCount > 0 ? 0 : 90,
      speed: 22,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }, [bill.itemCount, slideAnim]);

  if (bill.itemCount <= 0) {
    return null;
  }

  const capsuleBg = isDark ? '#18543A' : '#0B4631';
  const itemLabel = bill.itemCount === 1 ? '1 item' : `${bill.itemCount} items`;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          bottom: bottomOffset,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Pressable
        onPress={() => {
          triggerLight();
          router.push('/cart');
        }}
        accessibilityRole="button"
        accessibilityLabel={`Open basket, ${itemLabel}, total ${formatPrice(bill.grandTotal)}`}
        style={({ pressed }) => [
          styles.capsule,
          {
            backgroundColor: capsuleBg,
            borderRadius: radii.pill,
            borderColor: isDark ? '#2E7D57' : 'rgba(247, 246, 240, 0.14)',
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}
      >
        <View style={styles.left}>
          <View style={[styles.countBadge, { backgroundColor: '#F7F6F0', borderRadius: radii.pill }]}>
            <FhIcon name="bag" size={14} color="#0B4631" />
            <Text style={styles.countText}>{bill.itemCount}</Text>
          </View>
          <View>
            <View style={styles.topLine}>
              <Text style={styles.total}>{formatPrice(bill.grandTotal)}</Text>
              <Text style={styles.sep}>•</Text>
              <Text style={styles.items}>{itemLabel}</Text>
            </View>
            {bill.totalSavings > 0 ? (
              <Text style={styles.savings}>
                Saving {formatPrice(bill.totalSavings)} on this basket
              </Text>
            ) : (
              <Text style={styles.savings}>
                {bill.hasFreeDelivery
                  ? 'Free express delivery unlocked'
                  : `Add ${formatPrice(bill.amountToFreeDelivery)} for free delivery`}
              </Text>
            )}
          </View>
        </View>

        <View style={[styles.ctaPill, { backgroundColor: colors.vermilion, borderRadius: radii.pill }]}>
          <Text style={styles.ctaText}>View Basket</Text>
          <FhIcon name="arrow-right" size={14} color="#FDFCF9" strokeWidth={2.2} />
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 50,
  },
  capsule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    paddingLeft: 10,
    paddingRight: 9,
    borderWidth: 1,
    shadowColor: '#0B4631',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 8,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  countText: {
    fontFamily: nativeFonts.mono,
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0B4631',
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  total: {
    fontFamily: nativeFonts.mono,
    fontSize: 14.5,
    fontWeight: '800',
    color: '#F7F6F0',
  },
  sep: {
    color: 'rgba(247, 246, 240, 0.5)',
    fontSize: 12,
  },
  items: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: '#E3ECE6',
  },
  savings: {
    fontFamily: nativeFonts.body,
    fontSize: 10.5,
    color: '#9BE2B6',
    fontWeight: '600',
    marginTop: 1,
  },
  ctaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  ctaText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12,
    fontWeight: '700',
    color: '#FDFCF9',
  },
});
