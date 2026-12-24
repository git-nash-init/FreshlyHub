import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  FhButton,
  FhIcon,
  FhLogo,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

export default function MaintenanceScreen() {
  const router = useRouter();
  const { colors, radii, activeHub, isDark } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();
  const [checking, setChecking] = useState(false);

  const handleRetry = () => {
    triggerLight();
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      triggerSuccess();
      router.replace('/(tabs)');
    }, 650);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.brandRow}>
          <FhLogo variant="horizontal" theme={isDark ? 'dark' : 'light'} size={42} />
        </View>

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.xl,
            },
          ]}
        >
          <View
            style={[
              styles.iconWrap,
              {
                backgroundColor: colors.forestSoft,
                borderColor: colors.forestBorder,
                borderRadius: radii.lg,
              },
            ]}
          >
            <FhIcon name="clock-eta" size={32} color={colors.forest} />
          </View>

          <Text style={[styles.eyebrow, { color: colors.vermilion }]}>
            SCHEDULED HUB UPGRADE
          </Text>
          <Text style={[styles.title, { color: colors.ink }]}>
            We are restocking the cold chain
          </Text>
          <Text style={[styles.desc, { color: colors.inkMuted }]}>
            Our Guwahati hub systems are completing a quick maintenance refresh so morning deliveries stay fast and chilled. Active orders remain on schedule.
          </Text>

          <View
            style={[
              styles.statusBox,
              {
                backgroundColor: colors.surfaceRaised,
                borderColor: colors.border,
                borderRadius: radii.md,
              },
            ]}
          >
            <View style={styles.statusRow}>
              <FhIcon name="store-hub" size={15} color={colors.forest} />
              <Text style={[styles.statusText, { color: colors.ink }]}>
                Active Hub: {activeHub.name}
              </Text>
            </View>
            <View style={styles.statusRow}>
              <FhIcon name="shield-check" size={15} color={colors.leaf} />
              <Text style={[styles.statusText, { color: colors.inkSecondary }]}>
                Estimated completion: under 15 minutes
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            <FhButton
              label={checking ? 'Checking Hub Status...' : 'Retry Connection'}
              variant="primary"
              size="lg"
              icon="refresh"
              loading={checking}
              onPress={handleRetry}
              fullWidth
            />
            <FhButton
              label="Contact Support Desk"
              variant="secondary"
              size="md"
              icon="headset"
              onPress={() => router.push('/support')}
              fullWidth
            />
          </View>
        </View>

        <Text style={[styles.footerNote, { color: colors.inkSubtle }]}>
          Urgent order help: +91 361 254 0100 | care@freshlyhub.example
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
    gap: 20,
  },
  brandRow: {
    alignItems: 'center',
  },
  card: {
    borderWidth: 1,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 68,
    height: 68,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  eyebrow: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  title: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 23,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 29,
  },
  desc: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  statusBox: {
    width: '100%',
    borderWidth: 1,
    padding: 12,
    gap: 8,
    marginTop: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    fontFamily: nativeFonts.body,
    fontSize: 12.5,
    fontWeight: '600',
    flex: 1,
  },
  actions: {
    width: '100%',
    gap: 8,
    marginTop: 6,
  },
  footerNote: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    textAlign: 'center',
  },
});
