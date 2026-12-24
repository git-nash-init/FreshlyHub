import { useSyncExternalStore } from 'react';
import {
  HUB_STORES,
  computeCartBill,
  formatMoney,
  freshlyStore,
  getTranslations,
} from '@freshlyhub/shared';

export function useFreshlyStore() {
  const state = useSyncExternalStore(
    freshlyStore.subscribe,
    freshlyStore.getSnapshot,
    freshlyStore.getSnapshot
  );

  const bill = computeCartBill(state);
  const t = getTranslations(state.locale);
  const activeHub = HUB_STORES.find((h) => h.id === state.activeHubId) ?? HUB_STORES[0];
  const activeAddress =
    state.addresses.find((a) => a.id === state.selectedAddressId) ?? state.addresses[0];
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;
  const unreadChats = state.chatThreads.reduce((sum, th) => sum + th.unreadCount, 0);

  const formatPrice = (amountInInr: number, showDecimals = false) =>
    formatMoney(amountInInr, state.currency, { showDecimals });

  return {
    state,
    bill,
    t,
    activeHub,
    activeAddress,
    unreadNotifs,
    unreadChats,
    formatPrice,
    store: freshlyStore,
  };
}
