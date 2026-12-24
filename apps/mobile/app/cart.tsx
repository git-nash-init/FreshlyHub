import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  COUPONS,
  DELIVERY_SLOTS,
  validateCodChangeAmount,
} from '@freshlyhub/shared';
import {
  CartSkeleton,
  EmptyStateView,
  FhButton,
  FhIcon,
  InlineFieldError,
  ProductCard,
  UiStateOverlayBanner,
} from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

const INSTRUCTION_CHIPS = [
  'Leave at security gate',
  'Avoid ringing doorbell',
  'Call on arrival',
  'Keep fish bag chilled separately',
];

export default function CartScreen() {
  const router = useRouter();
  const { state, store, bill, colors, radii, formatPrice } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [codInput, setCodInput] = useState(
    state.codChangeFor ? String(state.codChangeFor) : ''
  );

  const addons = useMemo(() => {
    const inCart = new Set(state.cart.map((c) => c.productId));
    return state.products
      .filter((p) => !inCart.has(p.id) && p.stock > 0 && p.price <= 160)
      .slice(0, 6);
  }, [state.products, state.cart]);

  const progressPct = Math.min(
    100,
    Math.round((bill.subtotal / Math.max(1, bill.freeDeliveryThreshold)) * 100)
  );

  const codValidation = useMemo(() => {
    if (!codInput.trim()) return { valid: true };
    const parsed = Number(codInput.replace(/\D/g, ''));
    if (!Number.isFinite(parsed) || parsed === 0) return { valid: true };
    return validateCodChangeAmount(bill.grandTotal, parsed);
  }, [codInput, bill.grandTotal]);

  const handleApplyCouponCode = (code: string) => {
    const res = store.applyCoupon(code);
    if (res.ok) {
      triggerSuccess();
      setCouponFeedback(null);
      setCouponInput('');
      setCouponModalOpen(false);
    } else {
      setCouponFeedback(res.message);
    }
  };

  const handleCodChange = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    setCodInput(digits);
    store.setCodChangeFor(digits ? Number(digits) : null);
  };

  const isLoading = state.uiStateOverride === 'loading';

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
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Your Basket</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            {bill.itemCount} {bill.itemCount === 1 ? 'item' : 'items'} across {bill.groupedByHub.length}{' '}
            {bill.groupedByHub.length === 1 ? 'hub' : 'hubs'}
          </Text>
        </View>
        {bill.itemCount > 0 && (
          <Pressable
            onPress={() => {
              triggerLight();
              store.clearCart();
            }}
            hitSlop={8}
          >
            <Text style={[styles.clearText, { color: colors.danger }]}>Clear</Text>
          </Pressable>
        )}
      </View>

      {isLoading ? (
        <View style={{ padding: 14 }}>
          <CartSkeleton />
        </View>
      ) : bill.itemCount === 0 ? (
        <ScrollView contentContainerStyle={styles.emptyWrap}>
          {state.uiStateOverride !== 'default' && <UiStateOverlayBanner />}
          <EmptyStateView
            icon="bag"
            title="Your harvest basket is empty"
            message="Add fresh Guwahati vegetables, river fish, or morning dairy for delivery in 12 to 18 minutes."
            actionLabel="Explore Fresh Harvest"
            onAction={() => router.replace('/(tabs)')}
          />
        </ScrollView>
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {state.uiStateOverride !== 'default' && <UiStateOverlayBanner />}

            {/* Free Delivery Progress Bar */}
            <View
              style={[
                styles.card,
                {
                  backgroundColor: bill.hasFreeDelivery ? colors.successBg : colors.surface,
                  borderColor: bill.hasFreeDelivery ? colors.successBorder : colors.border,
                  borderRadius: radii.md,
                },
              ]}
            >
              <View style={styles.progressHead}>
                <FhIcon
                  name={bill.hasFreeDelivery ? 'shield-check' : 'truck-rider'}
                  size={16}
                  color={bill.hasFreeDelivery ? colors.success : colors.forest}
                />
                <Text style={[styles.progressText, { color: colors.ink }]}>
                  {bill.hasFreeDelivery
                    ? 'Free express delivery unlocked on this basket'
                    : `Add ${formatPrice(bill.amountToFreeDelivery)} more to unlock free delivery`}
                </Text>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: colors.surfaceSunken }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${progressPct}%`,
                      backgroundColor: bill.hasFreeDelivery ? colors.success : colors.forest,
                    },
                  ]}
                />
              </View>
            </View>

            {/* Multi-Hub Grouped Cart Items */}
            {bill.groupedByHub.map((group) => (
              <View
                key={group.hub.id}
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
                ]}
              >
                <View style={[styles.hubHead, { borderBottomColor: colors.border }]}>
                  <View style={[styles.hubIcon, { backgroundColor: group.hub.fallbackColor }]}>
                    <FhIcon name="store-hub" size={14} color="#FDFCF9" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.hubName, { color: colors.ink }]}>{group.hub.name}</Text>
                    <Text style={[styles.hubMeta, { color: colors.inkMuted }]}>
                      Arrives in ~{group.hub.etaMins} mins • Subtotal {formatPrice(group.hubSubtotal)}
                    </Text>
                  </View>
                </View>

                {group.items.map((row) => (
                  <View key={row.item.key} style={[styles.cartItem, { borderBottomColor: colors.border }]}>
                    <Pressable
                      onPress={() => router.push(`/product/${row.product.id}`)}
                      style={[styles.itemThumb, { backgroundColor: row.product.fallbackColor }]}
                    >
                      <FhIcon
                        name={row.product.productType === 'digital' ? 'doc-legal' : 'leaf'}
                        size={18}
                        color="#141A16"
                      />
                    </Pressable>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text numberOfLines={2} style={[styles.itemName, { color: colors.ink }]}>
                        {row.product.name}
                      </Text>
                      <Text style={[styles.itemUnit, { color: colors.inkMuted }]}>
                        {row.variant.label} ({row.variant.unitWeight})
                      </Text>
                      <View style={styles.itemPriceRow}>
                        <Text style={[styles.itemPrice, { color: colors.ink }]}>
                          {formatPrice(row.lineTotal)}
                        </Text>
                        {row.lineMrpTotal > row.lineTotal && (
                          <Text style={[styles.itemMrp, { color: colors.inkSubtle }]}>
                            {formatPrice(row.lineMrpTotal)}
                          </Text>
                        )}
                      </View>
                    </View>

                    <View style={styles.itemActions}>
                      <View style={[styles.stepper, { backgroundColor: colors.forest, borderRadius: radii.sm }]}>
                        <Pressable
                          onPress={() => {
                            triggerLight();
                            store.decrementCartItem(row.product.id, row.variant.id);
                          }}
                          style={styles.stepTouch}
                        >
                          <FhIcon name="minus" size={13} color={colors.inkOnDark} strokeWidth={2.4} />
                        </Pressable>
                        <Text style={[styles.qtyText, { color: colors.inkOnDark }]}>{row.item.quantity}</Text>
                        <Pressable
                          onPress={() => {
                            triggerLight();
                            store.addToCart(row.product.id, row.variant.id, 1);
                          }}
                          style={styles.stepTouch}
                        >
                          <FhIcon name="plus" size={13} color={colors.inkOnDark} strokeWidth={2.4} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ))}

            {/* Last-Minute Add-ons Rail */}
            {addons.length > 0 && (
              <View style={styles.railSection}>
                <Text style={[styles.sectionTitle, { color: colors.ink }]}>Last-Minute Add-ons</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                  {addons.map((item) => (
                    <ProductCard key={item.id} product={item} width={146} compact />
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Coupon Picker Trigger */}
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
              ]}
            >
              <Pressable
                onPress={() => {
                  triggerLight();
                  setCouponFeedback(null);
                  setCouponModalOpen(true);
                }}
                style={styles.couponTrigger}
              >
                <View style={[styles.couponIcon, { backgroundColor: colors.vermilionSoft, borderRadius: radii.sm }]}>
                  <FhIcon name="tag-coupon" size={18} color={colors.vermilion} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.couponTitle, { color: colors.ink }]}>
                    {bill.couponCode ? `Applied: ${bill.couponCode}` : 'Apply Coupon or Offer'}
                  </Text>
                  <Text style={[styles.couponSub, { color: bill.couponError ? colors.danger : colors.inkMuted }]}>
                    {bill.couponError
                      ? bill.couponError
                      : bill.couponDiscount > 0
                      ? `Saving ${formatPrice(bill.couponDiscount)} on this order`
                      : `${COUPONS.length} codes available (FRESH50, FIRSTORDER, FREEDEL)`}
                  </Text>
                </View>
                {bill.couponCode ? (
                  <Pressable
                    onPress={() => {
                      triggerLight();
                      store.removeCoupon();
                    }}
                    hitSlop={8}
                  >
                    <Text style={[styles.removeCoupon, { color: colors.danger }]}>Remove</Text>
                  </Pressable>
                ) : (
                  <FhIcon name="chevron-right" size={18} color={colors.inkMuted} />
                )}
              </Pressable>
            </View>

            {/* Delivery Slot Selector */}
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.ink }]}>Delivery Slot</Text>
              <View style={{ gap: 8 }}>
                {DELIVERY_SLOTS.map((slot) => {
                  const active = state.selectedDeliverySlotId === slot.id;
                  return (
                    <Pressable
                      key={slot.id}
                      onPress={() => {
                        triggerLight();
                        store.setDeliverySlot(slot.id);
                      }}
                      style={[
                        styles.slotRow,
                        {
                          backgroundColor: active ? colors.forestSoft : colors.surfaceRaised,
                          borderColor: active ? colors.forest : colors.border,
                          borderRadius: radii.sm,
                        },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <View style={styles.slotTop}>
                          <Text style={[styles.slotLabel, { color: active ? colors.forest : colors.ink }]}>
                            {slot.label}
                          </Text>
                          <View style={[styles.slotBadge, { backgroundColor: active ? colors.forest : colors.surfaceSunken }]}>
                            <Text style={[styles.slotBadgeText, { color: active ? colors.inkOnDark : colors.inkSecondary }]}>
                              {slot.etaBadge}
                            </Text>
                          </View>
                        </View>
                        <Text style={[styles.slotWindow, { color: colors.inkMuted }]}>{slot.window}</Text>
                      </View>
                      <Text style={[styles.slotFee, { color: colors.ink }]}>
                        {slot.fee === 0 || bill.subtotal >= bill.freeDeliveryThreshold
                          ? 'FREE'
                          : formatPrice(slot.fee)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Delivery Instructions Chips */}
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.ink }]}>Delivery Instructions</Text>
              <View style={styles.chipWrap}>
                {INSTRUCTION_CHIPS.map((chip) => {
                  const active = state.deliveryInstructions === chip;
                  return (
                    <Pressable
                      key={chip}
                      onPress={() => {
                        triggerLight();
                        store.setDeliveryInstructions(active ? '' : chip);
                      }}
                      style={[
                        styles.instrChip,
                        {
                          backgroundColor: active ? colors.forestSoft : colors.surfaceRaised,
                          borderColor: active ? colors.forest : colors.border,
                          borderRadius: radii.pill,
                        },
                      ]}
                    >
                      <Text style={[styles.instrText, { color: active ? colors.forest : colors.inkSecondary }]}>
                        {chip}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <TextInput
                value={state.deliveryInstructions}
                onChangeText={(txt) => store.setDeliveryInstructions(txt)}
                placeholder="Add custom doorstep instructions..."
                placeholderTextColor={colors.inkSubtle}
                style={[
                  styles.instrInput,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: colors.borderStrong,
                    color: colors.ink,
                    borderRadius: radii.sm,
                  },
                ]}
              />
            </View>

            {/* Wallet Toggle + COD Change Helper */}
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
              ]}
            >
              <View style={styles.walletRow}>
                <View style={styles.walletMeta}>
                  <FhIcon name="wallet" size={18} color={colors.forest} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.walletTitle, { color: colors.ink }]}>
                      Use FreshlyHub Wallet
                    </Text>
                    <Text style={[styles.walletSub, { color: colors.inkMuted }]}>
                      Available balance: {formatPrice(state.walletBalance)}
                    </Text>
                  </View>
                </View>
                <Switch
                  value={state.useWalletBalance}
                  onValueChange={(val) => {
                    triggerLight();
                    store.setUseWalletBalance(val);
                  }}
                  trackColor={{ true: colors.forest, false: colors.borderStrong }}
                />
              </View>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <View style={{ gap: 6 }}>
                <Text style={[styles.codLabel, { color: colors.inkSecondary }]}>
                  Paying Cash on Delivery? Bring change for (optional)
                </Text>
                <TextInput
                  value={codInput}
                  onChangeText={handleCodChange}
                  placeholder={`Example: ${Math.ceil(bill.grandTotal / 500) * 500 || 500}`}
                  keyboardType="number-pad"
                  placeholderTextColor={colors.inkSubtle}
                  style={[
                    styles.instrInput,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: codValidation.valid ? colors.borderStrong : colors.danger,
                      color: colors.ink,
                      borderRadius: radii.sm,
                      fontFamily: nativeFonts.mono,
                    },
                  ]}
                />
                {!codValidation.valid && <InlineFieldError message={codValidation.error} />}
              </View>
            </View>

            {/* Itemized JetBrains Mono Bill Summary */}
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.borderStrong, borderRadius: radii.lg },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: colors.ink }]}>Bill Summary</Text>
              <View style={styles.billRow}>
                <Text style={[styles.billKey, { color: colors.inkSecondary }]}>Item total (MRP)</Text>
                <Text style={[styles.billVal, { color: colors.ink }]}>{formatPrice(bill.mrpTotal)}</Text>
              </View>
              {bill.mrpSavings > 0 && (
                <View style={styles.billRow}>
                  <Text style={[styles.billKey, { color: colors.leaf }]}>Harvest discount</Text>
                  <Text style={[styles.billVal, { color: colors.leaf }]}>
                    -{formatPrice(bill.mrpSavings)}
                  </Text>
                </View>
              )}
              {bill.couponDiscount > 0 && (
                <View style={styles.billRow}>
                  <Text style={[styles.billKey, { color: colors.leaf }]}>
                    Coupon ({bill.couponCode})
                  </Text>
                  <Text style={[styles.billVal, { color: colors.leaf }]}>
                    -{formatPrice(bill.couponDiscount)}
                  </Text>
                </View>
              )}
              <View style={styles.billRow}>
                <Text style={[styles.billKey, { color: colors.inkSecondary }]}>Delivery fee</Text>
                <Text style={[styles.billVal, { color: bill.deliveryFee === 0 ? colors.leaf : colors.ink }]}>
                  {bill.deliveryFee === 0 ? 'FREE' : formatPrice(bill.deliveryFee)}
                </Text>
              </View>
              <View style={styles.billRow}>
                <Text style={[styles.billKey, { color: colors.inkSecondary }]}>Handling & ice pack</Text>
                <Text style={[styles.billVal, { color: colors.ink }]}>{formatPrice(bill.handlingFee)}</Text>
              </View>
              {bill.walletApplied > 0 && (
                <View style={styles.billRow}>
                  <Text style={[styles.billKey, { color: colors.forest }]}>Wallet applied</Text>
                  <Text style={[styles.billVal, { color: colors.forest }]}>
                    -{formatPrice(bill.walletApplied)}
                  </Text>
                </View>
              )}
              <View style={[styles.divider, { backgroundColor: colors.borderStrong }]} />
              <View style={styles.billRow}>
                <Text style={[styles.billTotalKey, { color: colors.ink }]}>To Pay</Text>
                <Text style={[styles.billTotalVal, { color: colors.ink }]}>
                  {formatPrice(bill.grandTotal)}
                </Text>
              </View>
              {bill.totalSavings > 0 && (
                <View
                  style={[
                    styles.savingsBanner,
                    { backgroundColor: colors.successBg, borderRadius: radii.sm },
                  ]}
                >
                  <FhIcon name="percent" size={14} color={colors.success} />
                  <Text style={[styles.savingsText, { color: colors.success }]}>
                    You save {formatPrice(bill.totalSavings)} and earn {bill.loyaltyPointsToEarn} loyalty points
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>

          {/* Sticky Footer */}
          <SafeAreaView
            edges={['bottom']}
            style={[styles.footerBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}
          >
            <View style={styles.footerInner}>
              <View>
                <Text style={[styles.footerTotalLabel, { color: colors.inkMuted }]}>TO PAY</Text>
                <Text style={[styles.footerTotal, { color: colors.ink }]}>
                  {formatPrice(bill.grandTotal)}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <FhButton
                  label="Proceed to Checkout"
                  iconRight="arrow-right"
                  variant="accent"
                  fullWidth
                  onPress={() => {
                    triggerSuccess();
                    router.push('/checkout');
                  }}
                />
              </View>
            </View>
          </SafeAreaView>
        </>
      )}

      {/* Coupon Picker Modal */}
      <Modal
        visible={couponModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCouponModalOpen(false)}
      >
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setCouponModalOpen(false)} />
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
              <Text style={[styles.sheetTitle, { color: colors.ink }]}>Coupons & Offers</Text>
              <Pressable onPress={() => setCouponModalOpen(false)} hitSlop={8}>
                <FhIcon name="close" size={20} color={colors.inkSecondary} />
              </Pressable>
            </View>
            <View style={styles.couponInputRow}>
              <TextInput
                value={couponInput}
                onChangeText={(txt) => setCouponInput(txt.toUpperCase())}
                placeholder="Enter code (e.g. FRESH50)"
                autoCapitalize="characters"
                placeholderTextColor={colors.inkSubtle}
                style={[
                  styles.couponInput,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: colors.borderStrong,
                    color: colors.ink,
                    borderRadius: radii.sm,
                  },
                ]}
              />
              <FhButton
                label="Apply"
                variant="primary"
                size="sm"
                onPress={() => handleApplyCouponCode(couponInput)}
              />
            </View>
            <InlineFieldError message={couponFeedback} />
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingTop: 10 }}>
              {COUPONS.map((c) => {
                const isApplied = bill.couponCode === c.code;
                return (
                  <View
                    key={c.code}
                    style={[
                      styles.couponCard,
                      {
                        backgroundColor: isApplied ? colors.forestSoft : colors.surfaceRaised,
                        borderColor: isApplied ? colors.forest : colors.border,
                        borderRadius: radii.md,
                      },
                    ]}
                  >
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={[styles.couponCardCode, { color: colors.forest }]}>{c.code}</Text>
                      <Text style={[styles.couponCardTitle, { color: colors.ink }]}>{c.title}</Text>
                      <Text style={[styles.couponCardDesc, { color: colors.inkMuted }]}>{c.description}</Text>
                      <Text style={[styles.couponCardMin, { color: colors.inkSubtle }]}>
                        Min basket: {formatPrice(c.minOrder)} | Max off: {formatPrice(c.maxDiscount)}
                      </Text>
                    </View>
                    <FhButton
                      label={isApplied ? 'Applied' : 'Apply'}
                      variant={isApplied ? 'secondary' : 'primary'}
                      size="sm"
                      onPress={() => handleApplyCouponCode(c.code)}
                    />
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  clearText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  emptyWrap: {
    padding: 16,
    gap: 12,
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 28,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    padding: 13,
    gap: 10,
  },
  progressHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressText: {
    flex: 1,
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  hubHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingBottom: 9,
    borderBottomWidth: 1,
  },
  hubIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '800',
  },
  hubMeta: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  itemThumb: {
    width: 52,
    height: 52,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
  },
  itemUnit: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
  },
  itemPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  itemPrice: {
    fontFamily: nativeFonts.mono,
    fontSize: 13.5,
    fontWeight: '800',
  },
  itemMrp: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    textDecorationLine: 'line-through',
  },
  itemActions: {
    alignItems: 'flex-end',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 32,
    minWidth: 78,
    justifyContent: 'space-between',
    paddingHorizontal: 3,
  },
  stepTouch: {
    width: 24,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontFamily: nativeFonts.mono,
    fontSize: 12.5,
    fontWeight: '800',
  },
  railSection: {
    gap: 8,
  },
  sectionTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '800',
  },
  couponTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  couponIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  couponTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '800',
  },
  couponSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    marginTop: 2,
  },
  removeCoupon: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12,
    fontWeight: '700',
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  slotTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  slotLabel: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
  },
  slotBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  slotBadgeText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9,
    fontWeight: '800',
  },
  slotWindow: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    marginTop: 2,
  },
  slotFee: {
    fontFamily: nativeFonts.mono,
    fontSize: 12.5,
    fontWeight: '800',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  instrChip: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  instrText: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    fontWeight: '600',
  },
  instrInput: {
    borderWidth: 1,
    height: 42,
    paddingHorizontal: 11,
    fontFamily: nativeFonts.body,
    fontSize: 13,
  },
  walletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  walletMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flex: 1,
  },
  walletTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '800',
  },
  walletSub: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
  },
  divider: {
    height: 1,
  },
  codLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billKey: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
  },
  billVal: {
    fontFamily: nativeFonts.mono,
    fontSize: 13,
    fontWeight: '700',
  },
  billTotalKey: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15.5,
    fontWeight: '800',
  },
  billTotalVal: {
    fontFamily: nativeFonts.mono,
    fontSize: 18,
    fontWeight: '800',
  },
  savingsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  savingsText: {
    flex: 1,
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    fontWeight: '700',
  },
  footerBar: {
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 6,
  },
  footerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  footerTotalLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  footerTotal: {
    fontFamily: nativeFonts.mono,
    fontSize: 19,
    fontWeight: '800',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '80%',
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 30,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sheetTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 17,
    fontWeight: '800',
  },
  couponInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  couponInput: {
    flex: 1,
    borderWidth: 1,
    height: 40,
    paddingHorizontal: 12,
    fontFamily: nativeFonts.mono,
    fontSize: 13.5,
  },
  couponCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    padding: 12,
  },
  couponCardCode: {
    fontFamily: nativeFonts.mono,
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  couponCardTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
  },
  couponCardDesc: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  couponCardMin: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
  },
});
