import { LANGUAGES, useAppStore, useAuthStore, type NetworkMode, type ThemePreference } from '@freshlyhub/core';
import { Icon, InlineNotice, ListRow, Radio, Row, Screen, Switch, Tap, Text, layout, radius, spacing, useTheme, useToast, type IconName } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { Linking, Platform, View } from 'react-native';
import { SESSION_EXPIRED_ROUTE, isSessionGateMounted } from '@/components/account/SessionGate';
import { APP_VERSION, GroupLabel } from '@/components/account/common';

const THEMES: { key: ThemePreference; label: string; icon: IconName }[] = [
  { key: 'system', label: 'System', icon: 'DeviceMobile' },
  { key: 'light', label: 'Light', icon: 'Sun' },
  { key: 'dark', label: 'Dark', icon: 'Moon' },
];

const NETWORK_MODES: { key: NetworkMode; label: string; detail: string }[] = [
  { key: 'online', label: 'Online', detail: 'Everything loads normally.' },
  { key: 'slow', label: 'Slow connection', detail: 'Screens take about 3 seconds, long enough to see their loading skeletons.' },
  { key: 'offline', label: 'Offline', detail: 'Screens that load data show the no-connection state.' },
  { key: 'error', label: 'Server error', detail: 'Screens that load data show the something-went-wrong state with a retry.' },
];

const LOCATION_STATUS = { unknown: 'Not asked yet', granted: 'Allowed', denied: 'Not allowed' } as const;

export default function SettingsScreen() {
  const { colors, scheme } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);
  const language = useAppStore((s) => s.language);
  const notifyOrders = useAppStore((s) => s.notifyOrders);
  const notifyOffers = useAppStore((s) => s.notifyOffers);
  const setNotify = useAppStore((s) => s.setNotify);
  const locationPermission = useAppStore((s) => s.locationPermission);
  const networkMode = useAppStore((s) => s.networkMode);
  const setNetworkMode = useAppStore((s) => s.setNetworkMode);
  const user = useAuthStore((s) => s.user);
  const setSessionExpired = useAuthStore((s) => s.setSessionExpired);
  const currentLanguage = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  const openLocationSettings = async () => {
    if (locationPermission === 'unknown') return router.push('/location');
    if (Platform.OS === 'web') return toast('Change location access from the site settings in your browser.');
    try {
      await Linking.openSettings();
    } catch {
      toast('We could not open your phone settings. Open them yourself and look for FreshlyHub.', { tone: 'error' });
    }
  };

  const expireSession = () => {
    if (!user) return toast('Sign in first. A guest has no session to expire.');
    setSessionExpired(true);
    // The root layout normally redirects; fall back to navigating here if that gate is not mounted.
    if (!isSessionGateMounted()) router.push(SESSION_EXPIRED_ROUTE);
  };

  return (
    <Screen title="Settings">
      <GroupLabel title="Appearance" />
      <View style={{ paddingHorizontal: layout.gutter, gap: spacing.sm }}>
        <View accessibilityRole="radiogroup" accessibilityLabel="Theme" style={{ flexDirection: 'row', gap: spacing.xs, backgroundColor: colors.surfaceSoft, borderRadius: radius.md, padding: spacing.xs }}>
          {THEMES.map((option) => {
            const selected = option.key === theme;
            return (
              <Tap
                key={option.key}
                onPress={() => setTheme(option.key)}
                haptics="select"
                hitSlop={0}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                label={`${option.label} theme`}
                style={{
                  flex: 1, minHeight: 48, borderRadius: radius.md - 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs + 2,
                  backgroundColor: selected ? colors.canvas : 'transparent', borderWidth: 1.5, borderColor: selected ? colors.ink : 'transparent',
                }}
              >
                <Icon name={selected ? 'Check' : option.icon} size={18} color={selected ? colors.ink : colors.muted} weight={selected ? 'bold' : 'regular'} />
                <Text variant="titleSm" color={selected ? 'ink' : 'muted'}>
                  {option.label}
                </Text>
              </Tap>
            );
          })}
        </View>
        <Text variant="captionSm" color="muted">
          {theme === 'system' ? `Follows your phone, which is set to ${scheme} right now.` : `Always ${theme}, whatever your phone is set to.`}
        </Text>
      </View>

      <GroupLabel title="Language" />
      <ListRow icon="Translate" title="App language" value={currentLanguage.nativeName} chevron onPress={() => router.push('/language')} divider={false} />

      <GroupLabel title="Notifications" />
      <ListRow
        icon="Package"
        title="Order updates"
        subtitle="Packed, on the way and delivered"
        trailing={<Switch label="Order updates" value={notifyOrders} onChange={(v) => setNotify({ notifyOrders: v })} />}
      />
      <ListRow
        icon="SealPercent"
        title="Offers"
        subtitle="Deals and coupons, a few times a week at most"
        trailing={<Switch label="Offers" value={notifyOffers} onChange={(v) => setNotify({ notifyOffers: v })} />}
        divider={false}
      />
      {notifyOrders ? null : (
        <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.xs }}>
          <InlineNotice tone="warning" text="With order updates off you will not hear when your delivery partner arrives. Keep the tracking screen open instead." />
        </View>
      )}

      <GroupLabel title="Privacy" />
      <ListRow
        icon="MapPin"
        title="Location permission"
        subtitle={locationPermission === 'unknown' ? 'Used to find your delivery area. Choose a location to be asked.' : 'Used to find your delivery area. Change it in your phone settings.'}
        value={LOCATION_STATUS[locationPermission]}
        chevron
        onPress={openLocationSettings}
      />
      <ListRow icon="ShieldCheck" title="Privacy policy" onPress={() => router.push('/legal/privacy')} divider={false} />

      <GroupLabel title="Account" />
      {user ? (
        <ListRow icon="Trash" title="Delete account" subtitle="Permanently removes your account and its data" danger chevron onPress={() => router.push('/account/delete')} divider={false} />
      ) : (
        <ListRow icon="SignIn" title="Sign in" subtitle="Orders, wallet and saved addresses need an account" onPress={() => router.push('/login')} divider={false} />
      )}

      <View style={{ marginTop: spacing.xl, borderTopWidth: 8, borderTopColor: colors.surfaceSoft }}>
        <GroupLabel title="Demo tools" />
        <Text variant="bodySm" color="muted" style={{ paddingHorizontal: layout.gutter, paddingBottom: spacing.sm }}>
          This build runs on sample data. These switches let you see how the app behaves when things go wrong. They reset when the app restarts.
        </Text>

        <Row gap="sm" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm }}>
          <Icon name="Flask" size={20} color={colors.ink} />
          <Text variant="titleSm" accessibilityRole="header">
            Network mode
          </Text>
        </Row>
        <View accessibilityRole="radiogroup" accessibilityLabel="Network mode">
          {NETWORK_MODES.map((mode, i) => {
            const selected = mode.key === networkMode;
            return (
              <View key={mode.key}>
                <Tap
                  onPress={() => {
                    setNetworkMode(mode.key);
                    if (!selected) toast(mode.key === 'online' ? 'Network mode is back to Online.' : `Network mode set to ${mode.label}. Open any screen that loads data to see it.`);
                  }}
                  haptics="select"
                  hitSlop={0}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  label={`${mode.label}. ${mode.detail}`}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64, paddingHorizontal: layout.gutter, paddingVertical: spacing.sm }}
                >
                  <Radio selected={selected} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text variant="bodyMd">{mode.label}</Text>
                    <Text variant="captionSm" color="muted">
                      {mode.detail}
                    </Text>
                  </View>
                </Tap>
                {i < NETWORK_MODES.length - 1 ? <View style={{ height: 1, backgroundColor: colors.hairlineSoft, marginLeft: layout.gutter + 34 }} /> : null}
              </View>
            );
          })}
        </View>

        <Row gap="sm" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.lg }}>
          <Icon name="Eye" size={20} color={colors.ink} />
          <Text variant="titleSm" accessibilityRole="header">
            Preview system screens
          </Text>
        </Row>
        <ListRow icon="LockKey" title="Sign-in session expired" subtitle="Ends your session. You will need to sign in again." onPress={expireSession} />
        <ListRow icon="Wrench" title="Maintenance" subtitle="Shown while FreshlyHub is closed for an upgrade" onPress={() => router.push('/system/maintenance')} />
        <ListRow icon="ArrowCircleUp" title="Update required" subtitle="Shown when this version is no longer supported" onPress={() => router.push('/system/update')} />
        <ListRow icon="WifiSlash" title="Offline" subtitle="Shown when the app opens with no connection" onPress={() => router.push('/system/offline')} divider={false} />
      </View>

      <Text variant="captionSm" color="muted" align="center" style={{ marginTop: spacing.xl }}>
        FreshlyHub version {APP_VERSION}
      </Text>
    </Screen>
  );
}
