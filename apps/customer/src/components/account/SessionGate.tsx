import { useAuthStore } from '@freshlyhub/core';
import { usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';

export const SESSION_EXPIRED_ROUTE = '/system/session-expired';

/** Screens that stay reachable while the session is expired: the notice itself and the way back in. */
const OPEN_PATHS = ['/system', '/login', '/otp', '/profile-setup', '/location-primer', '/notify-primer', '/legal'];

let mounted = 0;
/** Whether a SessionGate is on screen to do the redirect. Lets the demo trigger in Settings fall back to navigating itself. */
export const isSessionGateMounted = () => mounted > 0;

/**
 * Sends a signed-in person to the "session expired" screen when their session lapses.
 * Renders nothing. Mount it once inside the root layout, next to the Stack.
 */
export function SessionGate() {
  const router = useRouter();
  const pathname = usePathname();
  const expired = useAuthStore((s) => s.sessionExpired && !!s.user);

  useEffect(() => {
    mounted += 1;
    return () => {
      mounted -= 1;
    };
  }, []);

  useEffect(() => {
    if (!expired) return;
    if (OPEN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return;
    router.push(SESSION_EXPIRED_ROUTE);
  }, [expired, pathname, router]);

  return null;
}
