import { SERVICE_AREAS, useAddressStore, useAppStore, useT } from '@freshlyhub/core';
import { Button, Screen, Text, spacing, useToast } from '@freshlyhub/ui-native';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { MiniMap } from '@/components/MiniMap';

export default function LocationPrimerScreen() {
  const router = useRouter();
  const t = useT();
  const toast = useToast();
  const setPermission = useAppStore((s) => s.setLocationPermission);
  const setBrowsingArea = useAddressStore((s) => s.setBrowsingArea);
  const [locating, setLocating] = useState(false);

  const useCurrent = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermission('denied');
        toast('Location is off. Pick your area from the list instead.');
        router.push({ pathname: '/location', params: { from: 'onboarding' } });
        return;
      }
      setPermission('granted');
      // Without a backend there is no geocoder to match coordinates to a service area,
      // so the demo places you in the first one after asking for the real permission.
      const area = SERVICE_AREAS[0];
      setBrowsingArea({ area: area.area, pincode: area.pincode });
      router.push('/notify-primer');
    } catch {
      router.push({ pathname: '/location', params: { from: 'onboarding' } });
    } finally {
      setLocating(false);
    }
  };

  return (
    <Screen
      bare
      padded
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button title={t('location.useCurrent')} icon="Crosshair" onPress={useCurrent} loading={locating} />
          <Button title={t('location.enterPincode')} variant="ghost" onPress={() => router.push({ pathname: '/location', params: { from: 'onboarding' } })} />
        </View>
      }
    >
      <View style={{ paddingTop: spacing.xl }}>
        <MiniMap height={260} pin={{ x: 0.42, y: 0.6 }} store={{ x: 0.78, y: 0.25 }} route radius={20} />
      </View>
      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        <Text variant="displayXl" accessibilityRole="header">
          {t('location.title')}
        </Text>
        <Text variant="bodyMd" color="muted">
          {t('location.body')}
        </Text>
      </View>
    </Screen>
  );
}
