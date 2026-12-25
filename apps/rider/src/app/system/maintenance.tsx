import { useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Notice } from '@/components/ui';
import { SystemState } from '@/components/SystemState';
import { SUPPORT_PHONE } from '@/lib/constants';
import { callNumber } from '@/lib/links';
import { goHome } from '@/lib/nav';

export default function MaintenanceScreen() {
  const router = useRouter();
  const toast = useToast();
  const [checking, setChecking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const check = () => {
    setChecking(true);
    // Demo build: there is no server to ask, so the check always finds the app available again.
    timer.current = setTimeout(() => {
      setChecking(false);
      toast('FreshlyHub Partner is available again.', { tone: 'success' });
      goHome(router);
    }, 1200);
  };

  const call = async () => {
    const ok = await callNumber(SUPPORT_PHONE);
    if (!ok) toast(`This device cannot place calls. Dial ${SUPPORT_PHONE} from a phone.`, { tone: 'error' });
  };

  return (
    <SystemState
      icon="Wrench"
      title="We are fixing something"
      body="FreshlyHub Partner is down for maintenance, usually for less than 30 minutes. No requests are being sent to any partner, so you are not missing orders."
      actionLabel={checking ? 'Checking' : 'Check again'}
      onAction={check}
      loading={checking}
      secondaryLabel="Call support"
      onSecondary={call}
    >
      <Notice tone="info" text="Your earnings, payouts and cash balance are not affected. If you are in the middle of a delivery, complete it and call support to record it." />
    </SystemState>
  );
}
