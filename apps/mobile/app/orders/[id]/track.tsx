import React, { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import {
  EmptyStateView,
  FhButton,
  FhIcon,
  TrackingSkeleton,
  UiStateOverlayBanner,
} from '@/components';
import { nativeFonts, useFreshly, useSafeHaptics } from '@/hooks';

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { state, colors, radii, formatPrice } = useFreshly();
  const { triggerLight } = useSafeHaptics();

  const order = useMemo(
    () => state.orders.find((o) => o.id === id) ?? state.orders[0] ?? null,
    [state.orders, id]
  );

  const initialEtaSecs = (order?.deliveryPartner?.etaMins ?? 11) * 60;
  const [etaSecs, setEtaSecs] = useState(initialEtaSecs);
  const [itemsExpanded, setItemsExpanded] = useState(false);

  useEffect(() => {
    setEtaSecs((order?.deliveryPartner?.etaMins ?? 11) * 60);
  }, [order?.id, order?.deliveryPartner?.etaMins]);

  useEffect(() => {
    if (!order || order.status === 'delivered' || order.status === 'canceled') return;
    const timer = setInterval(() => {
      setEtaSecs((prev) => (prev > 45 ? prev - 1 : prev));
    }, 1000);
    return () => clearInterval(timer);
  }, [order]);

  if (state.uiStateOverride === 'loading') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <FhIcon name="chevron-left" size={20} color={colors.ink} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Live Tracking</Text>
        </View>
        <View style={{ padding: 14 }}>
          <TrackingSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]}>
        <View style={{ padding: 16 }}>
          <EmptyStateView
            icon="truck-rider"
            title="Order not found"
            message="Return to your orders list to pick a shipment to track."
            actionLabel="View Orders"
            onAction={() => router.replace('/(tabs)/orders')}
          />
        </View>
      </SafeAreaView>
    );
  }

  const mm = String(Math.floor(etaSecs / 60)).padStart(2, '0');
  const ss = String(etaSecs % 60).padStart(2, '0');
  const isDelivered = order.status === 'delivered';
  const isCanceled = order.status === 'canceled';

  const riderProgress = (() => {
    switch (order.status) {
      case 'pending':
        return 0.14;
      case 'confirmed':
        return 0.24;
      case 'packaging':
        return 0.36;
      case 'out_for_delivery':
        return 0.64;
      case 'delivered':
        return 1;
      default:
        return 0.18;
    }
  })();

  const riderX = 48 + (280 - 48) * riderProgress;
  const riderY = riderProgress < 0.5 ? 92 - (riderProgress * 2) * 32 : 60 + ((riderProgress - 0.5) * 2) * 28;

  const handleCallRider = () => {
    triggerLight();
    const phone = order.deliveryPartner?.phone ?? '+919864012345';
    void Linking.openURL(`tel:${phone.replace(/[^+\d]/g, '')}`);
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
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Live Order Tracking</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            {order.orderNumber} | {order.hubName}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/support')}
          style={[
            styles.helpBtn,
            { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: radii.sm },
          ]}
        >
          <FhIcon name="headset" size={16} color={colors.forest} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {state.uiStateOverride !== 'default' && <UiStateOverlayBanner />}

        {/* Live ETA Banner */}
        <View
          style={[
            styles.etaCard,
            {
              backgroundColor: isCanceled ? colors.dangerBg : isDelivered ? colors.forest : colors.forest,
              borderRadius: radii.lg,
            },
          ]}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.etaEyebrow, { color: isCanceled ? colors.danger : '#A6E3BD' }]}>
              {isCanceled
                ? 'ORDER CANCELED'
                : isDelivered
                ? 'DELIVERED SAFELY'
                : order.status.replace(/_/g, ' ').toUpperCase()}
            </Text>
            <Text style={[styles.etaHeadline, { color: isCanceled ? colors.ink : '#FDFCF9' }]}>
              {isCanceled
                ? 'This dispatch was stopped'
                : isDelivered
                ? 'Enjoy your fresh harvest'
                : `Arriving in ${mm}:${ss}`}
            </Text>
            <Text style={[styles.etaMeta, { color: isCanceled ? colors.inkSecondary : '#DCECE1' }]}>
              {order.address.label.toUpperCase()} : {order.address.line1}, {order.address.city}
            </Text>
          </View>
          {!isCanceled && !isDelivered && (
            <View style={styles.otpBadge}>
              <Text style={styles.otpLabel}>OTP</Text>
              <Text style={styles.otpValue}>{order.otpPin}</Text>
            </View>
          )}
        </View>

        {/* Clean react-native-svg Route Corridor */}
        <View
          style={[
            styles.mapCard,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <View style={styles.mapHeader}>
            <Text style={[styles.sectionTitle, { color: colors.ink }]}>Guwahati Route Corridor</Text>
            <View style={[styles.livePill, { backgroundColor: colors.vermilionSoft, borderRadius: radii.pill }]}>
              <View style={[styles.liveDot, { backgroundColor: colors.vermilion }]} />
              <Text style={[styles.liveText, { color: colors.vermilion }]}>
                {isDelivered ? 'COMPLETED' : 'LIVE'}
              </Text>
            </View>
          </View>

          <Svg width="100%" height={148} viewBox="0 0 328 148">
            {/* Background editorial map canvas */}
            <Rect x={0} y={0} width={328} height={148} rx={12} fill="#EFECE3" />

            {/* Subtle Brahmaputra river ribbon & street hairlines */}
            <Path
              d="M 0 28 C 75 18, 160 40, 328 16"
              stroke="#C9DCE4"
              strokeWidth={14}
              fill="none"
            />
            <Line x1={20} y1={120} x2={308} y2={120} stroke="#E1DDD1" strokeWidth={2} />
            <Line x1={96} y1={36} x2={96} y2={138} stroke="#E1DDD1" strokeWidth={1.5} />
            <Line x1={212} y1={36} x2={212} y2={138} stroke="#E1DDD1" strokeWidth={1.5} />

            {/* Planned dashed corridor */}
            <Path
              d="M 48 92 Q 164 28, 280 88"
              stroke="#98A59C"
              strokeWidth={3.5}
              strokeDasharray="6 6"
              fill="none"
            />

            {/* Completed progress path */}
            <Path
              d={
                isDelivered
                  ? 'M 48 92 Q 164 28, 280 88'
                  : `M 48 92 Q ${(48 + riderX) / 2} ${Math.min(riderY, 64)}, ${riderX} ${riderY}`
              }
              stroke="#0B4631"
              strokeWidth={4.5}
              strokeLinecap="round"
              fill="none"
            />

            {/* Hub Origin Marker */}
            <Circle cx={48} cy={92} r={11} fill="#0B4631" />
            <Circle cx={48} cy={92} r={4} fill="#F7F6F0" />
            <SvgText x={48} y={120} fontSize={10} fontWeight="700" fill="#141A16" textAnchor="middle">
              HUB
            </SvgText>

            {/* Doorstep Destination Marker */}
            <Circle cx={280} cy={88} r={11} fill="#2D8A56" />
            <Circle cx={280} cy={88} r={4} fill="#F7F6F0" />
            <SvgText x={280} y={116} fontSize={10} fontWeight="700" fill="#141A16" textAnchor="middle">
              HOME
            </SvgText>

            {/* Rider Live Marker */}
            {!isCanceled && (
              <>
                <Circle cx={riderX} cy={riderY} r={15} fill="rgba(232, 83, 30, 0.22)" />
                <Circle cx={riderX} cy={riderY} r={8.5} fill="#E8531E" stroke="#FDFCF9" strokeWidth={2} />
                <SvgText
                  x={riderX}
                  y={riderY - 18}
                  fontSize={10}
                  fontWeight="700"
                  fill="#E8531E"
                  textAnchor="middle"
                >
                  RIDER
                </SvgText>
              </>
            )}
          </Svg>

          <View style={styles.corridorFoot}>
            <Text style={[styles.corridorMeta, { color: colors.inkMuted }]}>
              {order.deliveryPartner?.currentArea ?? order.hubName}
            </Text>
            <Text style={[styles.corridorMeta, { color: colors.forest, fontFamily: nativeFonts.mono }]}>
              Insulated Ice-Pack Bag
            </Text>
          </View>
        </View>

        {/* Rider Contact Card */}
        {order.deliveryPartner && !isCanceled && (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
            ]}
          >
            <View style={styles.riderTop}>
              <View style={[styles.riderAvatar, { backgroundColor: colors.forestSoft }]}>
                <FhIcon name="truck-rider" size={22} color={colors.forest} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.riderName, { color: colors.ink }]}>
                  {order.deliveryPartner.name}
                </Text>
                <Text style={[styles.riderMeta, { color: colors.inkMuted }]}>
                  {order.deliveryPartner.vehicleNumber} | {order.deliveryPartner.completedDeliveries} deliveries
                </Text>
              </View>
              <View style={[styles.ratingBadge, { backgroundColor: colors.surfaceRaised }]}>
                <FhIcon name="star" size={12} color={colors.gold} fill={colors.gold} />
                <Text style={[styles.ratingText, { color: colors.ink }]}>
                  {order.deliveryPartner.rating.toFixed(1)}
                </Text>
              </View>
            </View>
            <View style={styles.riderBtns}>
              <View style={{ flex: 1 }}>
                <FhButton
                  label="Call Rider"
                  icon="phone"
                  variant="primary"
                  size="sm"
                  fullWidth
                  onPress={handleCallRider}
                />
              </View>
              <View style={{ flex: 1 }}>
                <FhButton
                  label="Chat"
                  icon="chat"
                  variant="secondary"
                  size="sm"
                  fullWidth
                  onPress={() => router.push('/inbox')}
                />
              </View>
            </View>
          </View>
        )}

        {/* 5-Stage Milestone Timeline */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>Order Progress</Text>
          <View style={styles.timeline}>
            {order.milestones.map((m, idx) => {
              const isLast = idx === order.milestones.length - 1;
              const nodeBg = m.completed
                ? colors.forest
                : m.active
                ? colors.vermilion
                : colors.surfaceSunken;
              return (
                <View key={m.status} style={styles.milestoneRow}>
                  <View style={styles.milestoneRail}>
                    <View style={[styles.milestoneNode, { backgroundColor: nodeBg }]}>
                      {m.completed ? (
                        <FhIcon name="check" size={12} color="#FDFCF9" strokeWidth={2.5} />
                      ) : m.active ? (
                        <View style={styles.activeInnerDot} />
                      ) : null}
                    </View>
                    {!isLast && (
                      <View
                        style={[
                          styles.milestoneLine,
                          { backgroundColor: m.completed ? colors.forest : colors.borderStrong },
                        ]}
                      />
                    )}
                  </View>
                  <View style={styles.milestoneBody}>
                    <View style={styles.milestoneHead}>
                      <Text
                        style={[
                          styles.milestoneTitle,
                          {
                            color: m.active
                              ? colors.vermilion
                              : m.completed
                              ? colors.ink
                              : colors.inkMuted,
                          },
                        ]}
                      >
                        {m.label}
                      </Text>
                      <Text style={[styles.milestoneTime, { color: colors.inkSubtle }]}>
                        {m.timestamp}
                      </Text>
                    </View>
                    <Text style={[styles.milestoneDesc, { color: colors.inkMuted }]}>
                      {m.description}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Expandable Item List */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <Pressable
            onPress={() => {
              triggerLight();
              setItemsExpanded((prev) => !prev);
            }}
            style={styles.expandHead}
          >
            <View>
              <Text style={[styles.sectionTitle, { color: colors.ink }]}>
                Basket Items ({order.items.length})
              </Text>
              <Text style={[styles.expandSub, { color: colors.inkMuted }]}>
                Total: {formatPrice(order.totalAmount)} ({order.paymentMethod.toUpperCase()})
              </Text>
            </View>
            <FhIcon
              name={itemsExpanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={colors.inkSecondary}
            />
          </Pressable>
          {itemsExpanded && (
            <View style={{ gap: 8, marginTop: 4 }}>
              {order.items.map((item) => (
                <View key={`${item.productId}-${item.variantId}`} style={styles.itemRow}>
                  <View style={[styles.qtyBox, { backgroundColor: item.fallbackColor }]}>
                    <Text style={styles.qtyText}>{item.quantity}x</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={[styles.itemName, { color: colors.ink }]}>
                      {item.name}
                    </Text>
                    <Text style={[styles.itemSub, { color: colors.inkMuted }]}>
                      {item.variantLabel}
                    </Text>
                  </View>
                  <Text style={[styles.itemPrice, { color: colors.ink }]}>
                    {formatPrice(item.unitPrice * item.quantity)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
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
  helpBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 16.5,
    fontWeight: '800',
  },
  headerSub: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    marginTop: 1,
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 38,
    gap: 12,
  },
  etaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  etaEyebrow: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  etaHeadline: {
    fontFamily: nativeFonts.mono,
    fontSize: 22,
    fontWeight: '800',
  },
  etaMeta: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
  },
  otpBadge: {
    backgroundColor: '#FDFCF9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    alignItems: 'center',
  },
  otpLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '700',
    color: '#6E756F',
  },
  otpValue: {
    fontFamily: nativeFonts.mono,
    fontSize: 19,
    fontWeight: '800',
    color: '#E8531E',
    letterSpacing: 1,
  },
  mapCard: {
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '800',
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '800',
  },
  corridorFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  corridorMeta: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    fontWeight: '600',
  },
  card: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  riderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  riderAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  riderName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '800',
  },
  riderMeta: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  ratingText: {
    fontFamily: nativeFonts.mono,
    fontSize: 12,
    fontWeight: '800',
  },
  riderBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  timeline: {
    gap: 0,
  },
  milestoneRow: {
    flexDirection: 'row',
    gap: 12,
    minHeight: 54,
  },
  milestoneRail: {
    alignItems: 'center',
    width: 22,
  },
  milestoneNode: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeInnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FDFCF9',
  },
  milestoneLine: {
    width: 2,
    flex: 1,
    marginVertical: 2,
  },
  milestoneBody: {
    flex: 1,
    paddingBottom: 14,
    gap: 2,
  },
  milestoneHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  milestoneTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '800',
  },
  milestoneTime: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
  },
  milestoneDesc: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
  },
  expandHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expandSub: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
    marginTop: 2,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  qtyBox: {
    width: 28,
    height: 26,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '800',
    color: '#141A16',
  },
  itemName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13,
    fontWeight: '700',
  },
  itemSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
  },
  itemPrice: {
    fontFamily: nativeFonts.mono,
    fontSize: 12.5,
    fontWeight: '700',
  },
});
