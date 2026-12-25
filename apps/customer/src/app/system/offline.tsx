import { useAppStore } from '@freshlyhub/core';
import { goBack, useToast } from '@freshlyhub/ui-native';
import { useEffect, useRef, useState } from 'react';
import { SystemState } from '@/components/account/SystemState';

export default function OfflineScreen() {
  const toast = useToast();
  const networkMode = useAppStore((s) => s.networkMode);
  const [checking, setChecking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const leave = () => goBack('/(tabs)');
  const retry = () => {
    if (checking) return;
    setChecking(true);
    // Stands in for a connectivity check.
    timer.current = setTimeout(() => {
      setChecking(false);
      if (useAppStore.getState().networkMode === 'offline') return toast('Still no connection. Check your mobile data or Wi-Fi.', { tone: 'error' });
      toast('You are online.', { tone: 'success' });
      leave();
    }, 900);
  };

  return (
    <SystemState
      icon="WifiSlash"
      title="You are offline"
      body="FreshlyHub needs mobile data or Wi-Fi to show today's stock and prices."
      actionLabel="Try again"
      actionIcon="ArrowClockwise"
      onAction={retry}
      loading={checking}
      note={networkMode === 'offline' ? 'Network mode is set to Offline in Settings, under Demo tools.' : 'Preview from Settings. Your connection is fine.'}
      onClosePreview={leave}
    />
  );
}
