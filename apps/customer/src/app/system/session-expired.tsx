import { maskPhone, useAuthStore } from '@freshlyhub/core';
import { useRouter } from 'expo-router';
import { SystemState } from '@/components/account/SystemState';

export default function SessionExpiredScreen() {
  const router = useRouter();
  const phone = useAuthStore((s) => s.user?.phone);
  return (
    <SystemState
      icon="LockKey"
      title="Your session has expired"
      body={`For your security we sign you out after a long time away, so sign in again${phone ? ` with ${maskPhone(phone)}` : ''} to carry on.`}
      actionLabel="Sign in again"
      actionIcon="SignIn"
      onAction={() => router.push('/login')}
      note="Your cart is saved on this phone."
    />
  );
}
