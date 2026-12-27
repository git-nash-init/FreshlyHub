import { DEMO_RIDER, useAppStore, useRiderStore } from '@freshlyhub/core';
import { Redirect } from 'expo-router';
import { useEffect } from 'react';
import { useLocalStore } from '@/store/local';

/**
 * Demo builds open straight into the sample partner account on first launch, skipping setup, sign-in and registration.
 * Set EXPO_PUBLIC_DEMO_SIGN_IN=off in apps/rider/.env to get the real first-run screens back.
 */
const DEMO_SIGN_IN = process.env.EXPO_PUBLIC_DEMO_SIGN_IN !== 'off';

function enterDemoAccount() {
  const riders = useRiderStore.getState();
  riders.startLogin(DEMO_RIDER.phone);
  riders.verifyOtp('1234');
  useLocalStore.getState().setIntroSeen();
  useAppStore.getState().setOnboarded(true);
}

/** Decides where a launch lands: first run, sign-in, the unfinished part of registration, or home. */
export default function Gate() {
  const rider = useRiderStore((s) => s.rider);
  const kycStatus = useRiderStore((s) => s.kycStatus);
  const onboarded = useAppStore((s) => s.onboarded);
  const introSeen = useLocalStore((s) => s.introSeen);
  // Only a brand-new install: after signing out, the app keeps the sign-in screens.
  const firstLaunch = DEMO_SIGN_IN && !rider && !introSeen;

  useEffect(() => {
    if (firstLaunch) enterDemoAccount();
  }, [firstLaunch]);

  if (firstLaunch) return null;
  if (!rider) return <Redirect href={introSeen ? '/login' : '/language'} />;
  if (kycStatus === 'not_started') return <Redirect href="/kyc" />;
  if (kycStatus !== 'approved') return <Redirect href="/kyc/pending" />;
  return <Redirect href={onboarded ? '/(tabs)' : '/location-primer'} />;
}
