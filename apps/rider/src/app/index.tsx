import { useAppStore, useRiderStore } from '@freshlyhub/core';
import { Redirect } from 'expo-router';
import { useLocalStore } from '@/store/local';

/** Decides where a launch lands: first run, sign-in, the unfinished part of registration, or home. */
export default function Gate() {
  const rider = useRiderStore((s) => s.rider);
  const kycStatus = useRiderStore((s) => s.kycStatus);
  const onboarded = useAppStore((s) => s.onboarded);
  const introSeen = useLocalStore((s) => s.introSeen);

  if (!rider) return <Redirect href={introSeen ? '/login' : '/language'} />;
  if (kycStatus === 'not_started') return <Redirect href="/kyc" />;
  if (kycStatus !== 'approved') return <Redirect href="/kyc/pending" />;
  return <Redirect href={onboarded ? '/(tabs)' : '/location-primer'} />;
}
