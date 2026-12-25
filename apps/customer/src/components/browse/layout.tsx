import type { ApiError } from '@freshlyhub/core';
import { InlineNotice, Text, layout, spacing } from '@freshlyhub/ui-native';
import { type ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CART_BAR_SPACE, useCartBarVisible } from '@/components/CartBar';

/** ProductGrid insets its list by this much once loaded (and by nothing while it shows skeletons). */
const GRID_INSET = layout.gutter - (spacing.sm - 2);

/**
 * Wrapper for anything passed as a ProductGrid `header`. It cancels the grid's own inset so the header
 * lays out edge to edge in both the loading and the loaded state; children set their own gutters.
 */
export function GridHeader({ loaded, children }: { loaded: boolean; children: ReactNode }) {
  return <View style={{ marginHorizontal: loaded ? -GRID_INSET : 0 }}>{children}</View>;
}

/** Extra bottom padding a scroll view needs while the floating cart bar is showing. */
export function useCartPad(): number {
  const visible = useCartBarVisible();
  return visible ? CART_BAR_SPACE : 0;
}

/** Bottom padding for full-height lists on stack screens: home indicator plus the cart bar when it shows. */
export function useListBottomInset(): number {
  const insets = useSafeAreaInsets();
  return insets.bottom + useCartPad();
}

/** Strip shown when a refresh failed and the screen is still showing what it loaded before. */
export function StaleNotice({ error, onRetry }: { error: ApiError | undefined; onRetry: () => void }) {
  if (!error) return null;
  return (
    <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: spacing.xs }}>
      <InlineNotice
        tone="warning"
        icon={error.code === 'offline' ? 'WifiSlash' : 'Warning'}
        text={error.code === 'offline' ? 'You are offline. Showing what we loaded earlier.' : 'We could not refresh this. Showing what we loaded earlier.'}
        actionLabel="Try again"
        onAction={onRetry}
      />
    </View>
  );
}

/** Section title inside a scrolling page, smaller than the kit's SectionHeader. */
export function SubHeading({ children }: { children: string }) {
  return (
    <Text variant="titleMd" accessibilityRole="header">
      {children}
    </Text>
  );
}
