import { useAppStore, type NetworkMode } from '@freshlyhub/core';
import { Badge, Logo, Screen, Text, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { MenuRow, Segmented } from '@/components/ui';
import { APP_VERSION } from '@/lib/constants';

const NETWORK: { key: NetworkMode; label: string }[] = [
  { key: 'online', label: 'Normal' },
  { key: 'slow', label: 'Slow' },
  { key: 'offline', label: 'Offline' },
  { key: 'error', label: 'Server error' },
];

export default function AboutScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const networkMode = useAppStore((s) => s.networkMode);
  const setNetworkMode = useAppStore((s) => s.setNetworkMode);
  return (
    <Screen title="About">
      <View style={{ padding: spacing.base, gap: spacing.sm }}>
        <Logo size={28} suffix="Partner" />
        <Text variant="titleMd" style={{ marginTop: spacing.sm, fontVariant: ['tabular-nums'] }}>
          Version {APP_VERSION}
        </Text>
        <Text variant="bodyMd" color="body">
          The app for FreshlyHub delivery partners in Guwahati. Accept orders near you, deliver them, and see what you earn for every trip.
        </Text>
      </View>
      <MenuRow icon="Storefront" title="About FreshlyHub" onPress={() => router.push('/legal/about')} />
      <MenuRow icon="FileText" title="Terms of service" onPress={() => router.push('/legal/terms')} />
      <MenuRow icon="ShieldCheck" title="Privacy policy" onPress={() => router.push('/legal/privacy')} />

      <View style={{ margin: spacing.base, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderStrong, borderStyle: 'dashed', paddingVertical: spacing.base }}>
        <View style={{ paddingHorizontal: spacing.base, gap: spacing.sm, marginBottom: spacing.sm }}>
          <Badge label="Demo controls" tone="dark" icon="Wrench" />
          <Text variant="bodySm" color="body">
            This build has no server. Use these to see how the app behaves when things go wrong.
          </Text>
          <Text variant="titleSm" accessibilityRole="header" style={{ marginTop: spacing.xs }}>
            Connection
          </Text>
          <Segmented items={NETWORK} value={networkMode} onChange={setNetworkMode} label="Simulated connection" />
        </View>
        <MenuRow icon="WifiSlash" title="Offline screen" onPress={() => router.push('/system/offline')} />
        <MenuRow icon="Wrench" title="Maintenance screen" onPress={() => router.push('/system/maintenance')} />
        <MenuRow icon="DownloadSimple" title="Update required screen" onPress={() => router.push('/system/update')} />
        <MenuRow icon="LockKey" title="Session expired screen" divider={false} onPress={() => router.push('/system/session-expired')} />
      </View>
    </Screen>
  );
}
