import { Linking, Platform } from 'react-native';

/** Opens the phone's maps app at an address. Resolves false when nothing could open it. */
export async function openMaps(address: string): Promise<boolean> {
  const q = encodeURIComponent(address);
  const web = `https://www.google.com/maps/search/?api=1&query=${q}`;
  const native = Platform.select({ ios: `http://maps.apple.com/?q=${q}`, android: `geo:0,0?q=${q}`, default: web });
  try {
    await Linking.openURL(native);
    return true;
  } catch {
    try {
      await Linking.openURL(web);
      return true;
    } catch {
      return false;
    }
  }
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
