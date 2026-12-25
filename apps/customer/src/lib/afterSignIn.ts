import { useAddressStore, useAppStore, useCartStore } from '@freshlyhub/core';
import type { useRouter } from 'expo-router';

/**
 * Where to go once someone has signed in (or chosen to browse as a guest).
 * First launch continues the setup steps. Someone who signed in later, from inside the app,
 * goes straight back to shopping, and to their cart if they were about to check out.
 */
export function continueAfterSignIn(router: ReturnType<typeof useRouter>) {
  if (!useAppStore.getState().onboarded) {
    const hasLocation = !!useAddressStore.getState().browsingArea;
    router.replace(hasLocation ? '/notify-primer' : '/location-primer');
    return;
  }
  if (router.canDismiss()) router.dismissAll();
  router.replace('/(tabs)');
  if (useCartStore.getState().lines.length > 0) router.push('/cart');
}
