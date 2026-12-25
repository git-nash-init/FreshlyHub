import { useAppStore, useAuthStore } from '@freshlyhub/core';
import { Redirect } from 'expo-router';

/** Decides where a launch lands: first-run setup, the unfinished part of it, or the store. */
export default function Gate() {
  const onboarded = useAppStore((s) => s.onboarded);
  const started = useAuthStore((s) => !!s.user || s.isGuest);
  if (onboarded) return <Redirect href="/(tabs)" />;
  return <Redirect href={started ? '/location-primer' : '/language'} />;
}
