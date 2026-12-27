import type { GeoPoint } from '@freshlyhub/core';
import { Icon, Row, Tap, Text, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import * as Location from 'expo-location';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { openAppSettings } from '@/lib/links';

/**
 * Whether this build can draw a real map. Android needs a Google Maps key baked in at build time
 * (see the README); without one the Google map would fail to load, so screens keep the drawn map.
 * iOS draws Apple Maps and needs no key.
 */
export const liveMapAvailable = Platform.OS === 'ios' || Boolean(process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY);

export interface LiveMapProps {
  height?: number;
  /** Where the partner is heading: the store, or the pin the customer set. */
  destination: GeoPoint;
  destinationTitle: string;
  /** Read by screen readers in place of the map. */
  label: string;
  /** Shown instead of the map when this build cannot draw one. */
  fallback?: ReactNode;
}

type Access = 'checking' | 'granted' | 'denied';

/** Straight-line distance in kilometres. */
function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

const formatDistance = (km: number) => (km < 1 ? `${Math.max(10, Math.round((km * 1000) / 10) * 10)} m` : `${km.toFixed(1)} km`);

/**
 * A real map for a delivery leg: the partner's live position, the destination pin, and a straight guide line between them.
 * Turn-by-turn directions along the roads run in Google Maps (the Navigate button); this map is for seeing where you are.
 */
export function LiveMap({ height = 220, destination, destinationTitle, label, fallback = null }: LiveMapProps) {
  const { colors, isDark } = useTheme();
  const map = useRef<MapView>(null);
  const [access, setAccess] = useState<Access>('checking');
  const [me, setMe] = useState<GeoPoint>();
  const framed = useRef(false);

  // Ask for the location permission if it was skipped earlier, then follow the phone while this screen is open.
  useEffect(() => {
    if (!liveMapAvailable) return;
    let stopped = false;
    let watch: Location.LocationSubscription | undefined;
    (async () => {
      try {
        let permission = await Location.getForegroundPermissionsAsync();
        if (!permission.granted && permission.canAskAgain) permission = await Location.requestForegroundPermissionsAsync();
        if (stopped) return;
        if (!permission.granted) {
          setAccess('denied');
          return;
        }
        setAccess('granted');
        watch = await Location.watchPositionAsync({ accuracy: Location.Accuracy.High, timeInterval: 3000, distanceInterval: 8 }, (fix) => {
          setMe({ lat: fix.coords.latitude, lng: fix.coords.longitude });
        });
        if (stopped) watch.remove();
      } catch {
        // No location hardware or services switched off: the map still shows the destination.
        if (!stopped) setAccess('denied');
      }
    })();
    return () => {
      stopped = true;
      watch?.remove();
    };
  }, []);

  // Frame both ends of the trip once, when the first position arrives. After that the partner can move the map freely.
  useEffect(() => {
    if (!me || framed.current) return;
    framed.current = true;
    map.current?.fitToCoordinates(
      [
        { latitude: me.lat, longitude: me.lng },
        { latitude: destination.lat, longitude: destination.lng },
      ],
      { edgePadding: { top: 56, right: 48, bottom: 48, left: 48 }, animated: true },
    );
  }, [me, destination.lat, destination.lng]);

  if (!liveMapAvailable) return <>{fallback}</>;

  const target = { latitude: destination.lat, longitude: destination.lng };
  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ height, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surfaceSoft }} accessible accessibilityRole="image" accessibilityLabel={label}>
        <MapView
          ref={map}
          style={{ flex: 1 }}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          initialRegion={{ ...target, latitudeDelta: 0.02, longitudeDelta: 0.02 }}
          showsUserLocation={access === 'granted'}
          showsMyLocationButton={false}
          showsCompass={false}
          toolbarEnabled={false}
          userInterfaceStyle={isDark ? 'dark' : 'light'}
        >
          <Marker coordinate={target} title={destinationTitle} pinColor={colors.primary} />
          {me ? <Polyline coordinates={[{ latitude: me.lat, longitude: me.lng }, target]} strokeColor={colors.ink} strokeWidth={3} lineDashPattern={[8, 8]} /> : null}
        </MapView>
        {me ? (
          <View style={{ position: 'absolute', left: spacing.sm, top: spacing.sm, borderRadius: radius.full, backgroundColor: colors.canvas, paddingHorizontal: spacing.md, paddingVertical: spacing.xs }}>
            <Text variant="caption" style={{ fontVariant: ['tabular-nums'] }}>
              {formatDistance(distanceKm(me, destination))} in a straight line
            </Text>
          </View>
        ) : null}
      </View>
      {access === 'denied' ? (
        <Tap onPress={openAppSettings} accessibilityRole="button" accessibilityLabel="Location is off. Open settings to turn it on" style={{ minHeight: 44, justifyContent: 'center' }}>
          <Row gap="sm">
            <Icon name="Crosshair" size={20} />
            <Text variant="bodySm" style={{ flex: 1 }}>
              Location is off, so the map cannot show where you are. Tap to open settings.
            </Text>
          </Row>
        </Tap>
      ) : null}
    </View>
  );
}
