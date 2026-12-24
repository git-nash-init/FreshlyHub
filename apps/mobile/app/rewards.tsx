import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  LOYALTY_POINTS_PER_INR,
  MIN_LOYALTY_CONVERT_POINTS,
} from '@freshlyhub/shared';
import {
  FhButton,
  FhIcon,
  InlineFieldError,
  SkeletonBlock,
  SuccessStateCard,
  UiStateOverlayBanner,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Earn on every basket',
    detail: 'Receive 1 loyalty point for every INR 10 spent on fresh groceries and staples.',
  },
  {
    step: '02',
    title: 'Return insulated totes',
    detail: 'Hand clean empty kraft cold bags back to any rider to earn 20 bonus points per bag.',
  },
  {
    step: '03',
    title: 'Convert straight to Wallet',
    detail: `Once you reach ${MIN_LOYALTY_CONVERT_POINTS} points, convert at ${LOYALTY_POINTS_PER_INR} points = INR 1 instantly.`,
  },
];

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function RewardsScreen() {
  const router = useRouter();
  const { state, store, colors, radii, formatPrice } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [pointsInput, setPointsInput] = useState(
    String(Math.min(Math.max(MIN_LOYALTY_CONVERT_POINTS, 0), state.loyaltyPoints))
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);

  const parsedPts = Math.floor(Number(pointsInput.replace(/[^0-9]/g, '')) || 0);
  const previewInr = Math.floor(parsedPts / LOYALTY_POINTS_PER_INR);
  const usablePts = previewInr * LOYALTY_POINTS_PER_INR;

  const validatePoints = (pts: number): string | null => {
    if (pts < MIN_LOYALTY_CONVERT_POINTS) {
      return `Convert at least ${MIN_LOYALTY_CONVERT_POINTS} points at a time.`;
    }
    if (pts > state.loyaltyPoints) {
      return `You currently have ${state.loyaltyPoints} points available.`;
    }
    return null;
  };

  const handleInputChange = (val: string) => {
    const numeric = val.replace(/[^0-9]/g, '').slice(0, 6);
    setPointsInput(numeric);
    const num = Math.floor(Number(numeric) || 0);
    setErrorMsg(numeric.length > 0 ? validatePoints(num) : null);
    setSuccessMsg(null);
  };

  const handleConvert = () => {
    const err = validatePoints(parsedPts);
    if (err) {
      setErrorMsg(err);
      return;
    }
    const res = store.convertLoyaltyToWallet(parsedPts);
    if (res.ok) {
      triggerSuccess();
      setSuccessMsg(`Converted ${usablePts} points into ${formatPrice(res.convertedInr)} Wallet cash.`);
      setSuccessRef(`LYL-${Date.now().toString(36).toUpperCase().slice(-6)}`);
      setErrorMsg(null);
      setPointsInput(String(Math.min(MIN_LOYALTY_CONVERT_POINTS, Math.max(0, state.loyaltyPoints - usablePts))));
    } else {
      setErrorMsg(res.message);
    }
  };

  const quickPresets = [100, 200, state.loyaltyPoints].filter(
    (v, idx, arr) => v >= MIN_LOYALTY_CONVERT_POINTS && v <= state.loyaltyPoints && arr.indexOf(v) === idx
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.sm }]}
        >
          <FhIcon name="chevron-left" size={20} color={colors.ink} />
        </Pressable>
        <View style={styles.headerMeta}>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Loyalty Points</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            {LOYALTY_POINTS_PER_INR} pts = {formatPrice(1)} Wallet cash
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/wallet')}
          style={[styles.walletPill, { backgroundColor: colors.forestSoft, borderColor: colors.forestBorder, borderRadius: radii.pill }]}
        >
          <FhIcon name="wallet" size={13} color={colors.forest} />
          <Text style={[styles.walletPillText, { color: colors.forest }]}>
            {formatPrice(state.walletBalance)}
          </Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <UiStateOverlayBanner />

        {successMsg && successRef && (
          <SuccessStateCard
            title="Points converted to Wallet"
            message={successMsg}
            referenceId={successRef}
            actionLabel="Open Wallet"
            onAction={() => router.push('/wallet')}
            secondaryLabel="Dismiss"
            onSecondary={() => {
              setSuccessMsg(null);
              setSuccessRef(null);
            }}
          />
        )}

        {/* Balance Card */}
        <View style={[styles.balanceCard, { backgroundColor: colors.forest, borderRadius: radii.xl }]}>
          <View style={styles.balanceTop}>
            <View style={styles.coinWrap}>
              <FhIcon name="coin-loyalty" size={20} color={colors.inkOnDark} />
            </View>
            <View style={styles.rateTag}>
              <Text style={[styles.rateTagText, { color: colors.inkOnDark }]}>
                MIN {MIN_LOYALTY_CONVERT_POINTS} PTS
              </Text>
            </View>
          </View>
          <Text style={[styles.balLabel, { color: colors.inkOnDark }]}>AVAILABLE POINTS</Text>
          <Text style={[styles.balNum, { color: colors.inkOnDark }]}>{state.loyaltyPoints}</Text>
          <Text style={[styles.balSub, { color: colors.inkOnDark }]}>
            Redeemable value: {formatPrice(Math.floor(state.loyaltyPoints / LOYALTY_POINTS_PER_INR))} straight into your Wallet
          </Text>
        </View>

        {/* Interactive Converter Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.ink }]}>
            Convert Points to Wallet Money
          </Text>
          <Text style={[styles.cardSub, { color: colors.inkMuted }]}>
            Enter at least {MIN_LOYALTY_CONVERT_POINTS} points. Odd remainders stay safely in your balance.
          </Text>

          {quickPresets.length > 0 && (
            <View style={styles.presetRow}>
              {quickPresets.map((preset) => {
                const active = parsedPts === preset;
                return (
                  <Pressable
                    key={preset}
                    onPress={() => {
                      triggerLight();
                      setPointsInput(String(preset));
                      setErrorMsg(null);
                    }}
                    style={[
                      styles.presetPill,
                      {
                        backgroundColor: active ? colors.forest : colors.surfaceRaised,
                        borderColor: active ? colors.forest : colors.border,
                        borderRadius: radii.pill,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        { color: active ? colors.inkOnDark : colors.ink },
                      ]}
                    >
                      {preset === state.loyaltyPoints ? `Max (${preset})` : `${preset} pts`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          <View style={styles.convRow}>
            <View style={styles.convInputWrap}>
              <Text style={[styles.miniLabel, { color: colors.inkMuted }]}>POINTS</Text>
              <TextInput
                value={pointsInput}
                onChangeText={handleInputChange}
                keyboardType="number-pad"
                placeholder="100"
                placeholderTextColor={colors.inkSubtle}
                style={[
                  styles.convInput,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: errorMsg ? colors.danger : colors.borderStrong,
                    color: colors.ink,
                    borderRadius: radii.md,
                  },
                ]}
              />
            </View>

            <View style={styles.arrowMid}>
              <FhIcon name="arrow-right" size={18} color={colors.forest} />
            </View>

            <View
              style={[
                styles.convPreview,
                {
                  backgroundColor: colors.forestSoft,
                  borderColor: colors.forestBorder,
                  borderRadius: radii.md,
                },
              ]}
            >
              <Text style={[styles.miniLabel, { color: colors.forest }]}>WALLET CREDIT</Text>
              <Text style={[styles.previewAmount, { color: colors.forest }]}>
                {formatPrice(previewInr)}
              </Text>
            </View>
          </View>

          <InlineFieldError message={errorMsg} />

          <FhButton
            label={
              previewInr > 0
                ? `Convert ${usablePts} pts to ${formatPrice(previewInr)}`
                : 'Enter Points to Convert'
            }
            variant="primary"
            size="lg"
            icon="refresh"
            disabled={state.loyaltyPoints < MIN_LOYALTY_CONVERT_POINTS}
            onPress={handleConvert}
            fullWidth
          />
        </View>

        {/* How It Works */}
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>How It Works</Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
          ]}
        >
          {HOW_IT_WORKS.map((item, idx) => (
            <View
              key={item.step}
              style={[
                styles.ruleRow,
                {
                  borderBottomColor: colors.border,
                  borderBottomWidth: idx < HOW_IT_WORKS.length - 1 ? 1 : 0,
                },
              ]}
            >
              <View style={[styles.stepBadge, { backgroundColor: colors.surfaceSunken, borderRadius: radii.sm }]}>
                <Text style={[styles.stepText, { color: colors.forest }]}>{item.step}</Text>
              </View>
              <View style={styles.flexOne}>
                <Text style={[styles.ruleTitle, { color: colors.ink }]}>{item.title}</Text>
                <Text style={[styles.ruleDetail, { color: colors.inkMuted }]}>{item.detail}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Points Ledger */}
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>Points History</Text>
        {state.uiStateOverride === 'loading' ? (
          <View style={{ gap: 10 }}>
            <SkeletonBlock height={60} />
            <SkeletonBlock height={60} />
          </View>
        ) : (
          <View
            style={[
              styles.listCard,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
            ]}
          >
            {state.loyaltyHistory.map((entry, idx) => {
              const positive = entry.points >= 0;
              return (
                <View
                  key={entry.id}
                  style={[
                    styles.histRow,
                    {
                      borderBottomColor: colors.border,
                      borderBottomWidth: idx < state.loyaltyHistory.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.histIcon,
                      {
                        backgroundColor: positive ? colors.leafSoft : colors.warningBg,
                        borderRadius: radii.sm,
                      },
                    ]}
                  >
                    <FhIcon
                      name={positive ? 'coin-loyalty' : 'wallet'}
                      size={15}
                      color={positive ? colors.leaf : colors.warning}
                    />
                  </View>
                  <View style={styles.flexOne}>
                    <Text style={[styles.histTitle, { color: colors.ink }]}>{entry.title}</Text>
                    <Text style={[styles.histSub, { color: colors.inkMuted }]}>
                      {entry.referenceId} | {formatDate(entry.createdAt)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.histPts,
                      { color: positive ? colors.success : colors.warning },
                    ]}
                  >
                    {positive ? `+${entry.points}` : entry.points}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMeta: { flex: 1 },
  headerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 18,
    fontWeight: '800',
  },
  headerSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  walletPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  walletPillText: {
    fontFamily: nativeFonts.mono,
    fontSize: 12,
    fontWeight: '700',
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 36,
    gap: 14,
  },
  balanceCard: {
    padding: 18,
    gap: 6,
  },
  balanceTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  coinWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(247,246,240,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateTag: {
    borderRadius: 6,
    backgroundColor: 'rgba(247,246,240,0.16)',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  rateTagText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  balLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.8,
    opacity: 0.82,
  },
  balNum: {
    fontFamily: nativeFonts.mono,
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  balSub: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    opacity: 0.88,
  },
  card: {
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 16.5,
    fontWeight: '800',
  },
  cardSub: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    lineHeight: 18,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetPill: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  presetText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11.5,
    fontWeight: '700',
  },
  convRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  convInputWrap: {
    flex: 1,
    gap: 4,
  },
  miniLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  convInput: {
    borderWidth: 1,
    height: 50,
    paddingHorizontal: 12,
    fontFamily: nativeFonts.mono,
    fontSize: 18,
    fontWeight: '800',
  },
  arrowMid: {
    height: 50,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  convPreview: {
    flex: 1,
    borderWidth: 1,
    height: 50,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  previewAmount: {
    fontFamily: nativeFonts.mono,
    fontSize: 18,
    fontWeight: '800',
  },
  sectionTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
  },
  stepBadge: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontFamily: nativeFonts.mono,
    fontSize: 12,
    fontWeight: '800',
  },
  flexOne: { flex: 1 },
  ruleTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '700',
  },
  ruleDetail: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 2,
  },
  listCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  histRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  histIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  histTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '700',
  },
  histSub: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    marginTop: 2,
  },
  histPts: {
    fontFamily: nativeFonts.mono,
    fontSize: 15,
    fontWeight: '800',
  },
});
