import { useRouter } from 'expo-router';
import { Notice } from '@/components/ui';
import { SystemState } from '@/components/SystemState';
import { goHome, resetTo } from '@/lib/nav';
import { signOut } from '@/store/local';

export default function SessionExpiredScreen() {
  const router = useRouter();
  return (
    <SystemState
      icon="LockKey"
      title="Sign in again to continue"
      body="For your security we signed you out. This happens after 30 days, or when your account is opened on another phone. Sign in with your mobile number and a code to carry on."
      actionLabel="Sign in again"
      onAction={() => {
        signOut();
        resetTo(router, '/');
      }}
      secondaryLabel="Close this screen (demo)"
      onSecondary={() => goHome(router)}
    >
      <Notice tone="info" icon="ShieldCheck" text="Your earnings, payouts and cash balance stay with your account. If you did not sign in on another phone, tell support after you sign in." />
    </SystemState>
  );
}
