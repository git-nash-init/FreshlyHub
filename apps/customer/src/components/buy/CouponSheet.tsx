import { COUPONS, checkCoupon, formatDate, formatPrice, useCartBill, useCartStore, useOrderStore, type Coupon } from '@freshlyhub/core';
import { Badge, Button, Input, Row, Sheet, Tap, Text, haptic, radius, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useState } from 'react';
import { View } from 'react-native';

/** Enter a code or pick an offer. Each offer says whether it works on this cart and, if not, what would make it work. */
export function CouponSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const toast = useToast();
  const bill = useCartBill();
  const applied = useCartStore((s) => s.couponCode);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);
  const isFirstOrder = useOrderStore((s) => s.orders.length === 0);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();

  const close = () => {
    setError(undefined);
    onClose();
  };

  const apply = (raw: string) => {
    const entered = raw.trim().toUpperCase();
    if (!entered) return setError('Enter a coupon code.');
    const result = applyCoupon(entered);
    if (!result.ok) {
      haptic('error');
      return setError(result.reason);
    }
    haptic('success');
    setCode('');
    close();
    toast(result.freeDelivery ? `${entered} applied. Delivery is free on this order.` : `${entered} applied. You save ${formatPrice(result.discount)}.`, { tone: 'success' });
  };

  const remove = (coupon: Coupon) => {
    removeCoupon();
    toast(`${coupon.code} removed.`);
    close();
  };

  return (
    <Sheet visible={visible} onClose={close} title="Coupons">
      <Row gap="sm" align="flex-start">
        <View style={{ flex: 1 }}>
          <Input
            label="Coupon code"
            value={code}
            onChangeText={(v) => {
              setCode(v.toUpperCase().replace(/\s/g, ''));
              if (error) setError(undefined);
            }}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={16}
            returnKeyType="done"
            onSubmitEditing={() => apply(code)}
            error={error}
          />
        </View>
        <Button title="Apply" onPress={() => apply(code)} block={false} disabled={!code} style={{ height: 56 }} />
      </Row>

      <Text variant="titleSm" color="muted" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>
        Available offers
      </Text>
      <View style={{ gap: spacing.md }}>
        {COUPONS.map((coupon) => {
          const check = checkCoupon(coupon, bill.itemTotal, { isFirstOrder });
          const isApplied = applied === coupon.code;
          return (
            <View key={coupon.code} style={{ borderWidth: 1, borderColor: isApplied ? colors.ink : colors.hairline, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm }}>
              <Row gap="sm" justify="space-between">
                <View style={{ backgroundColor: '#FFC83D', borderRadius: radius.xs + 2, paddingHorizontal: spacing.sm, paddingVertical: 4 }}>
                  <Text variant="titleSm" style={{ color: '#3D2C00', letterSpacing: 0.4 }}>
                    {coupon.code}
                  </Text>
                </View>
                {isApplied && check.ok ? <Badge label="Applied" tone="success" icon="Check" /> : null}
              </Row>
              <View style={{ gap: 2 }}>
                <Text variant="titleMd">{coupon.title}</Text>
                <Text variant="bodySm" color="body">
                  {coupon.description}
                </Text>
                <Text variant="captionSm" color="muted">
                  Valid till {formatDate(`${coupon.expiresAt}T00:00:00`)}
                </Text>
              </View>
              {check.ok ? (
                <Row justify="space-between" gap="md">
                  <Text variant="caption" color="primary" style={{ flex: 1, fontVariant: ['tabular-nums'] }}>
                    {check.freeDelivery ? 'Waives the delivery fee' : `Saves ${formatPrice(check.discount)} on this cart`}
                  </Text>
                  {isApplied ? (
                    <Tap onPress={() => remove(coupon)} label={`Remove coupon ${coupon.code}`} hitSlop={12} style={{ paddingVertical: spacing.xs }}>
                      <Text variant="titleSm" color="error">
                        Remove
                      </Text>
                    </Tap>
                  ) : (
                    <Button title="Apply" size="sm" variant="secondary" onPress={() => apply(coupon.code)} />
                  )}
                </Row>
              ) : (
                <Text variant="caption" style={{ color: colors.warning }}>
                  {check.reason}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </Sheet>
  );
}
