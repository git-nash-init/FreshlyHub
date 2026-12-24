import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import type { IconName } from '@freshlyhub/icons';
import {
  FhButton,
  FhIcon,
  UiStateOverlayBanner,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

interface NavTileItem {
  key: string;
  label: string;
  subtitle: string;
  icon: IconName;
  route: string;
  badge?: string;
  badgeTone?: 'vermilion' | 'forest';
}

export default function AccountScreen() {
  const router = useRouter();
  const {
    state,
    store,
    colors,
    radii,
    bill,
    unreadNotifications,
    unreadChats,
    formatPrice,
    activeHub,
  } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();
  const [signOutOpen, setSignOutOpen] = useState(false);

  const isSignedIn = state.user.isAuthenticated && !state.user.isGuest;
  const initials = state.user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'FH';

  const quickNavTiles: NavTileItem[] = [
    {
      key: 'orders',
      label: 'Orders',
      subtitle: `${state.orders.length} total`,
      icon: 'box',
      route: '/(tabs)/orders',
      badge: state.orders.some((o) => o.status === 'out_for_delivery') ? 'LIVE' : undefined,
      badgeTone: 'vermilion',
    },
    {
      key: 'addresses',
      label: 'Addresses',
      subtitle: `${state.addresses.length} saved`,
      icon: 'location-pin',
      route: '/addresses',
    },
    {
      key: 'wishlist',
      label: 'Wishlist',
      subtitle: `${state.wishlistIds.length} saved`,
      icon: 'heart',
      route: '/wishlist',
    },
    {
      key: 'compare',
      label: 'Compare',
      subtitle: `${state.compareIds.length} of 4 items`,
      icon: 'compare',
      route: '/compare',
    },
    {
      key: 'referral',
      label: 'Refer & Earn',
      subtitle: `Get ${formatPrice(state.referralStats.bonusPerInviteInr)} each`,
      icon: 'gift-refer',
      route: '/referral',
    },
    {
      key: 'inbox',
      label: 'Inbox',
      subtitle: 'Rider & hub chat',
      icon: 'chat',
      route: '/inbox',
      badge: unreadChats > 0 ? String(unreadChats) : undefined,
      badgeTone: 'vermilion',
    },
    {
      key: 'support',
      label: 'Support Tickets',
      subtitle: 'Help, FAQ & desk',
      icon: 'headset',
      route: '/support',
    },
    {
      key: 'notifications',
      label: 'Notifications',
      subtitle: unreadNotifications > 0 ? `${unreadNotifications} unread` : 'All caught up',
      icon: 'bell',
      route: '/notifications',
      badge: unreadNotifications > 0 ? String(unreadNotifications) : undefined,
      badgeTone: 'forest',
    },
    {
      key: 'settings',
      label: 'Settings',
      subtitle: `${state.locale.toUpperCase()} | ${state.currency} | ${state.theme}`,
      icon: 'globe',
      route: '/settings',
    },
    {
      key: 'legal',
      label: 'Legal Docs & Blog',
      subtitle: 'Policies & journal',
      icon: 'doc-legal',
      route: '/legal/terms',
    },
  ];

  const handleOpenRoute = (route: string) => {
    triggerLight();
    router.push(route as never);
  };

  const handleConfirmSignOut = async () => {
    triggerSuccess();
    setSignOutOpen(false);
    await store.signOut();
  };

  const bottomPad = bill.itemCount > 0 ? 148 : 96;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
      >
        {/* Top Bar */}
        <View style={styles.topRow}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.inkMuted }]}>FRESHLYHUB 2.0</Text>
            <Text style={[styles.title, { color: colors.ink }]}>Account Hub</Text>
          </View>
          <Pressable
            onPress={() => handleOpenRoute('/notifications')}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={[
              styles.iconBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.md,
              },
            ]}
          >
            <FhIcon name="bell" size={20} color={colors.ink} />
            {unreadNotifications > 0 && (
              <View style={[styles.notifDot, { backgroundColor: colors.vermilion }]} />
            )}
          </Pressable>
        </View>

        <UiStateOverlayBanner />

        {/* Profile Card */}
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.xl,
            },
          ]}
        >
          <View style={styles.profileTop}>
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: isSignedIn ? colors.forest : colors.surfaceSunken,
                  borderRadius: radii.lg,
                },
              ]}
            >
              {isSignedIn ? (
                <Text style={[styles.avatarText, { color: colors.inkOnDark }]}>{initials}</Text>
              ) : (
                <FhIcon name="user" size={24} color={colors.inkMuted} />
              )}
            </View>

            <View style={styles.profileMeta}>
              <View style={styles.nameRow}>
                <Text numberOfLines={1} style={[styles.userName, { color: colors.ink }]}>
                  {isSignedIn ? state.user.name : 'Guest Shopper'}
                </Text>
                {isSignedIn && state.user.memberTier === 'fresh_club' && (
                  <View
                    style={[
                      styles.memberBadge,
                      {
                        backgroundColor: colors.goldBg,
                        borderColor: colors.gold,
                        borderRadius: radii.xs,
                      },
                    ]}
                  >
                    <Text style={[styles.memberText, { color: colors.gold }]}>FRESH CLUB</Text>
                  </View>
                )}
              </View>
              <Text numberOfLines={1} style={[styles.userSub, { color: colors.inkMuted }]}>
                {isSignedIn
                  ? `+91 ${state.user.phone} | ${state.user.email}`
                  : 'Sign in to access Wallet, saved orders, and loyalty cash.'}
              </Text>
              <View style={styles.hubLine}>
                <FhIcon name="store-hub" size={12} color={colors.leaf} />
                <Text numberOfLines={1} style={[styles.hubText, { color: colors.leaf }]}>
                  {activeHub.name} ({activeHub.etaMins} mins)
                </Text>
              </View>
            </View>
          </View>

          {isSignedIn ? (
            <View style={styles.profileActions}>
              <FhButton
                label="Edit Profile"
                variant="secondary"
                size="sm"
                icon="edit"
                onPress={() => handleOpenRoute('/settings')}
                style={styles.flexBtn}
              />
              <FhButton
                label="Manage Hubs"
                variant="ghost"
                size="sm"
                icon="location-pin"
                onPress={() => handleOpenRoute('/addresses')}
                style={styles.flexBtn}
              />
            </View>
          ) : (
            <View style={styles.profileActions}>
              <FhButton
                label="Sign In with OTP"
                variant="primary"
                size="md"
                iconRight="arrow-right"
                onPress={() => handleOpenRoute('/(auth)/login')}
                fullWidth
              />
            </View>
          )}
        </View>

        {/* Deep Forest Wallet + Loyalty Summary Row */}
        <View style={styles.summaryRow}>
          <Pressable
            onPress={() => handleOpenRoute('/wallet')}
            accessibilityRole="button"
            accessibilityLabel="Open FreshlyHub Wallet"
            style={({ pressed }) => [
              styles.forestCard,
              {
                backgroundColor: colors.forest,
                borderRadius: radii.lg,
                opacity: pressed ? 0.94 : 1,
              },
            ]}
          >
            <View style={styles.forestHead}>
              <View style={styles.forestIconWrap}>
                <FhIcon name="wallet" size={16} color={colors.inkOnDark} />
              </View>
              <FhIcon name="chevron-right" size={15} color={colors.inkOnDark} />
            </View>
            <Text style={[styles.forestLabel, { color: colors.inkOnDark }]}>WALLET BALANCE</Text>
            <Text style={[styles.forestValue, { color: colors.inkOnDark }]}>
              {formatPrice(state.walletBalance)}
            </Text>
            <Text style={[styles.forestHint, { color: colors.inkOnDark }]}>
              Tap to reload + 5% bonus
            </Text>
          </Pressable>

          <Pressable
            onPress={() => handleOpenRoute('/rewards')}
            accessibilityRole="button"
            accessibilityLabel="Open Loyalty Points"
            style={({ pressed }) => [
              styles.forestCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.forestBorder,
                borderWidth: 1,
                borderRadius: radii.lg,
                opacity: pressed ? 0.94 : 1,
              },
            ]}
          >
            <View style={styles.forestHead}>
              <View
                style={[
                  styles.forestIconWrap,
                  { backgroundColor: colors.forestSoft },
                ]}
              >
                <FhIcon name="coin-loyalty" size={16} color={colors.forest} />
              </View>
              <FhIcon name="chevron-right" size={15} color={colors.forest} />
            </View>
            <Text style={[styles.forestLabel, { color: colors.inkMuted }]}>LOYALTY POINTS</Text>
            <Text style={[styles.forestValue, { color: colors.forest }]}>
              {state.loyaltyPoints} pts
            </Text>
            <Text style={[styles.forestHint, { color: colors.leaf }]}>
              Worth {formatPrice(Math.floor(state.loyaltyPoints / 2))} cash
            </Text>
          </Pressable>
        </View>

        {/* Quick Navigation Grid */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>Your Hub Shortcuts</Text>
          <Text style={[styles.sectionMeta, { color: colors.inkMuted }]}>10 tools</Text>
        </View>

        <View
          style={[
            styles.navList,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
            },
          ]}
        >
          {quickNavTiles.map((item, idx) => (
            <Pressable
              key={item.key}
              onPress={() => handleOpenRoute(item.route)}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              style={({ pressed }) => [
                styles.navRow,
                {
                  backgroundColor: pressed ? colors.surfaceSunken : 'transparent',
                  borderBottomColor: colors.border,
                  borderBottomWidth: idx < quickNavTiles.length - 1 ? 1 : 0,
                },
              ]}
            >
              <View
                style={[
                  styles.navIcon,
                  { backgroundColor: colors.surfaceRaised, borderRadius: radii.sm },
                ]}
              >
                <FhIcon name={item.icon} size={18} color={colors.forest} />
              </View>
              <View style={styles.navCopy}>
                <Text style={[styles.navLabel, { color: colors.ink }]}>{item.label}</Text>
                <Text numberOfLines={1} style={[styles.navSub, { color: colors.inkMuted }]}>
                  {item.subtitle}
                </Text>
              </View>
              {item.badge ? (
                <View
                  style={[
                    styles.navBadge,
                    {
                      backgroundColor:
                        item.badgeTone === 'vermilion' ? colors.vermilion : colors.forestSoft,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.navBadgeText,
                      {
                        color:
                          item.badgeTone === 'vermilion' ? colors.inkOnAccent : colors.forest,
                      },
                    ]}
                  >
                    {item.badge}
                  </Text>
                </View>
              ) : null}
              <FhIcon name="chevron-right" size={16} color={colors.inkSubtle} />
            </Pressable>
          ))}
        </View>

        {/* Subtle UI State Drawer Trigger & Maintenance Link */}
        <View
          style={[
            styles.utilityCard,
            {
              backgroundColor: colors.surfaceRaised,
              borderColor: colors.border,
              borderRadius: radii.lg,
            },
          ]}
        >
          <View style={styles.utilityRow}>
            <View style={styles.utilityMeta}>
              <FhIcon name="filter" size={16} color={colors.inkSecondary} />
              <View style={styles.flexOne}>
                <Text style={[styles.utilityTitle, { color: colors.ink }]}>
                  UI State Preview ({state.uiStateOverride})
                </Text>
                <Text style={[styles.utilitySub, { color: colors.inkMuted }]}>
                  Use the floating QA States pill at the bottom right to test all 10 states.
                </Text>
              </View>
            </View>
            {state.uiStateOverride !== 'default' && (
              <FhButton
                label="Reset"
                size="sm"
                variant="secondary"
                onPress={() => store.setUiStateOverride('default')}
              />
            )}
          </View>
          <View style={[styles.utilityDivider, { backgroundColor: colors.border }]} />
          <View style={styles.utilityLinks}>
            <Pressable
              onPress={() => handleOpenRoute('/legal/blog')}
              style={styles.utilLinkBtn}
            >
              <FhIcon name="leaf" size={14} color={colors.forest} />
              <Text style={[styles.utilLinkText, { color: colors.forest }]}>Kitchen Journal</Text>
            </Pressable>
            <Pressable
              onPress={() => handleOpenRoute('/maintenance')}
              style={styles.utilLinkBtn}
            >
              <FhIcon name="refresh" size={14} color={colors.inkSecondary} />
              <Text style={[styles.utilLinkText, { color: colors.inkSecondary }]}>
                Maintenance View
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Sign Out */}
        {isSignedIn && (
          <FhButton
            label="Sign Out of FreshlyHub"
            variant="secondary"
            icon="logout"
            onPress={() => setSignOutOpen(true)}
            fullWidth
            style={{ borderColor: colors.dangerBorder }}
            textStyle={{ color: colors.danger }}
          />
        )}

        <Text style={[styles.versionNote, { color: colors.inkSubtle }]}>
          FreshlyHub 2.0.0 | Guwahati Hub Network | Built without third-party clutter
        </Text>
      </ScrollView>

      {/* Sign Out Confirmation Modal */}
      <Modal
        visible={signOutOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSignOutOpen(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSignOutOpen(false)} />
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.xl,
              },
            ]}
          >
            <View
              style={[
                styles.modalIcon,
                { backgroundColor: colors.dangerBg, borderRadius: radii.md },
              ]}
            >
              <FhIcon name="logout" size={24} color={colors.danger} />
            </View>
            <Text style={[styles.modalTitle, { color: colors.ink }]}>Sign out now?</Text>
            <Text style={[styles.modalSub, { color: colors.inkMuted }]}>
              Your basket stays ready for your next visit. Wallet balance stays safely linked to your account.
            </Text>
            <View style={styles.modalActions}>
              <FhButton
                label="Keep Shopping"
                variant="secondary"
                onPress={() => setSignOutOpen(false)}
                style={styles.flexBtn}
              />
              <FhButton
                label="Sign Out"
                variant="danger"
                onPress={handleConfirmSignOut}
                style={styles.flexBtn}
              />
            </View>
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
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  title: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginTop: 1,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  profileCard: {
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 20,
    fontWeight: '800',
  },
  profileMeta: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  userName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 18,
    fontWeight: '800',
  },
  memberBadge: {
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  memberText: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  userSub: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
  },
  hubLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 1,
  },
  hubText: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  profileActions: {
    flexDirection: 'row',
    gap: 8,
  },
  flexBtn: {
    flex: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  forestCard: {
    flex: 1,
    padding: 14,
    gap: 4,
  },
  forestHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  forestIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: 'rgba(247, 246, 240, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  forestLabel: {
    fontFamily: nativeFonts.mono,
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.7,
    opacity: 0.85,
  },
  forestValue: {
    fontFamily: nativeFonts.mono,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  forestHint: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    opacity: 0.86,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 16,
    fontWeight: '800',
  },
  sectionMeta: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '600',
  },
  navList: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  navIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navCopy: {
    flex: 1,
    gap: 1,
  },
  navLabel: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 14.5,
    fontWeight: '700',
  },
  navSub: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
  },
  navBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  navBadgeText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  utilityCard: {
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  utilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  utilityMeta: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  utilityTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 13.5,
    fontWeight: '700',
  },
  utilitySub: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  utilityDivider: {
    height: 1,
  },
  utilityLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  utilLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
  },
  utilLinkText: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 12.5,
    fontWeight: '700',
  },
  versionNote: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    textAlign: 'center',
    marginTop: 4,
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    gap: 10,
  },
  modalIcon: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  modalTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 19,
    fontWeight: '800',
  },
  modalSub: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 6,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
});
