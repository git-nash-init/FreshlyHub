import { useAppStore, useRiderStore } from '@freshlyhub/core';
import { useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Notice } from '@/components/ui';
import { SystemState } from '@/components/SystemState';
import { goHome } from '@/lib/nav';

/** No connection. The delivery in hand is safe on the phone; nothing new can arrive until the connection returns. */
export default function OfflineScreen() {
  const router = useRouter();
  const toast = useToast();
  const hasActiveJob = useRiderStore((s) => !!s.activeJob);
  const [checking, setChecking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const retry = () => {
    setChecking(true);
    timer.current = setTimeout(() => {
      setChecking(false);
      // Read at the moment of the check, not when the button was drawn.
      if (useAppStore.getState().networkMode === 'offline') {
        toast('Still no connection. Check mobile data or move to a place with better signal.', { tone: 'error' });
        return;
      }
      toast('You are connected again.', { tone: 'success' });
      goHome(router);
    }, 1000);
  };

  return (
    <SystemState
      icon="WifiSlash"
      title="You are offline"
      body="We cannot reach FreshlyHub. Check that mobile data is on, or move to a place with better signal. You will not get new requests until you are connected."
      actionLabel={checking ? 'Checking the connection' : 'Try again'}
      onAction={retry}
      loading={checking}
      secondaryLabel="Close this screen"
      onSecondary={() => goHome(router)}
    >
      {hasActiveJob ? <Notice tone="info" text="Your current delivery is saved on this phone. Carry on to the address and your progress will be sent when you are back online." /> : null}
    </SystemState>
  );
}
