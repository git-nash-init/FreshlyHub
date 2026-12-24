import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { IconName } from '@freshlyhub/icons';
import { validateCodChangeAmount } from '@freshlyhub/shared';
import type { Order, PaymentMethod } from '@freshlyhub/shared';
import {
  EmptyStateView,
  FhButton,
  FhIcon,
  InlineFieldError,
  UiStateOverlayBanner,
} from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

const PAYMENT_TILES: Array<{
  id: PaymentMethod;
  title: string;
  subtitle: string;
  icon: IconName;
}> = [
  { id: 'upi', title: 'UPI Instant', subtitle: 'GPay, PhonePe, Paytm, BHIM', icon: 'upi' },
  { id: 'razorpay', title: 'Razorpay', subtitle: 'Netbanking, Wallets, PayLater', icon: 'shield-check' },
  { id: 'card', title: 'Credit / Debit Card', subtitle: 'Visa, Mastercard, RuPay', icon: 'credit-card' },
  { id: 'wallet', title: 'FreshlyHub Wallet', subtitle: 'Zero fee instant checkout', icon: 'wallet' },
  { id: 'cod', title: 'Cash on Delivery', subtitle: 'Pay rider at doorstep', icon: 'cod-cash' },
  { id: 'offline', title: 'Offline QR / Bank', subtitle: 'IMPS, NEFT or Hub QR slip', icon: 'doc-legal' },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const { state, store, bill, activeHub, activeAddress, colors, radii, formatPrice } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billingAddressId, setBillingAddressId] = useState(activeAddress?.id ?? '');
  const [upiId, setUpiId] = useState('rohan@okaxis');
  const [codInput, setCodInput] = useState(state.codChangeFor ? String(state.codChangeFor) : '');
  const [offlineTxnId, setOfflineTxnId] = useState('');
  const [offlineNote, setOfflineNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  const handleCopyOrderId = async () => {
    if (!confirmedOrder) return;
    triggerLight();
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(confirmedOrder.orderNumber);
      } else {
        await Share.share({ message: confirmedOrder.orderNumber });
      }
    } catch {
      // Fallback visual feedback
    }
    setCopiedOrderId(true);
    setTimeout(() => setCopiedOrderId(false), 2000);
  };

  const handlePlaceOrder = () => {
    setErrorMsg(null);
    if (!activeAddress) {
      setErrorMsg('Select a delivery address before placing your order.');
      return;
    }
    if (state.selectedPaymentMethod === 'upi' && !upiId.includes('@')) {
      setErrorMsg('Enter a valid UPI ID containing @ (example: name@okaxis).');
      return;
    }
    if (state.selectedPaymentMethod === 'cod') {
      const parsed = codInput.trim() ? Number(codInput.replace(/\D/g, '')) : null;
      const check = validateCodChangeAmount(bill.grandTotal, parsed);
      if (!check.valid) {
        setErrorMsg(check.error ?? 'Check cash change amount.');
        return;
      }
      store.setCodChangeFor(parsed);
    }
    if (state.selectedPaymentMethod === 'offline' && offlineTxnId.trim().length < 6) {
      setErrorMsg('Enter the bank or QR transaction reference ID (at least 6 characters).');
      return;
    }
    if (state.selectedPaymentMethod === 'wallet' && state.walletBalance < bill.totalBeforeWallet) {
      setErrorMsg(
        `Wallet balance (${formatPrice(state.walletBalance)}) is lower than ${formatPrice(bill.totalBeforeWallet)}. Enable Wallet toggle or pick UPI.`
      );
      return;
    }

    setPlacing(true);
    setTimeout(() => {
      const res = store.placeOrder();
      setPlacing(false);
      if (res.ok && res.order) {
        triggerSuccess();
        setConfirmedOrder(res.order);
      } else {
        setErrorMsg(res.error ?? 'Could not place order. Please review your basket.');
      }
    }, 350);
  };

  // Order Confirmed Celebration View
  if (confirmedOrder) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]}>
        <ScrollView contentContainerStyle={styles.confirmScroll}>
          <View
            style={[
              styles.confirmCard,
              { backgroundColor: colors.surface, borderColor: colors.successBorder, borderRadius: radii.xl },
            ]}
          >
            <View style={[styles.confirmBadge, { backgroundColor: colors.successBg }]}>
              <FhIcon name="shield-check" size={38} color={colors.success} strokeWidth={2} />
            </View>
            <Text style={[styles.confirmEyebrow, { color: colors.leaf }]}>ORDER CONFIRMED</Text>
            <Text style={[styles.confirmTitle, { color: colors.ink }]}>
              Freshness is being packed
            </Text>
            <Text style={[styles.confirmSub, { color: colors.inkMuted }]}>
              {confirmedOrder.hubName} has queued your chilled basket. Estimated arrival is ~{activeHub.etaMins} minutes.
            </Text>

            <View
              style={[
                styles.orderIdBox,
                { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: radii.md },
              ]}
            >
              <View>
                <Text style={[styles.orderIdLabel, { color: colors.inkMuted }]}>ORDER NUMBER</Text>
                <Text style={[styles.orderIdCode, { color: colors.forest }]}>
                  {confirmedOrder.orderNumber}
                </Text>
              </View>
              <Pressable
                onPress={handleCopyOrderId}
                style={[
                  styles.copyBtn,
                  { backgroundColor: colors.forestSoft, borderColor: colors.forestBorder, borderRadius: radii.sm },
                ]}
              >
                <FhIcon name={copiedOrderId ? 'check' : 'copy'} size={14} color={colors.forest} />
                <Text style={[styles.copyText, { color: colors.forest }]}>
                  {copiedOrderId ? 'Copied' : 'Copy'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.confirmStats}>
              <View style={[styles.statTile, { backgroundColor: colors.surfaceRaised, borderRadius: radii.sm }]}>
                <Text style={[styles.statLabel, { color: colors.inkMuted }]}>HANDOVER OTP</Text>
                <Text style={[styles.statVal, { color: colors.vermilion }]}>{confirmedOrder.otpPin}</Text>
              </View>
              <View style={[styles.statTile, { backgroundColor: colors.surfaceRaised, borderRadius: radii.sm }]}>
                <Text style={[styles.statLabel, { color: colors.inkMuted }]}>AMOUNT</Text>
                <Text style={[styles.statVal, { color: colors.ink }]}>
                  {formatPrice(confirmedOrder.totalAmount)}
                </Text>
              </View>
            </View>

            <View style={styles.confirmActions}>
              <FhButton
                label="Track Order Live"
                icon="truck-rider"
                variant="primary"
                fullWidth
                onPress={() => router.replace(`/orders/${confirmedOrder.id}/track`)}
              />
              <FhButton
                label="Preview Invoice"
                icon="doc-legal"
                variant="secondary"
                fullWidth
                onPress={() => setInvoiceOpen(true)}
              />
              <FhButton
                label="Continue Shopping"
                variant="ghost"
                fullWidth
                onPress={() => router.replace('/(tabs)')}
              />
            </View>
          </View>
        </ScrollView>

        {/* Invoice Preview Modal */}
        <Modal
          visible={invoiceOpen}
          transparent
          animationType="slide"
          onRequestClose={() => setInvoiceOpen(false)}
        >
          <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={() => setInvoiceOpen(false)} />
            <View
              style={[
                styles.sheet,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderTopLeftRadius: radii.xl,
                  borderTopRightRadius: radii.xl,
                },
              ]}
            >
              <View style={styles.sheetHeader}>
                <Text style={[styles.sheetTitle, { color: colors.ink }]}>Tax Invoice Summary</Text>
                <Pressable onPress={() => setInvoiceOpen(false)} hitSlop={8}>
                  <FhIcon name="close" size={20} color={colors.inkSecondary} />
                </Pressable>
              </View>
              <Text style={[styles.invoiceMeta, { color: colors.inkMuted }]}>
                Invoice Ref: {confirmedOrder.orderNumber} | {confirmedOrder.hubName}
              </Text>
              <View style={[styles.invoiceBox, { backgroundColor: colors.surfaceRaised, borderRadius: radii.md }]}>
                {confirmedOrder.items.map((item) => (
                  <View key={`${item.productId}-${item.variantId}`} style={styles.invRow}>
                    <Text numberOfLines={1} style={[styles.invName, { color: colors.inkSecondary }]}>
                      {item.quantity}x {item.name}
                    </Text>
                    <Text style={[styles.invAmt, { color: colors.ink }]}>
                      {formatPrice(item.unitPrice * item.quantity)}
                    </Text>
                  </View>
                ))}
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.invRow}>
                  <Text style={[styles.invName, { color: colors.inkMuted }]}>Delivery & Handling</Text>
                  <Text style={[styles.invAmt, { color: colors.ink }]}>
                    {formatPrice(confirmedOrder.deliveryFee + confirmedOrder.handlingFee)}
                  </Text>
                </View>
                {confirmedOrder.couponDiscount > 0 && (
                  <View style={styles.invRow}>
                    <Text style={[styles.invName, { color: colors.leaf }]}>Coupon Discount</Text>
                    <Text style={[styles.invAmt, { color: colors.leaf }]}>
                      -{formatPrice(confirmedOrder.couponDiscount)}
                    </Text>
                  </View>
                )}
                <View style={styles.invRow}>
                  <Text style={[styles.invTotalKey, { color: colors.ink }]}>Total Paid / Due</Text>
                  <Text style={[styles.invTotalVal, { color: colors.ink }]}>
                    {formatPrice(confirmedOrder.totalAmount)}
                  </Text>
                </View>
              </View>
              <FhButton label="Close Invoice" variant="primary" fullWidth onPress={() => setInvoiceOpen(false)} />
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  if (bill.itemCount === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]}>
        <View style={styles.emptyWrap}>
          <EmptyStateView
            icon="bag"
            title="Nothing to check out yet"
            message="Add items to your basket first, then return here to complete payment."
            actionLabel="Browse Fresh Harvest"
            onAction={() => router.replace('/(tabs)')}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.canvas }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
          ]}
        >
          <FhIcon name="chevron-left" size={20} color={colors.ink} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Checkout & Payment</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            {bill.itemCount} items | ETA ~{activeHub.etaMins} mins
          </Text>
        </View>
        <Pressable
          onPress={() => {
            store.simulateSessionExpire({
              route: '/checkout',
              formValues: { upiId, offlineTxnId },
              note: 'Saved your UPI ID and payment draft safely.',
            });
          }}
          hitSlop={8}
        >
          <FhIcon name="lock" size={17} color={colors.inkMuted} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {state.uiStateOverride !== 'default' && <UiStateOverlayBanner />}

        {/* Address Review */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <View style={styles.cardHead}>
            <Text style={[styles.sectionTitle, { color: colors.ink }]}>Delivery Address</Text>
            <Pressable onPress={() => router.push('/addresses')} hitSlop={8}>
              <Text style={[styles.linkText, { color: colors.forest }]}>Change</Text>
            </Pressable>
          </View>
          {activeAddress ? (
            <View style={styles.addrBox}>
              <View style={[styles.addrIcon, { backgroundColor: colors.forestSoft }]}>
                <FhIcon name="location-pin" size={16} color={colors.forest} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.addrLabel, { color: colors.ink }]}>
                  {activeAddress.label.toUpperCase()} : {activeAddress.recipientName}
                </Text>
                <Text style={[styles.addrLine, { color: colors.inkSecondary }]}>
                  {activeAddress.line1}
                  {activeAddress.line2 ? `, ${activeAddress.line2}` : ''}
                </Text>
                <Text style={[styles.addrLine, { color: colors.inkMuted }]}>
                  {activeAddress.city}, {activeAddress.state} {activeAddress.pincode} | {activeAddress.phone}
                </Text>
              </View>
            </View>
          ) : (
            <FhButton label="Add Delivery Address" variant="secondary" onPress={() => router.push('/addresses')} />
          )}

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: colors.inkSecondary }]}>
              Billing address same as shipping
            </Text>
            <Switch
              value={sameAsShipping}
              onValueChange={setSameAsShipping}
              trackColor={{ true: colors.forest, false: colors.borderStrong }}
            />
          </View>

          {!sameAsShipping && (
            <View style={styles.billingList}>
              {state.addresses.map((addr) => {
                const active = billingAddressId === addr.id;
                return (
                  <Pressable
                    key={addr.id}
                    onPress={() => setBillingAddressId(addr.id)}
                    style={[
                      styles.billingChip,
                      {
                        backgroundColor: active ? colors.forestSoft : colors.surfaceRaised,
                        borderColor: active ? colors.forest : colors.border,
                        borderRadius: radii.sm,
                      },
                    ]}
                  >
                    <Text style={[styles.billingText, { color: active ? colors.forest : colors.ink }]}>
                      {addr.label.toUpperCase()} ({addr.pincode})
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Payment Method Tiles */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>Select Payment Method</Text>
          <View style={{ gap: 8 }}>
            {PAYMENT_TILES.map((tile) => {
              const selected = state.selectedPaymentMethod === tile.id;
              return (
                <Pressable
                  key={tile.id}
                  onPress={() => {
                    triggerLight();
                    setErrorMsg(null);
                    store.setPaymentMethod(tile.id);
                  }}
                  style={[
                    styles.payTile,
                    {
                      backgroundColor: selected ? colors.forestSoft : colors.surfaceRaised,
                      borderColor: selected ? colors.forest : colors.border,
                      borderRadius: radii.md,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.payIconBox,
                      { backgroundColor: selected ? colors.forest : colors.surface },
                    ]}
                  >
                    <FhIcon
                      name={tile.icon}
                      size={17}
                      color={selected ? colors.inkOnDark : colors.forest}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.payTitle, { color: colors.ink }]}>{tile.title}</Text>
                    <Text style={[styles.paySub, { color: colors.inkMuted }]}>
                      {tile.id === 'wallet'
                        ? `Balance: ${formatPrice(state.walletBalance)}`
                        : tile.subtitle}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.radioOuter,
                      { borderColor: selected ? colors.forest : colors.borderStrong },
                    ]}
                  >
                    {selected && <View style={[styles.radioInner, { backgroundColor: colors.forest }]} />}
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Conditional Payment Fields */}
          {state.selectedPaymentMethod === 'upi' && (
            <View style={styles.fieldBox}>
              <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>UPI ID</Text>
              <TextInput
                value={upiId}
                onChangeText={setUpiId}
                placeholder="name@okaxis"
                autoCapitalize="none"
                placeholderTextColor={colors.inkSubtle}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: colors.borderStrong,
                    color: colors.ink,
                    borderRadius: radii.sm,
                  },
                ]}
              />
            </View>
          )}

          {state.selectedPaymentMethod === 'cod' && (
            <View style={styles.fieldBox}>
              <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>
                BRING CHANGE FOR (OPTIONAL)
              </Text>
              <TextInput
                value={codInput}
                onChangeText={(txt) => setCodInput(txt.replace(/\D/g, ''))}
                placeholder={`Example: ${Math.ceil(bill.grandTotal / 500) * 500 || 500}`}
                keyboardType="number-pad"
                placeholderTextColor={colors.inkSubtle}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: colors.borderStrong,
                    color: colors.ink,
                    borderRadius: radii.sm,
                    fontFamily: nativeFonts.mono,
                  },
                ]}
              />
            </View>
          )}

          {state.selectedPaymentMethod === 'offline' && (
            <View style={[styles.fieldBox, { gap: 8 }]}>
              <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>
                BANK / HUB QR REFERENCE ID
              </Text>
              <TextInput
                value={offlineTxnId}
                onChangeText={setOfflineTxnId}
                placeholder="e.g. UTR202612240098"
                autoCapitalize="characters"
                placeholderTextColor={colors.inkSubtle}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: colors.borderStrong,
                    color: colors.ink,
                    borderRadius: radii.sm,
                    fontFamily: nativeFonts.mono,
                  },
                ]}
              />
              <TextInput
                value={offlineNote}
                onChangeText={setOfflineNote}
                placeholder="Optional note (bank name or transfer time)"
                placeholderTextColor={colors.inkSubtle}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: colors.borderStrong,
                    color: colors.ink,
                    borderRadius: radii.sm,
                  },
                ]}
              />
            </View>
          )}

          <InlineFieldError message={errorMsg} />
        </View>

        {/* Bill Summary Compact */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.borderStrong, borderRadius: radii.lg },
          ]}
        >
          <View style={styles.sumRow}>
            <Text style={[styles.sumKey, { color: colors.inkSecondary }]}>Basket subtotal</Text>
            <Text style={[styles.sumVal, { color: colors.ink }]}>{formatPrice(bill.subtotal)}</Text>
          </View>
          <View style={styles.sumRow}>
            <Text style={[styles.sumKey, { color: colors.inkSecondary }]}>Delivery & handling</Text>
            <Text style={[styles.sumVal, { color: colors.ink }]}>
              {formatPrice(bill.deliveryFee + bill.handlingFee)}
            </Text>
          </View>
          {bill.couponDiscount > 0 && (
            <View style={styles.sumRow}>
              <Text style={[styles.sumKey, { color: colors.leaf }]}>Coupon ({bill.couponCode})</Text>
              <Text style={[styles.sumVal, { color: colors.leaf }]}>-{formatPrice(bill.couponDiscount)}</Text>
            </View>
          )}
          {bill.walletApplied > 0 && (
            <View style={styles.sumRow}>
              <Text style={[styles.sumKey, { color: colors.forest }]}>Wallet used</Text>
              <Text style={[styles.sumVal, { color: colors.forest }]}>-{formatPrice(bill.walletApplied)}</Text>
            </View>
          )}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.sumRow}>
            <Text style={[styles.sumTotalKey, { color: colors.ink }]}>Total Payable</Text>
            <Text style={[styles.sumTotalVal, { color: colors.ink }]}>{formatPrice(bill.grandTotal)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Place Order Footer */}
      <SafeAreaView
        edges={['bottom']}
        style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}
      >
        <FhButton
          label={`Place Order | ${formatPrice(bill.grandTotal)}`}
          iconRight="shield-check"
          variant="accent"
          size="lg"
          loading={placing}
          fullWidth
          onPress={handlePlaceOrder}
        />
      </SafeAreaView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 17,
    fontWeight: '800',
  },
  headerSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  emptyWrap: {
    padding: 16,
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 28,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '800',
  },
  linkText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  addrBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  addrIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addrLabel: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '800',
  },
  addrLine: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    lineHeight: 17,
  },
  divider: {
    height: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  billingList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  billingChip: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  billingText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  payTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    padding: 11,
  },
  payIconBox: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '800',
  },
  paySub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    marginTop: 1,
  },
  radioOuter: {
    width: 19,
    height: 19,
    borderRadius: 9.5,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  fieldBox: {
    marginTop: 4,
    gap: 5,
  },
  fieldLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  input: {
    borderWidth: 1,
    height: 44,
    paddingHorizontal: 12,
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
  },
  sumRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sumKey: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
  },
  sumVal: {
    fontFamily: nativeFonts.mono,
    fontSize: 13,
    fontWeight: '700',
  },
  sumTotalKey: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15.5,
    fontWeight: '800',
  },
  sumTotalVal: {
    fontFamily: nativeFonts.mono,
    fontSize: 18,
    fontWeight: '800',
  },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 6,
  },
  confirmScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 18,
  },
  confirmCard: {
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  confirmBadge: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmEyebrow: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  confirmTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  confirmSub: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  orderIdBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    padding: 12,
  },
  orderIdLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  orderIdCode: {
    fontFamily: nativeFonts.mono,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 2,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  copyText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12,
    fontWeight: '700',
  },
  confirmStats: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
  },
  statTile: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    gap: 3,
  },
  statLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  statVal: {
    fontFamily: nativeFonts.mono,
    fontSize: 18,
    fontWeight: '800',
  },
  confirmActions: {
    width: '100%',
    gap: 8,
    marginTop: 6,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 30,
    gap: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 17,
    fontWeight: '800',
  },
  invoiceMeta: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
  },
  invoiceBox: {
    padding: 12,
    gap: 8,
  },
  invRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  invName: {
    flex: 1,
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
  },
  invAmt: {
    fontFamily: nativeFonts.mono,
    fontSize: 12.5,
    fontWeight: '700',
  },
  invTotalKey: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '800',
  },
  invTotalVal: {
    fontFamily: nativeFonts.mono,
    fontSize: 15,
    fontWeight: '800',
  },
});
