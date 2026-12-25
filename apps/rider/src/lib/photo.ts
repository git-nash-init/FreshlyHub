import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export type PhotoSource = 'camera' | 'library';

export type PhotoResult =
  | { status: 'picked'; uri: string }
  | { status: 'cancelled' }
  /** Camera permission was refused. `canAskAgain` is false when the phone will no longer show the prompt. */
  | { status: 'denied'; canAskAgain: boolean }
  | { status: 'error'; message: string };

/** The camera is offered on phones only; a browser gets the file chooser. */
export const cameraAvailable = Platform.OS !== 'web';

/** Takes or chooses one photo. Never throws: every outcome comes back as a result the screen can show. */
export async function pickPhoto(source: PhotoSource): Promise<PhotoResult> {
  try {
    if (source === 'camera' && cameraAvailable) {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) return { status: 'denied', canAskAgain: permission.canAskAgain };
      const shot = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.6 });
      if (shot.canceled || !shot.assets[0]) return { status: 'cancelled' };
      return { status: 'picked', uri: shot.assets[0].uri };
    }
    // The system photo picker needs no permission.
    const chosen = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (chosen.canceled || !chosen.assets[0]) return { status: 'cancelled' };
    return { status: 'picked', uri: chosen.assets[0].uri };
  } catch {
    return {
      status: 'error',
      message: source === 'camera' ? 'The camera could not be opened. Choose a photo from your gallery instead.' : 'The photo could not be opened. Try a different one.',
    };
  }
}

export const CAMERA_DENIED_COPY = {
  askAgain: 'Camera access was not allowed. Tap "Take photo" again and allow it, or choose a photo from your gallery.',
  blocked: 'Camera access is switched off for this app. Turn it on in your phone settings, or choose a photo from your gallery.',
};
