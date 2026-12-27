import type { GeoPoint } from '@freshlyhub/core';
import { Linking, Platform } from 'react-native';

/** Where the partner is heading: the map pin when the job has one, and the written address as a fallback. */
export interface Destination {
  point?: GeoPoint;
  address: string;
}

/**
 * Starts turn-by-turn directions in Google Maps, from wherever the phone is right now to the destination.
 * Google Maps reads the live location itself, so this app does not need the location permission for it.
 * On Android it goes straight into navigation for two-wheelers; elsewhere it opens Google Maps directions
 * (the app when installed, the website otherwise). Resolves false when nothing could open it.
 */
export async function openDirections(to: Destination): Promise<boolean> {
  const destination = encodeURIComponent(to.point ? `${to.point.lat},${to.point.lng}` : to.address);
  const web = `https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=two-wheeler&dir_action=navigate`;
  const urls = Platform.OS === 'android' ? [`google.navigation:q=${destination}&mode=l`, web] : [web];
  for (const url of urls) {
    try {
      await Linking.openURL(url);
      return true;
    } catch {
      // Try the next way of opening it.
    }
  }
  return false;
}

/** Starts a phone call. Resolves false when the device cannot place calls (tablets, web). */
export async function callNumber(phone: string): Promise<boolean> {
  try {
    await Linking.openURL(`tel:${phone.replace(/[^\d+]/g, '')}`);
    return true;
  } catch {
    return false;
  }
}

export async function openAppSettings(): Promise<boolean> {
  try {
    await Linking.openSettings();
    return true;
  } catch {
    return false;
  }
}
