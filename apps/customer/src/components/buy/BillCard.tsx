import { DEFAULT_SETTINGS, formatPrice, type Bill } from '@freshlyhub/core';
import { Card, Icon, Row, Text, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { View } from 'react-native';

interface LineProps {
  label: string;
  hint?: string;
  value: string;
  /** The amount before a waiver or discount, shown struck through. */
  was?: string;
  tone?: 'default' | 'success';
  bold?: boolean;
}

function Line({ label, hint, value, was, tone = 'default', bold }: LineProps) {
  return (
    <Row justify="space-between" align="flex-start" style={{ paddingVertical: 5 }} accessible accessibilityLabel={`${label}, ${value}${hint ? `, ${hint}` : ''}`}>
      <View style={{ flex: 1, paddingRight: spacing.md }}>
        <Text variant={bold ? 'titleMd' : 'bodySm'} color={bold ? 'ink' : 'body'}>
          {label}
        </Text>
        {hint ? (
          <Text variant="captionSm" color="muted">
            {hint}
          </Text>
        ) : null}
      </View>
      <Row gap="xs" align="baseline">
        {was ? (
          <Text variant="captionSm" color="muted" strike style={{ fontVariant: ['tabular-nums'] }}>
            {was}
          </Text>
        ) : null}
        <Text variant={bold ? 'titleMd' : 'bodySm'} color={tone === 'success' ? 'primary' : 'ink'} style={{ fontVariant: ['tabular-nums'] }}>
          {value}
        </Text>
      </Row>
    </Row>
  );
}

export interface BillCardProps {
  bill: Bill;
  couponCode?: string;
  title?: string;
  /** What the last line is called: "To pay" before the order, "Total paid" after. */
  totalLabel?: string;
}

/** Every charge on the order, one line each, ending in the amount due. */
export function BillCard({ bill, couponCode, title = 'Bill details', totalLabel = 'To pay' }: BillCardProps) {
  const { colors } = useTheme();
  const s = DEFAULT_SETTINGS;
  return (
    <Card>
      <Text variant="titleMd" accessibilityRole="header" style={{ marginBottom: spacing.xs }}>
        {title}
      </Text>
      <Line
        label={`Item total (${bill.itemCount} ${bill.itemCount === 1 ? 'item' : 'items'})`}
        hint={bill.productSavings > 0 ? `You save ${formatPrice(bill.productSavings)} on MRP` : undefined}
        was={bill.productSavings > 0 ? formatPrice(bill.mrpTotal) : undefined}
        value={formatPrice(bill.itemTotal)}
      />
      {bill.deliveryFeeWaived ? (
        <Line label="Delivery fee" hint={bill.itemTotal >= s.freeDeliveryAbove ? `Free on orders above ${formatPrice(s.freeDeliveryAbove)}` : 'Waived by your coupon'} was={formatPrice(s.deliveryFee)} value="Free" tone="success" />
      ) : (
        <Line label="Delivery fee" hint={`Free on orders above ${formatPrice(s.freeDeliveryAbove)}`} value={formatPrice(bill.deliveryFee)} />
      )}
      <Line label="Handling fee" value={formatPrice(bill.handlingFee)} />
      {bill.smallCartFee > 0 ? <Line label="Small-cart fee" hint={`Applies to orders under ${formatPrice(s.smallCartBelow)}`} value={formatPrice(bill.smallCartFee)} /> : null}
      {bill.couponDiscount > 0 ? <Line label={couponCode ? `Coupon ${couponCode}` : 'Coupon discount'} value={`\u2212 ${formatPrice(bill.couponDiscount)}`} tone="success" /> : null}
      {bill.tip > 0 ? <Line label="Tip for your delivery partner" value={formatPrice(bill.tip)} /> : null}
      {bill.walletUsed > 0 ? <Line label="Paid from wallet balance" value={`\u2212 ${formatPrice(bill.walletUsed)}`} tone="success" /> : null}
      <View style={{ height: 1, backgroundColor: colors.hairline, marginVertical: spacing.sm }} />
      <Line label={totalLabel} value={formatPrice(bill.total)} bold />
    </Card>
  );
}

/** The one line that sums up what the customer saved. Hidden when there is nothing to report. */
export function SavingsStrip({ amount }: { amount: number }) {
  const { colors } = useTheme();
  if (amount <= 0) return null;
  return (
    <Row gap="sm" style={{ backgroundColor: colors.primaryTint, borderRadius: radius.sm, paddingVertical: spacing.sm + 2, paddingHorizontal: spacing.md }}>
      <Icon name="Tag" size={18} color={colors.primary} weight="fill" />
      <Text variant="caption" color="primary" style={{ flex: 1, fontVariant: ['tabular-nums'] }}>
        You save {formatPrice(amount)} on this order
      </Text>
    </Row>
  );
}
