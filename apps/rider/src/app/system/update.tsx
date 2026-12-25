import { useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { Linking, Platform } from 'react-native';
import { Notice } from '@/components/ui';
import { SystemState } from '@/components/SystemState';
import { APP_VERSION } from '@/lib/constants';
import { goHome } from '@/lib/nav';

const PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.freshlyhub.rider';
const APP_STORE = 'https://apps.apple.com/in/search?term=FreshlyHub%20Partner';

/** Force update: this version can no longer take orders. */
export default function UpdateRequiredScreen() {
  const router = useRouter();
  const toast = useToast();
  const store = Platform.OS === 'ios' ? 'App Store' : 'Play Store';

  const update = async () => {
    try {
      await Linking.openURL(Platform.OS === 'ios' ? APP_STORE : PLAY_STORE);
    } catch {
      toast(`The ${store} could not be opened. Open it yourself and search for FreshlyHub Partner.`, { tone: 'error' });
    }
  };

  return (
    <SystemState
      icon="DownloadSimple"
      title="Update the app to continue"
      body={`This version (${APP_VERSION}) can no longer receive orders. The update takes about a minute on mobile data. Your account, earnings and cash balance stay as they are.`}
      actionLabel={`Update from the ${store}`}
      onAction={update}
      secondaryLabel="Close this screen (demo)"
      onSecondary={() => goHome(router)}
    >
      <Notice tone="info" text="Demo build: the app is not listed on the store yet, so the store page will not show it. In the released app this screen cannot be closed." />
    </SystemState>
  );
}
