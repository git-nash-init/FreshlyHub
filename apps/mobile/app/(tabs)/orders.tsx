import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { validatePhone, validateUploadFiles } from '@freshlyhub/shared';
import type { Order, OrderStatus } from '@freshlyhub/shared';
import {
  EmptyStateView,
  FhButton,
  FhIcon,
  InlineFieldError,
  SuccessStateCard,
  UiStateOverlayBanner,
} from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

type OrderTab = 'all' | 'active' | 'delivered' | 'canceled';

const ORDER_TABS: Array<{ id: OrderTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'canceled', label: 'Canceled' },
];

const CANCEL_REASONS = [
  'Ordered by mistake',
  'Need to change delivery address',
  'Delivery ETA is too long',
  'Forgot to apply coupon code',
  'Found better local price',
];

const REFUND_REASONS = [
  'Damaged or bruised produce',
  'Item missing from sealed bag',
  'Freshness or quality issue',
  'Wrong variant delivered',
];

const ACTIVE_STATUSES: OrderStatus[] = ['pending', 'confirmed', 'packaging', 'out_for_delivery'];

export default function OrdersScreen() {
  const router = useRouter();
  const { state, store, colors, radii, formatPrice, t } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [tab, setTab] = useState<OrderTab>('all');

  // Cancel modal
  const [cancelOrderTarget, setCancelOrderTarget] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);

  // Refund modal
  const [refundOrderTarget, setRefundOrderTarget] = useState<Order | null>(null);
  const [refundProductId, setRefundProductId] = useState<string>('');
  const [refundReason, setRefundReason] = useState(REFUND_REASONS[0]);
  const [refundDetails, setRefundDetails] = useState('');
  const [refundFiles, setRefundFiles] = useState<Array<{ name: string; size: number; type: string }>>([]);
  const [refundError, setRefundError] = useState<string | null>(null);
  const [refundSuccessId, setRefundSuccessId] = useState<string | null>(null);

  // Review modal
  const [reviewOrderTarget, setReviewOrderTarget] = useState<Order | null>(null);
  const [reviewProductId, setReviewProductId] = useState<string>('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Track by Order ID + Phone guest sheet
  const [trackSheetOpen, setTrackSheetOpen] = useState(false);
  const [lookupOrderId, setLookupOrderId] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [bannerNote, setBannerNote] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    switch (tab) {
      case 'active':
        return state.orders.filter((o) => ACTIVE_STATUSES.includes(o.status));
      case 'delivered':
        return state.orders.filter((o) => o.status === 'delivered');
      case 'canceled':
        return state.orders.filter((o) => o.status === 'canceled' || o.status === 'returned' || o.status === 'failed');
      case 'all':
      default:
        return state.orders;
    }
  }, [state.orders, tab]);

  const statusTone = (status: OrderStatus) => {
    if (status === 'delivered') return { bg: colors.successBg, border: colors.successBorder, text: colors.success, label: 'DELIVERED' };
    if (ACTIVE_STATUSES.includes(status)) return { bg: colors.forestSoft, border: colors.forestBorder, text: colors.forest, label: status.replace(/_/g, ' ').toUpperCase() };
    return { bg: colors.dangerBg, border: colors.dangerBorder, text: colors.danger, label: status.toUpperCase() };
  };

  const handleReorder = (order: Order) => {
    triggerSuccess();
    const added = store.reorder(order.id);
    if (added > 0) {
      setBannerNote(`Added ${added} item(s) from ${order.orderNumber} to your basket.`);
      router.push('/cart');
    }
  };

  const openRefundModal = (order: Order) => {
    triggerLight();
    setRefundOrderTarget(order);
    setRefundProductId(order.items[0]?.productId ?? '');
    setRefundReason(REFUND_REASONS[0]);
    setRefundDetails('');
    setRefundFiles([]);
    setRefundError(null);
    setRefundSuccessId(null);
  };

  const handleAttachPhotoStub = () => {
    triggerLight();
    const nextFile = {
      name: `evidence_${refundFiles.length + 1}.jpg`,
      size: 1450000,
      type: 'image/jpeg',
    };
    const nextList = [...refundFiles, nextFile];
    const check = validateUploadFiles(nextList);
    if (!check.valid) {
      setRefundError(check.error ?? 'Could not attach image.');
      return;
    }
    setRefundError(null);
    setRefundFiles(check.acceptedFiles);
  };

  const handleSubmitRefund = () => {
    if (!refundOrderTarget) return;
    if (refundFiles.length > 0) {
      const check = validateUploadFiles(refundFiles);
      if (!check.valid) {
        setRefundError(check.error ?? 'Check attached files.');
        return;
      }
    }
    if (refundDetails.trim().length < 6) {
      setRefundError('Add a short note describing the issue (at least 6 characters).');
      return;
    }
    const targetItem =
      refundOrderTarget.items.find((i) => i.productId === refundProductId) ??
      refundOrderTarget.items[0];
    const req = store.submitRefundRequest({
      orderId: refundOrderTarget.id,
      productId: targetItem.productId,
      reason: refundReason,
      details: refundDetails.trim(),
      amount: targetItem.unitPrice * targetItem.quantity,
      attachments: refundFiles.map((f) => f.name),
    });
    triggerSuccess();
    setRefundSuccessId(req.id);
  };

  const openReviewModal = (order: Order) => {
    triggerLight();
    const firstProdId = order.items[0]?.productId ?? '';
    setReviewOrderTarget(order);
    setReviewProductId(firstProdId);
    setReviewRating(5);
    setReviewComment('');
    setReviewError(null);
  };

  const handleSubmitReview = () => {
    if (!reviewOrderTarget || !reviewProductId) return;
    if (reviewComment.trim().length < 5) {
      setReviewError('Write at least 5 characters about freshness or packing.');
      return;
    }
    store.submitProductReview(reviewProductId, reviewRating, reviewComment.trim());
    triggerSuccess();
    setBannerNote('Review published. Thank you for rating your harvest.');
    setReviewOrderTarget(null);
  };

  const handleGuestTrackLookup = () => {
    const cleanCode = lookupOrderId.trim().toUpperCase();
    const phoneCheck = validatePhone(lookupPhone);
    if (!cleanCode) {
      setLookupError('Enter your Order ID (example: FH-2026-2041).');
      return;
    }
    if (!phoneCheck.valid) {
      setLookupError(phoneCheck.error ?? 'Enter a valid 10-digit mobile number.');
      return;
    }
    const found = state.orders.find(
      (o) =>
        o.orderNumber.toUpperCase() === cleanCode &&
        (o.address.phone.endsWith(lookupPhone.replace(/\D/g, '').slice(-10)) ||
          state.user.phone.endsWith(lookupPhone.replace(/\D/g, '').slice(-10)))
    );
    if (!found) {
      setLookupError('No order matched that ID and mobile number. Try FH-2026-2041 with 9864012345.');
      return;
    }
    setLookupError(null);
    setTrackSheetOpen(false);
    triggerSuccess();
    router.push(`/orders/${found.id}/track`);
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.canvas }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.headerMeta}>
          <Text style={[styles.title, { color: colors.ink }]}>{t.nav.orders}</Text>
          <Text style={[styles.subtitle, { color: colors.inkMuted }]}>
            Live tracking, 1-tap reorder, refunds & reviews
          </Text>
        </View>
        <Pressable
          onPress={() => {
            triggerLight();
            setLookupOrderId('FH-2026-2041');
            setLookupPhone(state.user.phone);
            setLookupError(null);
            setTrackSheetOpen(true);
          }}
          style={[
            styles.trackLookupBtn,
            {
              backgroundColor: colors.forestSoft,
              borderColor: colors.forestBorder,
              borderRadius: radii.sm,
            },
          ]}
        >
          <FhIcon name="truck-rider" size={14} color={colors.forest} />
          <Text style={[styles.trackLookupText, { color: colors.forest }]}>Track ID</Text>
        </Pressable>
      </View>

      {/* Tabs */}
      <View style={[styles.tabRow, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {ORDER_TABS.map((item) => {
          const active = tab === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                triggerLight();
                setTab(item.id);
              }}
              style={[
                styles.tabBtn,
                { borderBottomColor: active ? colors.forest : 'transparent' },
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: active ? colors.forest : colors.inkMuted, fontWeight: active ? '800' : '600' },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {state.uiStateOverride !== 'default' && <UiStateOverlayBanner />}

        {bannerNote && (
          <View
            style={[
              styles.noticeBar,
              {
                backgroundColor: colors.successBg,
                borderColor: colors.successBorder,
                borderRadius: radii.md,
              },
            ]}
          >
            <FhIcon name="check" size={15} color={colors.success} />
            <Text style={[styles.noticeText, { color: colors.ink }]}>{bannerNote}</Text>
            <Pressable onPress={() => setBannerNote(null)} hitSlop={8}>
              <FhIcon name="close" size={14} color={colors.inkMuted} />
            </Pressable>
          </View>
        )}

        {filteredOrders.length === 0 ? (
          <EmptyStateView
            icon="box"
            title={`No ${tab === 'all' ? '' : tab + ' '}orders yet`}
            message="Once you place an order from a Guwahati hub, live tracking and 1-tap reorder appear here."
            actionLabel="Browse Fresh Harvest"
            onAction={() => router.push('/(tabs)')}
          />
        ) : (
          filteredOrders.map((order) => {
            const tone = statusTone(order.status);
            const isActive = ACTIVE_STATUSES.includes(order.status);
            const canCancel = order.status === 'pending' || order.status === 'confirmed';
            const existingRefund = state.refundRequests.find((r) => r.orderId === order.id);

            return (
              <View
                key={order.id}
                style={[
                  styles.orderCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: isActive ? colors.forestBorder : colors.border,
                    borderRadius: radii.lg,
                  },
                ]}
              >
                {/* Top Meta Row */}
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.orderNo, { color: colors.ink }]}>{order.orderNumber}</Text>
                    <Text numberOfLines={1} style={[styles.hubMeta, { color: colors.inkMuted }]}>
                      {order.hubName} ({order.items.length} {order.items.length === 1 ? 'item' : 'items'})
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: tone.bg,
                        borderColor: tone.border,
                        borderRadius: radii.xs,
                      },
                    ]}
                  >
                    <Text style={[styles.statusText, { color: tone.text }]}>{tone.label}</Text>
                  </View>
                </View>

                {/* Items Preview */}
                <View
                  style={[
                    styles.itemsBox,
                    { backgroundColor: colors.surfaceRaised, borderRadius: radii.sm },
                  ]}
                >
                  {order.items.slice(0, 3).map((item) => (
                    <View key={`${item.productId}-${item.variantId}`} style={styles.itemRow}>
                      <View style={[styles.itemSwatch, { backgroundColor: item.fallbackColor }]}>
                        <Text style={styles.itemQtyText}>{item.quantity}x</Text>
                      </View>
                      <Text numberOfLines={1} style={[styles.itemName, { color: colors.inkSecondary }]}>
                        {item.name} ({item.variantLabel})
                      </Text>
                      <Text style={[styles.itemPrice, { color: colors.ink }]}>
                        {formatPrice(item.unitPrice * item.quantity)}
                      </Text>
                    </View>
                  ))}
                  {order.items.length > 3 && (
                    <Text style={[styles.moreItems, { color: colors.inkMuted }]}>
                      +{order.items.length - 3} more item(s)
                    </Text>
                  )}
                </View>

                {/* Total & Payment Row */}
                <View style={styles.totalRow}>
                  <View style={styles.payMeta}>
                    <Text style={[styles.payLabel, { color: colors.inkMuted }]}>
                      {order.paymentMethod.toUpperCase()} ({order.paymentStatus.toUpperCase()})
                    </Text>
                    {isActive && (
                      <Text style={[styles.otpInline, { color: colors.forest }]}>
                        OTP: {order.otpPin}
                      </Text>
                    )}
                  </View>
                  <Text style={[styles.totalAmt, { color: colors.ink }]}>
                    {formatPrice(order.totalAmount)}
                  </Text>
                </View>

                {order.cancellationReason && (
                  <Text style={[styles.cancelNote, { color: colors.danger }]}>
                    Reason: {order.cancellationReason}
                  </Text>
                )}

                {existingRefund && (
                  <View
                    style={[
                      styles.refundChip,
                      { backgroundColor: colors.warningBg, borderColor: colors.warningBorder, borderRadius: radii.sm },
                    ]}
                  >
                    <FhIcon name="info" size={13} color={colors.warning} />
                    <Text style={[styles.refundChipText, { color: colors.inkSecondary }]}>
                      Refund {existingRefund.status.toUpperCase()} ({formatPrice(existingRefund.amount)})
                    </Text>
                  </View>
                )}

                {/* Action Buttons */}
                <View style={styles.actionRow}>
                  {isActive && (
                    <FhButton
                      label="Track Live"
                      icon="truck-rider"
                      size="sm"
                      variant="primary"
                      onPress={() => router.push(`/orders/${order.id}/track`)}
                    />
                  )}
                  <FhButton
                    label="Reorder"
                    icon="refresh"
                    size="sm"
                    variant={isActive ? 'secondary' : 'primary'}
                    onPress={() => handleReorder(order)}
                  />
                  {order.status === 'delivered' && (
                    <>
                      <FhButton
                        label="Rate & Review"
                        icon="star"
                        size="sm"
                        variant="secondary"
                        onPress={() => openReviewModal(order)}
                      />
                      {!existingRefund && (
                        <FhButton
                          label="Refund"
                          size="sm"
                          variant="ghost"
                          onPress={() => openRefundModal(order)}
                        />
                      )}
                    </>
                  )}
                  {canCancel && (
                    <FhButton
                      label="Cancel"
                      size="sm"
                      variant="ghost"
                      textStyle={{ color: colors.danger }}
                      onPress={() => {
                        triggerLight();
                        setCancelReason(CANCEL_REASONS[0]);
                        setCancelOrderTarget(order);
                      }}
                    />
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Cancel Order Modal */}
      <Modal
        visible={Boolean(cancelOrderTarget)}
        transparent
        animationType="slide"
        onRequestClose={() => setCancelOrderTarget(null)}
      >
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setCancelOrderTarget(null)} />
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
              <Text style={[styles.sheetTitle, { color: colors.ink }]}>
                Cancel {cancelOrderTarget?.orderNumber}
              </Text>
              <Pressable onPress={() => setCancelOrderTarget(null)} hitSlop={8}>
                <FhIcon name="close" size={20} color={colors.inkSecondary} />
              </Pressable>
            </View>
            <Text style={[styles.sheetSub, { color: colors.inkMuted }]}>
              Select a reason. Paid orders are refunded instantly to your FreshlyHub Wallet.
            </Text>
            <View style={styles.reasonList}>
              {CANCEL_REASONS.map((reason) => {
                const selected = cancelReason === reason;
                return (
                  <Pressable
                    key={reason}
                    onPress={() => setCancelReason(reason)}
                    style={[
                      styles.reasonRow,
                      {
                        backgroundColor: selected ? colors.forestSoft : colors.surfaceRaised,
                        borderColor: selected ? colors.forest : colors.border,
                        borderRadius: radii.sm,
                      },
                    ]}
                  >
                    <Text style={[styles.reasonText, { color: selected ? colors.forest : colors.ink }]}>
                      {reason}
                    </Text>
                    {selected && <FhIcon name="check" size={16} color={colors.forest} />}
                  </Pressable>
                );
              })}
            </View>
            <FhButton
              label="Confirm Cancellation"
              variant="danger"
              fullWidth
              onPress={() => {
                if (cancelOrderTarget) {
                  store.cancelOrder(cancelOrderTarget.id, cancelReason);
                  setCancelOrderTarget(null);
                }
              }}
            />
          </View>
        </View>
      </Modal>

      {/* Refund Request Modal */}
      <Modal
        visible={Boolean(refundOrderTarget)}
        transparent
        animationType="slide"
        onRequestClose={() => setRefundOrderTarget(null)}
      >
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setRefundOrderTarget(null)} />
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
              <Text style={[styles.sheetTitle, { color: colors.ink }]}>Request Refund</Text>
              <Pressable onPress={() => setRefundOrderTarget(null)} hitSlop={8}>
                <FhIcon name="close" size={20} color={colors.inkSecondary} />
              </Pressable>
            </View>

            {refundSuccessId ? (
              <SuccessStateCard
                title="Refund request logged"
                message="Our hub quality desk reviews photo evidence within 2 hours and credits your Wallet."
                referenceId={refundSuccessId}
                actionLabel="Done"
                onAction={() => setRefundOrderTarget(null)}
              />
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>SELECT ITEM</Text>
                <View style={styles.wrapRow}>
                  {refundOrderTarget?.items.map((item) => {
                    const selected = refundProductId === item.productId;
                    return (
                      <Pressable
                        key={item.productId}
                        onPress={() => setRefundProductId(item.productId)}
                        style={[
                          styles.pillChoice,
                          {
                            backgroundColor: selected ? colors.forest : colors.surfaceRaised,
                            borderColor: selected ? colors.forest : colors.border,
                            borderRadius: radii.sm,
                          },
                        ]}
                      >
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: nativeFonts.body,
                            fontSize: 12,
                            fontWeight: '700',
                            color: selected ? colors.inkOnDark : colors.ink,
                          }}
                        >
                          {item.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>REASON</Text>
                <View style={styles.reasonList}>
                  {REFUND_REASONS.map((r) => {
                    const active = refundReason === r;
                    return (
                      <Pressable
                        key={r}
                        onPress={() => setRefundReason(r)}
                        style={[
                          styles.reasonRow,
                          {
                            backgroundColor: active ? colors.forestSoft : colors.surfaceRaised,
                            borderColor: active ? colors.forest : colors.border,
                            borderRadius: radii.sm,
                          },
                        ]}
                      >
                        <Text style={[styles.reasonText, { color: active ? colors.forest : colors.ink }]}>
                          {r}
                        </Text>
                        {active && <FhIcon name="check" size={16} color={colors.forest} />}
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>DETAILS</Text>
                <TextInput
                  value={refundDetails}
                  onChangeText={(txt) => {
                    setRefundDetails(txt);
                    if (refundError) setRefundError(null);
                  }}
                  placeholder="Describe the quality or packing issue..."
                  placeholderTextColor={colors.inkSubtle}
                  multiline
                  numberOfLines={3}
                  style={[
                    styles.textArea,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: colors.borderStrong,
                      color: colors.ink,
                      borderRadius: radii.sm,
                    },
                  ]}
                />

                <View style={styles.uploadBox}>
                  <Pressable
                    onPress={handleAttachPhotoStub}
                    style={[
                      styles.uploadBtn,
                      {
                        backgroundColor: colors.surfaceRaised,
                        borderColor: colors.forestBorder,
                        borderRadius: radii.sm,
                      },
                    ]}
                  >
                    <FhIcon name="camera" size={16} color={colors.forest} />
                    <Text style={[styles.uploadText, { color: colors.forest }]}>
                      Attach Photo ({refundFiles.length}/5)
                    </Text>
                  </Pressable>
                  <Text style={[styles.uploadHint, { color: colors.inkMuted }]}>
                    JPG, PNG, or WebP up to 5 MB each
                  </Text>
                </View>
                {refundFiles.length > 0 && (
                  <View style={styles.wrapRow}>
                    {refundFiles.map((f) => (
                      <View
                        key={f.name}
                        style={[
                          styles.fileChip,
                          { backgroundColor: colors.leafSoft, borderRadius: radii.xs },
                        ]}
                      >
                        <FhIcon name="check" size={12} color={colors.leaf} />
                        <Text style={[styles.fileChipText, { color: colors.leaf }]}>{f.name}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <InlineFieldError message={refundError} />

                <FhButton
                  label="Submit Refund Request"
                  variant="primary"
                  fullWidth
                  onPress={handleSubmitRefund}
                />
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Rate & Review Modal */}
      <Modal
        visible={Boolean(reviewOrderTarget)}
        transparent
        animationType="slide"
        onRequestClose={() => setReviewOrderTarget(null)}
      >
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setReviewOrderTarget(null)} />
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
              <Text style={[styles.sheetTitle, { color: colors.ink }]}>Rate & Review</Text>
              <Pressable onPress={() => setReviewOrderTarget(null)} hitSlop={8}>
                <FhIcon name="close" size={20} color={colors.inkSecondary} />
              </Pressable>
            </View>
            <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>SELECT ITEM</Text>
            <View style={[styles.wrapRow, { marginBottom: 12 }]}>
              {reviewOrderTarget?.items.map((item) => {
                const selected = reviewProductId === item.productId;
                return (
                  <Pressable
                    key={item.productId}
                    onPress={() => setReviewProductId(item.productId)}
                    style={[
                      styles.pillChoice,
                      {
                        backgroundColor: selected ? colors.forest : colors.surfaceRaised,
                        borderColor: selected ? colors.forest : colors.border,
                        borderRadius: radii.sm,
                      },
                    ]}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: nativeFonts.body,
                        fontSize: 12,
                        fontWeight: '700',
                        color: selected ? colors.inkOnDark : colors.ink,
                      }}
                    >
                      {item.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>YOUR RATING</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  onPress={() => {
                    triggerLight();
                    setReviewRating(star);
                  }}
                  hitSlop={6}
                >
                  <FhIcon
                    name="star"
                    size={30}
                    color={star <= reviewRating ? colors.gold : colors.borderStrong}
                    fill={star <= reviewRating ? colors.gold : 'none'}
                  />
                </Pressable>
              ))}
            </View>

            <TextInput
              value={reviewComment}
              onChangeText={(txt) => {
                setReviewComment(txt);
                if (reviewError) setReviewError(null);
              }}
              placeholder="How was the freshness, cut, and delivery speed?"
              placeholderTextColor={colors.inkSubtle}
              multiline
              numberOfLines={3}
              style={[
                styles.textArea,
                {
                  backgroundColor: colors.surfaceRaised,
                  borderColor: colors.borderStrong,
                  color: colors.ink,
                  borderRadius: radii.sm,
                  marginBottom: 8,
                },
              ]}
            />
            <InlineFieldError message={reviewError} />
            <View style={{ marginTop: 10 }}>
              <FhButton label="Publish Review" variant="primary" fullWidth onPress={handleSubmitReview} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Guest Track by Order ID + Phone Sheet */}
      <Modal
        visible={trackSheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setTrackSheetOpen(false)}
      >
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setTrackSheetOpen(false)} />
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
              <Text style={[styles.sheetTitle, { color: colors.ink }]}>Track Order by ID</Text>
              <Pressable onPress={() => setTrackSheetOpen(false)} hitSlop={8}>
                <FhIcon name="close" size={20} color={colors.inkSecondary} />
              </Pressable>
            </View>
            <Text style={[styles.sheetSub, { color: colors.inkMuted }]}>
              Enter the Order ID from your SMS or receipt and the phone number used at checkout.
            </Text>
            <View style={{ gap: 10, marginVertical: 12 }}>
              <View>
                <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>ORDER ID</Text>
                <TextInput
                  value={lookupOrderId}
                  onChangeText={setLookupOrderId}
                  placeholder="FH-2026-2041"
                  autoCapitalize="characters"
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
              <View>
                <Text style={[styles.fieldLabel, { color: colors.inkMuted }]}>MOBILE NUMBER</Text>
                <TextInput
                  value={lookupPhone}
                  onChangeText={setLookupPhone}
                  placeholder="9864012345"
                  keyboardType="phone-pad"
                  maxLength={13}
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
              <InlineFieldError message={lookupError} />
            </View>
            <FhButton label="Find Live Shipment" variant="primary" fullWidth onPress={handleGuestTrackLookup} />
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
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  headerMeta: {
    flex: 1,
  },
  title: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 19,
    fontWeight: '800',
  },
  subtitle: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    marginTop: 2,
  },
  trackLookupBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  trackLookupText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12,
    fontWeight: '700',
  },
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 2.5,
  },
  tabText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 160,
    gap: 12,
  },
  noticeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    padding: 10,
  },
  noticeText: {
    flex: 1,
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    fontWeight: '600',
  },
  orderCard: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  orderNo: {
    fontFamily: nativeFonts.mono,
    fontSize: 14.5,
    fontWeight: '800',
  },
  hubMeta: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  itemsBox: {
    padding: 10,
    gap: 7,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemSwatch: {
    width: 26,
    height: 24,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemQtyText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '800',
    color: '#141A16',
  },
  itemName: {
    flex: 1,
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    fontWeight: '600',
  },
  itemPrice: {
    fontFamily: nativeFonts.mono,
    fontSize: 12,
    fontWeight: '700',
  },
  moreItems: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
    fontWeight: '600',
    paddingLeft: 34,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  payMeta: {
    gap: 2,
  },
  payLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
  },
  otpInline: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
    fontWeight: '800',
  },
  totalAmt: {
    fontFamily: nativeFonts.mono,
    fontSize: 17,
    fontWeight: '800',
  },
  cancelNote: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  refundChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  refundChipText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '86%',
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 30,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sheetTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 17,
    fontWeight: '800',
  },
  sheetSub: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 12,
  },
  reasonList: {
    gap: 7,
    marginBottom: 12,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  reasonText: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    fontWeight: '600',
  },
  fieldLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 5,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pillChoice: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    maxWidth: '100%',
  },
  textArea: {
    borderWidth: 1,
    padding: 10,
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    minHeight: 76,
    textAlignVertical: 'top',
  },
  input: {
    borderWidth: 1,
    height: 44,
    paddingHorizontal: 12,
    fontFamily: nativeFonts.mono,
    fontSize: 13.5,
  },
  uploadBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  uploadText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  uploadHint: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
    flex: 1,
  },
  fileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  fileChipText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
});
