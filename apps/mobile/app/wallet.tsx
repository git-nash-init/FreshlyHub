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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  EmptyStateView,
  FhButton,
  FhIcon,
  InlineFieldError,
  SkeletonBlock,
  SuccessStateCard,
  UiStateOverlayBanner,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

type LedgerFilter = 'all' | 'credit' | 'debit';

const BONUS_TIERS = [
  { amount: 500, label: '₹500', bonusPct: 0, note: 'Quick reload' },
  { amount: 1000, label: '₹1,000', bonusPct: 5, note: '+5% bonus' },
  { amount: 2500, label: '₹2,500', bonusPct: 5, note: '+5% bonus' },
  { amount: 5000, label: '₹5,000', bonusPct: 5, note: '+5% bonus' },
];

function formatLedgerDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function WalletScreen() {
  const router = useRouter();
  const { state, store, colors, radii, formatPrice } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [filter, setFilter] = useState<LedgerFilter>('all');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [amountInput, setAmountInput] = useState('1000');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [lastTopupRef, setLastTopupRef] = useState<string | null>(null);

  const filteredTx = useMemo(() => {
    if (filter === 'all') return state.walletTransactions;
    return state.walletTransactions.filter((t) => t.type === filter);
  }, [filter, state.walletTransactions]);

  const parsedAmount = Number(amountInput.replace(/[^0-9]/g, ''));
  const estimatedBonus = parsedAmount >= 1000 ? Math.round(parsedAmount * 0.05) : 0;

  const totals = useMemo(() => {
    let credited = 0;
    let debited = 0;
    for (const tx of state.walletTransactions) {
      if (tx.type === 'credit') credited += tx.amount;
      else debited += tx.amount;
    }
    return { credited, debited };
  }, [state.walletTransactions]);

  const validateAmount = (raw: string): string | null => {
    const clean = Number(raw.replace(/[^0-9]/g, ''));
    if (!raw.trim()) return 'Enter a reload amount to continue.';
    if (!Number.isFinite(clean) || clean < 100) {
      return 'Minimum wallet reload amount is INR 100.';
    }
    if (clean > 25000) {
      return 'Maximum single reload is INR 25,000 for account safety.';
    }
    return null;
  };

  const handleAmountChange = (text: string) => {
    const numeric = text.replace(/[^0-9]/g, '').slice(0, 6);
    setAmountInput(numeric);
    setFieldError(numeric.length > 0 ? validateAmount(numeric) : null);
  };

  const handleAddFunds = () => {
    const err = validateAmount(amountInput);
    if (err) {
      setFieldError(err);
      return;
    }
    const ok = store.addWalletFund(parsedAmount);
    if (ok) {
      triggerSuccess();
      setLastTopupRef(`WAL-${Date.now().toString(36).toUpperCase().slice(-6)}`);
      setSheetOpen(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.sm }]}
        >
          <FhIcon name="chevron-left" size={20} color={colors.ink} />
        </Pressable>
        <View style={styles.headerMeta}>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>FreshlyHub Wallet</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>Instant checkout & refunds</Text>
        </View>
        <FhButton
          label="Add Fund"
          size="sm"
          variant="primary"
          icon="plus"
          onPress={() => {
            setFieldError(null);
            setSheetOpen(true);
          }}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <UiStateOverlayBanner />

        {lastTopupRef && (
          <SuccessStateCard
            title="Wallet reload successful"
            message="Your new balance and any Fresh Club bonus are ready for instant checkout."
            referenceId={lastTopupRef}
            actionLabel="Done"
            onAction={() => setLastTopupRef(null)}
          />
        )}

        {/* Forest Balance Hero Card */}
        <View style={[styles.heroCard, { backgroundColor: colors.forest, borderRadius: radii.xl }]}>
          <View style={styles.heroTop}>
            <View style={styles.heroBadge}>
              <FhIcon name="shield-check" size={13} color={colors.inkOnDark} />
              <Text style={[styles.heroBadgeText, { color: colors.inkOnDark }]}>
                SECURED WALLET
              </Text>
            </View>
            <Text style={[styles.heroTier, { color: colors.inkOnDark }]}>
              {state.user.memberTier === 'fresh_club' ? 'FRESH CLUB 5% BONUS' : 'STANDARD'}
            </Text>
          </View>

          <Text style={[styles.balanceLabel, { color: colors.inkOnDark }]}>AVAILABLE BALANCE</Text>
          <Text style={[styles.balanceValue, { color: colors.inkOnDark }]}>
            {formatPrice(state.walletBalance, state.currency === 'USD')}
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statLabel, { color: colors.inkOnDark }]}>Total Added</Text>
              <Text style={[styles.statVal, { color: colors.inkOnDark }]}>
                +{formatPrice(totals.credited)}
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: 'rgba(247,246,240,0.22)' }]} />
            <View style={styles.statBox}>
              <Text style={[styles.statLabel, { color: colors.inkOnDark }]}>Orders Paid</Text>
              <Text style={[styles.statVal, { color: colors.inkOnDark }]}>
                -{formatPrice(totals.debited)}
              </Text>
            </View>
          </View>

          <View style={styles.heroBtns}>
            <FhButton
              label="Add Funds Now"
              variant="accent"
              size="md"
              icon="plus"
              onPress={() => {
                setFieldError(null);
                setSheetOpen(true);
              }}
              style={styles.flexOne}
            />
            <FhButton
              label="Rewards"
              variant="secondary"
              size="md"
              icon="coin-loyalty"
              onPress={() => router.push('/rewards')}
              style={styles.heroGhostBtn}
            />
          </View>
        </View>

        {/* Bonus Tier Strip */}
        <View
          style={[
            styles.perkStrip,
            { backgroundColor: colors.forestSoft, borderColor: colors.forestBorder, borderRadius: radii.md },
          ]}
        >
          <FhIcon name="percent" size={16} color={colors.forest} />
          <Text style={[styles.perkText, { color: colors.forest }]}>
            Reload {formatPrice(1000)} or more to unlock an instant 5% Fresh Club bonus credit.
          </Text>
        </View>

        {/* Ledger Filter Tabs */}
        <View style={styles.ledgerHead}>
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>Transaction Ledger</Text>
          <Text style={[styles.countText, { color: colors.inkMuted }]}>
            {filteredTx.length} entries
          </Text>
        </View>

        <View style={styles.filterRow}>
          {(['all', 'credit', 'debit'] as LedgerFilter[]).map((key) => {
            const active = filter === key;
            const label = key === 'all' ? 'All' : key === 'credit' ? 'Credit' : 'Debit';
            return (
              <Pressable
                key={key}
                onPress={() => {
                  triggerLight();
                  setFilter(key);
                }}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? colors.forest : colors.surface,
                    borderColor: active ? colors.forest : colors.border,
                    borderRadius: radii.pill,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? colors.inkOnDark : colors.inkSecondary },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Ledger List */}
        {state.uiStateOverride === 'loading' ? (
          <View style={{ gap: 10 }}>
            <SkeletonBlock height={66} />
            <SkeletonBlock height={66} />
            <SkeletonBlock height={66} />
          </View>
        ) : filteredTx.length === 0 ? (
          <EmptyStateView
            icon="wallet"
            title="No transactions in this filter"
            message="Reload your wallet or complete an order to see ledger activity here."
            actionLabel="Show All"
            onAction={() => setFilter('all')}
          />
        ) : (
          <View
            style={[
              styles.ledgerCard,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
            ]}
          >
            {filteredTx.map((tx, idx) => {
              const isCredit = tx.type === 'credit';
              return (
                <View
                  key={tx.id}
                  style={[
                    styles.txRow,
                    {
                      borderBottomColor: colors.border,
                      borderBottomWidth: idx < filteredTx.length - 1 ? 1 : 0,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.txIcon,
                      {
                        backgroundColor: isCredit ? colors.successBg : colors.vermilionSoft,
                        borderRadius: radii.sm,
                      },
                    ]}
                  >
                    <FhIcon
                      name={isCredit ? 'plus' : 'minus'}
                      size={16}
                      color={isCredit ? colors.success : colors.vermilion}
                    />
                  </View>
                  <View style={styles.txCopy}>
                    <Text numberOfLines={1} style={[styles.txTitle, { color: colors.ink }]}>
                      {tx.title}
                    </Text>
                    <Text numberOfLines={1} style={[styles.txSub, { color: colors.inkMuted }]}>
                      {tx.description} | {formatLedgerDate(tx.createdAt)}
                    </Text>
                    <Text style={[styles.txRef, { color: colors.inkSubtle }]}>
                      {tx.referenceId}
                    </Text>
                  </View>
                  <View style={styles.txAmountCol}>
                    <Text
                      style={[
                        styles.txAmount,
                        { color: isCredit ? colors.success : colors.ink },
                      ]}
                    >
                      {isCredit ? '+' : '-'}{formatPrice(tx.amount)}
                    </Text>
                    <Text style={[styles.txBal, { color: colors.inkSubtle }]}>
                      Bal {formatPrice(tx.balanceAfter)}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Add Fund Sheet */}
      <Modal
        visible={sheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSheetOpen(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSheetOpen(false)} />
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
            <View style={styles.sheetHead}>
              <View>
                <Text style={[styles.sheetTitle, { color: colors.ink }]}>Add Wallet Funds</Text>
                <Text style={[styles.sheetSub, { color: colors.inkMuted }]}>
                  Select a bonus tier or enter a custom INR amount
                </Text>
              </View>
              <Pressable onPress={() => setSheetOpen(false)} hitSlop={10}>
                <FhIcon name="close" size={20} color={colors.inkSecondary} />
              </Pressable>
            </View>

            <View style={styles.tierGrid}>
              {BONUS_TIERS.map((tier) => {
                const selected = parsedAmount === tier.amount;
                return (
                  <Pressable
                    key={tier.amount}
                    onPress={() => {
                      triggerLight();
                      setAmountInput(String(tier.amount));
                      setFieldError(null);
                    }}
                    style={[
                      styles.tierCard,
                      {
                        backgroundColor: selected ? colors.forestSoft : colors.surfaceRaised,
                        borderColor: selected ? colors.forest : colors.border,
                        borderRadius: radii.md,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tierAmt,
                        { color: selected ? colors.forest : colors.ink },
                      ]}
                    >
                      {tier.label}
                    </Text>
                    <Text
                      style={[
                        styles.tierNote,
                        { color: tier.bonusPct > 0 ? colors.leaf : colors.inkMuted },
                      ]}
                    >
                      {tier.note}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.inkSecondary }]}>
                CUSTOM AMOUNT (INR)
              </Text>
              <TextInput
                value={amountInput}
                onChangeText={handleAmountChange}
                keyboardType="number-pad"
                placeholder="Enter amount (100 to 25000)"
                placeholderTextColor={colors.inkSubtle}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surfaceRaised,
                    borderColor: fieldError ? colors.danger : colors.borderStrong,
                    color: colors.ink,
                    borderRadius: radii.md,
                  },
                ]}
              />
              <InlineFieldError message={fieldError} />
            </View>

            <View
              style={[
                styles.previewBox,
                { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: radii.md },
              ]}
            >
              <View style={styles.previewRow}>
                <Text style={[styles.previewLabel, { color: colors.inkMuted }]}>Reload amount</Text>
                <Text style={[styles.previewVal, { color: colors.ink }]}>
                  {formatPrice(Number.isFinite(parsedAmount) ? parsedAmount : 0)}
                </Text>
              </View>
              <View style={styles.previewRow}>
                <Text style={[styles.previewLabel, { color: colors.inkMuted }]}>Fresh Club bonus (5%)</Text>
                <Text style={[styles.previewVal, { color: colors.success }]}>
                  +{formatPrice(estimatedBonus)}
                </Text>
              </View>
              <View style={[styles.previewDiv, { backgroundColor: colors.border }]} />
              <View style={styles.previewRow}>
                <Text style={[styles.previewTotalLabel, { color: colors.ink }]}>Total credited</Text>
                <Text style={[styles.previewTotalVal, { color: colors.forest }]}>
                  {formatPrice((Number.isFinite(parsedAmount) ? parsedAmount : 0) + estimatedBonus)}
                </Text>
              </View>
            </View>

            <FhButton
              label={`Add ${formatPrice(Number.isFinite(parsedAmount) ? parsedAmount : 0)} via UPI`}
              variant="primary"
              size="lg"
              icon="shield-check"
              onPress={handleAddFunds}
              fullWidth
            />
          </View>
        </View>
      </Modal>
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
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 36,
    gap: 14,
  },
  heroCard: {
    padding: 18,
    gap: 10,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(247,246,240,0.16)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  heroBadgeText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  heroTier: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
    opacity: 0.9,
  },
  balanceLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.8,
    opacity: 0.8,
    marginTop: 6,
  },
  balanceValue: {
    fontFamily: nativeFonts.mono,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(247,246,240,0.12)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 2,
  },
  statBox: {
    flex: 1,
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    marginHorizontal: 12,
  },
  statLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    opacity: 0.82,
  },
  statVal: {
    fontFamily: nativeFonts.mono,
    fontSize: 15,
    fontWeight: '800',
  },
  heroBtns: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  flexOne: { flex: 1 },
  heroGhostBtn: {
    minWidth: 112,
  },
  perkStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  perkText: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
  ledgerHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 16.5,
    fontWeight: '800',
  },
  countText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterPill: {
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  filterText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  ledgerCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  txIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txCopy: {
    flex: 1,
    gap: 2,
  },
  txTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '700',
  },
  txSub: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
  },
  txRef: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
  },
  txAmountCol: {
    alignItems: 'flex-end',
    gap: 2,
  },
  txAmount: {
    fontFamily: nativeFonts.mono,
    fontSize: 14.5,
    fontWeight: '800',
  },
  txBal: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 28,
    gap: 14,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 19,
    fontWeight: '800',
  },
  sheetSub: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    marginTop: 2,
  },
  tierGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tierCard: {
    width: '48%',
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: 12,
    gap: 2,
  },
  tierAmt: {
    fontFamily: nativeFonts.mono,
    fontSize: 16,
    fontWeight: '800',
  },
  tierNote: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    fontWeight: '600',
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: nativeFonts.mono,
    fontSize: 16,
    fontWeight: '700',
  },
  previewBox: {
    borderWidth: 1,
    padding: 12,
    gap: 7,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
  },
  previewVal: {
    fontFamily: nativeFonts.mono,
    fontSize: 13.5,
    fontWeight: '700',
  },
  previewDiv: {
    height: 1,
    marginVertical: 2,
  },
  previewTotalLabel: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '800',
  },
  previewTotalVal: {
    fontFamily: nativeFonts.mono,
    fontSize: 16,
    fontWeight: '800',
  },
});
