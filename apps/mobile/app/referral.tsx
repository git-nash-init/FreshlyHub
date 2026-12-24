import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  FhButton,
  FhIcon,
  UiStateOverlayBanner,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

const STATUS_META = {
  first_order_done: { label: 'Earned', tone: 'success' as const },
  joined: { label: 'Joined', tone: 'info' as const },
  invited: { label: 'Pending', tone: 'warning' as const },
};

export default function ReferralScreen() {
  const router = useRouter();
  const { state, colors, radii, formatPrice } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();
  const [copied, setCopied] = useState(false);

  const stats = state.referralStats;

  const handleCopy = async () => {
    triggerSuccess();
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(stats.referralCode);
      }
    } catch {
      // Fallback still confirms visual copy action inside preview environments
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  const handleShare = async () => {
    triggerLight();
    try {
      await Share.share({
        message: `Use my FreshlyHub code ${stats.referralCode} for ${formatPrice(stats.friendDiscountInr)} off your first fresh grocery order in Assam: ${stats.shareUrl}`,
        title: 'FreshlyHub Referral Invite',
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const steps = [
    {
      num: '1',
      title: 'Share your personal code',
      desc: `Send ${stats.referralCode} to friends or neighbors in Guwahati, Jorhat, Dibrugarh, Silchar, or Tezpur.`,
    },
    {
      num: '2',
      title: 'Friend places first basket',
      desc: `They receive ${formatPrice(stats.friendDiscountInr)} off their first order on FreshlyHub.`,
    },
    {
      num: '3',
      title: 'Instant Wallet credit',
      desc: `You earn ${formatPrice(stats.bonusPerInviteInr)} credited directly into your FreshlyHub Wallet.`,
    },
  ];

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
        <View style={styles.flexOne}>
          <Text style={[styles.headerTitle, { color: colors.ink }]}>Refer & Earn</Text>
          <Text style={[styles.headerSub, { color: colors.inkMuted }]}>
            Give {formatPrice(stats.friendDiscountInr)}, get {formatPrice(stats.bonusPerInviteInr)}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <UiStateOverlayBanner />

        {/* Hero Referral Code Card */}
        <View style={[styles.heroCard, { backgroundColor: colors.forest, borderRadius: radii.xl }]}>
          <View style={styles.heroIconWrap}>
            <FhIcon name="gift-refer" size={24} color={colors.inkOnDark} />
          </View>
          <Text style={[styles.heroTitle, { color: colors.inkOnDark }]}>
            Share morning freshness with neighbors
          </Text>
          <Text style={[styles.heroDesc, { color: colors.inkOnDark }]}>
            Earn {formatPrice(stats.bonusPerInviteInr)} in Wallet cash every time an invited friend completes their first order.
          </Text>

          <View
            style={[
              styles.codeBox,
              {
                backgroundColor: 'rgba(247,246,240,0.14)',
                borderColor: 'rgba(247,246,240,0.34)',
                borderRadius: radii.md,
              },
            ]}
          >
            <View>
              <Text style={[styles.codeLabel, { color: colors.inkOnDark }]}>YOUR CODE</Text>
              <Text style={[styles.codeValue, { color: colors.inkOnDark }]}>
                {stats.referralCode}
              </Text>
            </View>
            <Pressable
              onPress={handleCopy}
              style={[
                styles.copyBtn,
                {
                  backgroundColor: copied ? colors.leaf : colors.surface,
                  borderRadius: radii.sm,
                },
              ]}
            >
              <FhIcon
                name={copied ? 'check' : 'copy'}
                size={14}
                color={copied ? colors.inkOnDark : colors.forest}
              />
              <Text
                style={[
                  styles.copyText,
                  { color: copied ? colors.inkOnDark : colors.forest },
                ]}
              >
                {copied ? 'Copied' : 'Copy'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.shareActions}>
            <FhButton
              label="Share Invite Link"
              variant="accent"
              size="md"
              icon="share"
              onPress={handleShare}
              fullWidth
            />
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsGrid}>
          <View style={[styles.statTile, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg }]}>
            <Text style={[styles.statNum, { color: colors.ink }]}>{stats.totalInvited}</Text>
            <Text style={[styles.statLabel, { color: colors.inkMuted }]}>Friends Invited</Text>
          </View>
          <View style={[styles.statTile, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg }]}>
            <Text style={[styles.statNum, { color: colors.leaf }]}>{stats.completedOrders}</Text>
            <Text style={[styles.statLabel, { color: colors.inkMuted }]}>Completed</Text>
          </View>
          <View style={[styles.statTile, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg }]}>
            <Text style={[styles.statNum, { color: colors.forest }]}>
              {formatPrice(stats.totalEarnedInr)}
            </Text>
            <Text style={[styles.statLabel, { color: colors.inkMuted }]}>Earned Cash</Text>
          </View>
        </View>

        {/* Explainer Steps */}
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>How It Works</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg }]}>
          {steps.map((step, idx) => (
            <View
              key={step.num}
              style={[
                styles.stepRow,
                {
                  borderBottomColor: colors.border,
                  borderBottomWidth: idx < steps.length - 1 ? 1 : 0,
                },
              ]}
            >
              <View style={[styles.stepDot, { backgroundColor: colors.forestSoft, borderRadius: radii.sm }]}>
                <Text style={[styles.stepNum, { color: colors.forest }]}>{step.num}</Text>
              </View>
              <View style={styles.flexOne}>
                <Text style={[styles.stepTitle, { color: colors.ink }]}>{step.title}</Text>
                <Text style={[styles.stepDesc, { color: colors.inkMuted }]}>{step.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Invited Friends */}
        <View style={styles.listHead}>
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>Invited Friends</Text>
          <Text style={[styles.pendingText, { color: colors.warning }]}>
            {stats.pendingRewards} pending
          </Text>
        </View>

        <View style={[styles.listCard, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg }]}>
          {stats.recentInvites.map((inv, idx) => {
            const meta = STATUS_META[inv.status];
            const badgeBg =
              meta.tone === 'success'
                ? colors.successBg
                : meta.tone === 'info'
                  ? colors.infoBg
                  : colors.warningBg;
            const badgeFg =
              meta.tone === 'success'
                ? colors.success
                : meta.tone === 'info'
                  ? colors.info
                  : colors.warning;

            return (
              <View
                key={`${inv.name}-${inv.date}`}
                style={[
                  styles.inviteRow,
                  {
                    borderBottomColor: colors.border,
                    borderBottomWidth: idx < stats.recentInvites.length - 1 ? 1 : 0,
                  },
                ]}
              >
                <View style={[styles.inviteAvatar, { backgroundColor: colors.surfaceSunken, borderRadius: radii.sm }]}>
                  <Text style={[styles.avatarText, { color: colors.forest }]}>
                    {inv.name.slice(0, 1).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.flexOne}>
                  <Text style={[styles.inviteName, { color: colors.ink }]}>{inv.name}</Text>
                  <Text style={[styles.inviteDate, { color: colors.inkMuted }]}>
                    Invited {inv.date}
                  </Text>
                </View>
                <View style={styles.inviteRight}>
                  <View style={[styles.statusBadge, { backgroundColor: badgeBg, borderRadius: radii.pill }]}>
                    <Text style={[styles.statusText, { color: badgeFg }]}>{meta.label}</Text>
                  </View>
                  {inv.rewardInr > 0 && (
                    <Text style={[styles.rewardAmt, { color: colors.success }]}>
                      +{formatPrice(inv.rewardInr)}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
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
  flexOne: { flex: 1 },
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
  heroIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(247,246,240,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 27,
  },
  heroDesc: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    opacity: 0.9,
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 4,
  },
  codeLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.8,
    opacity: 0.8,
  },
  codeValue: {
    fontFamily: nativeFonts.mono,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  copyText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '800',
  },
  shareActions: {
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statTile: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 2,
  },
  statNum: {
    fontFamily: nativeFonts.mono,
    fontSize: 19,
    fontWeight: '800',
  },
  statLabel: {
    fontFamily: nativeFonts.body,
    fontSize: 11,
    textAlign: 'center',
  },
  sectionTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 16,
    fontWeight: '800',
  },
  card: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
  },
  stepDot: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: {
    fontFamily: nativeFonts.mono,
    fontSize: 12.5,
    fontWeight: '800',
  },
  stepTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '700',
  },
  stepDesc: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 2,
  },
  listHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  pendingText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  listCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  inviteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inviteAvatar: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '800',
  },
  inviteName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14,
    fontWeight: '700',
  },
  inviteDate: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  inviteRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  rewardAmt: {
    fontFamily: nativeFonts.mono,
    fontSize: 12,
    fontWeight: '800',
  },
});
