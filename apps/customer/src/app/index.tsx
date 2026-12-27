import { DEMO_USER, useAppStore, useAuthStore } from '@freshlyhub/core';
import { Redirect } from 'expo-router';
import { useEffect } from 'react';

/**
 * Demo builds open straight into the sample account on first launch, skipping setup and sign-in.
 * Set EXPO_PUBLIC_DEMO_SIGN_IN=off in apps/customer/.env to get the real first-run screens back.
 */
const DEMO_SIGN_IN = process.env.EXPO_PUBLIC_DEMO_SIGN_IN !== 'off';

function enterDemoAccount() {
  const auth = useAuthStore.getState();
  auth.startLogin(DEMO_USER.phone);
  auth.verifyOtp('1234');
  useAppStore.getState().setOnboarded(true);
}

/** Decides where a launch lands: first-run setup, the unfinished part of it, or the store. */
export default function Gate() {
  const onboarded = useAppStore((s) => s.onboarded);
  const started = useAuthStore((s) => !!s.user || s.isGuest);
  // Only a brand-new install: after signing out, the app keeps the sign-in screens.
  const firstLaunch = DEMO_SIGN_IN && !onboarded && !started;

  useEffect(() => {
    if (firstLaunch) enterDemoAccount();
  }, [firstLaunch]);

  if (firstLaunch) return null;
  if (onboarded) return <Redirect href="/(tabs)" />;
  return <Redirect href={started ? '/location-primer' : '/language'} />;
}
