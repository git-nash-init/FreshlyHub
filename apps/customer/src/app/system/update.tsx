import { DEFAULT_SETTINGS } from '@freshlyhub/core';
import { Text, goBack, useToast } from '@freshlyhub/ui-native';
import { Linking, Platform } from 'react-native';
import { SystemState } from '@/components/account/SystemState';
import { APP_VERSION } from '@/components/account/common';

/** Placeholder listings. They go live when the app is published. */
const STORE_URL = Platform.OS === 'ios' ? 'https://apps.apple.com/in/app/freshlyhub/id0000000000' : 'https://play.google.com/store/apps/details?id=com.freshlyhub.app';
const STORE_NAME = Platform.OS === 'ios' ? 'the App Store' : 'Google Play';

export default function UpdateRequiredScreen() {
  const toast = useToast();

  const update = async () => {
    try {
      await Linking.openURL(STORE_URL);
    } catch {
      toast(`We could not open ${STORE_NAME}. Search for FreshlyHub there to update.`, { tone: 'error' });
    }
  };

  return (
    <SystemState
      icon="ArrowCircleUp"
      title="Update FreshlyHub to continue"
      body="This version is no longer supported, and the new one takes about a minute to install."
      detail={
        <Text variant="captionSm" color="muted" align="center" style={{ fontVariant: ['tabular-nums'] }}>
          You have version {APP_VERSION}. Version {DEFAULT_SETTINGS.minAppVersion} or later is needed.
        </Text>
      }
      actionLabel="Update FreshlyHub"
      actionIcon="DownloadSimple"
      onAction={update}
      note={`Preview from Settings. The button opens ${STORE_NAME}, where FreshlyHub is not listed yet.`}
      onClosePreview={() => goBack('/(tabs)')}
    />
  );
}
