import { useAppStore, useRiderStore } from '@freshlyhub/core';
import { Button, Icon, Row, Screen, Text, spacing } from '@freshlyhub/ui-native';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { MiniMap } from '@/components/MiniMap';
import { BigButton, Notice } from '@/components/ui';
import { openAppSettings } from '@/lib/links';

function Reason({ icon, text }: { icon: 'Package' | 'NavigationArrow' | 'ShieldCheck'; text: string }) {
  return (
    <Row gap="md" align="flex-start">
      <Icon name={icon} size={24} />
      <Text variant="bodyMd" color="body" style={{ flex: 1 }}>
        {text}
      </Text>
    </Row>
  );
}

export default function LocationPrimerScreen() {
  const router = useRouter();
  const zone = useRiderStore((s) => s.rider?.zone);
  const setPermission = useAppStore((s) => s.setLocationPermission);
  const [asking, setAsking] = useState(false);
  const [denied, setDenied] = useState<{ canAskAgain: boolean }>();

  const next = () => router.push('/notify-primer');

  const allow = async () => {
    setAsking(true);
    try {
      const result = await Location.requestForegroundPermissionsAsync();
      if (result.status === 'granted') {
        setPermission('granted');
        next();
        return;
      }
      setPermission('denied');
      setDenied({ canAskAgain: result.canAskAgain });
    } catch {
      // No location hardware or a browser without the API: carry on without it.
      setPermission('denied');
      setDenied({ canAskAgain: false });
    } finally {
      setAsking(false);
    }
  };

  return (
    <Screen
      bare
      padded
      footer={
        <View style={{ gap: spacing.xs }}>
          <BigButton title={denied ? 'Try again' : 'Allow location'} icon="Crosshair" onPress={allow} loading={asking} />
          <Button title={denied ? 'Continue without location' : 'Not now'} variant="ghost" onPress={next} />
        </View>
      }
    >
      <View style={{ paddingTop: spacing.xl }}>
        <MiniMap height={220} rider={{ x: 0.55, y: 0.55 }} store={{ x: 0.3, y: 0.55 }} pin={{ x: 0.82, y: 0.25 }} searchRing radius={20} label="Map showing you, a nearby store and a customer" />
      </View>
      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        <Text variant="displayXl" accessibilityRole="header">
          Share your location while you work
        </Text>
        <Text variant="bodyMd" color="body">
          We use it only while the app is open and you are online.
        </Text>
      </View>
      <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
        <Reason icon="Package" text={`To offer you orders that are close to you${zone ? ` in ${zone}` : ''}.`} />
        <Reason icon="NavigationArrow" text="To guide you to the store and to the customer." />
        <Reason icon="ShieldCheck" text="To send help to the right place if you use the emergency button." />
      </View>
      {denied ? (
        <View style={{ marginTop: spacing.lg }} accessibilityLiveRegion="polite">
          <Notice
            tone="warning"
            text={
              denied.canAskAgain
                ? 'Location was not allowed. Without it we cannot offer you nearby orders. You can try again or continue and allow it later.'
                : 'Location is switched off for this app. Turn it on in your phone settings to get nearby orders.'
            }
            actionLabel={denied.canAskAgain ? undefined : 'Open settings'}
            onAction={denied.canAskAgain ? undefined : () => void openAppSettings()}
          />
        </View>
      ) : null}
    </Screen>
  );
}
