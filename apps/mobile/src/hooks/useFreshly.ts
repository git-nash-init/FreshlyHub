import { useMemo, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import {
  colors as themePalettes,
  layout,
  radii,
  spacing,
  typography,
} from '@freshlyhub/design-tokens';
import {
  HUB_STORES,
  computeCartBill,
  formatMoney,
  freshlyStore,
  getTranslations,
} from '@freshlyhub/shared';
import type { ColorPalette } from '@freshlyhub/design-tokens';
import type { HubStore, Address } from '@freshlyhub/shared';

export function useSafeHaptics() {
  const triggerLight = () => {
    if (Platform.OS === 'web') return;
    try {
      // Dynamic require keeps web export clean if native haptic module is unavailable
      const Haptics = require('expo-haptics') as typeof import('expo-haptics');
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Ignore on unsupported simulators/environments
    }
  };

  const triggerMedium = () => {
    if (Platform.OS === 'web') return;
    try {
      const Haptics = require('expo-haptics') as typeof import('expo-haptics');
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // Ignore on unsupported simulators/environments
    }
  };

  const triggerSuccess = () => {
    if (Platform.OS === 'web') return;
    try {
      const Haptics = require('expo-haptics') as typeof import('expo-haptics');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // Ignore on unsupported simulators/environments
    }
  };

  return { triggerLight, triggerMedium, triggerSuccess };
}

export function useFreshly() {
  const state = useSyncExternalStore(
    freshlyStore.subscribe,
    freshlyStore.getSnapshot,
    freshlyStore.getSnapshot
  );

  const isDark = state.theme === 'dark';
  const palette: ColorPalette = themePalettes[state.theme];

  const t = useMemo(() => getTranslations(state.locale), [state.locale]);
  const bill = useMemo(() => computeCartBill(state), [state]);

  const activeHub: HubStore = useMemo(() => {
    return HUB_STORES.find((h) => h.id === state.activeHubId) ?? HUB_STORES[0];
  }, [state.activeHubId]);

  const activeAddress: Address | undefined = useMemo(() => {
    return state.addresses.find((a) => a.id === state.selectedAddressId) ?? state.addresses[0];
  }, [state.addresses, state.selectedAddressId]);

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const unreadChats = useMemo(
    () => state.chatThreads.reduce((sum, thread) => sum + thread.unreadCount, 0),
    [state.chatThreads]
  );

  const formatPrice = useMemo(() => {
    return (amountInInr: number, showDecimals = false) =>
      formatMoney(amountInInr, state.currency, { showDecimals });
  }, [state.currency]);

  return {
    state,
    store: freshlyStore,
    colors: palette,
    isDark,
    t,
    bill,
    activeHub,
    activeAddress,
    unreadNotifications,
    unreadChats,
    formatPrice,
    spacing,
    radii,
    typography,
    layout,
  };
}

/**
 * Helper font family tokens safe across platforms before custom fonts are bundled.
 * Uses loaded font names when available and clean system fallbacks otherwise.
 */
export const nativeFonts = {
  display: Platform.select({ ios: 'System', android: 'sans-serif', default: 'Outfit, system-ui, sans-serif' }),
  displayBold: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'Outfit, system-ui, sans-serif' }),
  body: Platform.select({ ios: 'System', android: 'sans-serif', default: 'Plus Jakarta Sans, system-ui, sans-serif' }),
  mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'JetBrains Mono, ui-monospace, monospace' }),
} as const;
