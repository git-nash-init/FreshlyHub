/**
 * Canonical 10 UI States catalog for FreshlyHub 2.0.
 * Shared across Web and Mobile so every screen handles empty, loading, error,
 * offline, slow network, no search results, permission denied, session expired,
 * form validation, and success states consistently.
 */

import type { UiStateMeta, UiStateMode } from '../types';

export const UI_STATE_LIST: UiStateMeta[] = [
  {
    id: 'empty',
    order: 1,
    label: 'Empty',
    title: 'Nothing is here yet',
    message: 'Your basket or saved list has no items because nothing has been added during this session.',
    primaryActionLabel: 'Browse Fresh Picks',
    secondaryActionLabel: 'Explore Categories',
    tone: 'neutral',
    iconName: 'bag',
    guidanceNote: 'State clearly why the screen is empty, then offer one clear next action.',
  },
  {
    id: 'loading',
    order: 2,
    label: 'Loading',
    title: 'Checking live hub stock',
    message: 'Fetching fresh inventory, batch prices, and rider arrival estimates from your nearest hub.',
    primaryActionLabel: 'Please wait',
    tone: 'info',
    iconName: 'clock-eta',
    guidanceNote: 'Display content-shaped skeleton loaders instead of a lone generic spinner.',
  },
  {
    id: 'error',
    order: 3,
    label: 'Error',
    title: 'We could not load this update',
    message: 'Our hub inventory service timed out before replying. Your cart and saved addresses are safe.',
    primaryActionLabel: 'Retry Now',
    secondaryActionLabel: 'Contact Support',
    tone: 'danger',
    iconName: 'error',
    guidanceNote: 'Explain what went wrong, who is responsible, and the exact recovery step.',
  },
  {
    id: 'offline',
    order: 4,
    label: 'No Internet',
    title: 'You are currently offline',
    message: 'Showing your last cached catalog and order summary. Browsing saved items and reviewing your cart still work offline.',
    primaryActionLabel: 'Try Reconnecting',
    secondaryActionLabel: 'View Cached Cart',
    tone: 'warning',
    iconName: 'wifi-off',
    guidanceNote: 'Keep cached content visible and clarify what remains usable without connectivity.',
  },
  {
    id: 'slow',
    order: 5,
    label: 'Slow Network',
    title: 'Connection looks slower than usual',
    message: 'Images and live updates are taking longer to arrive. Switch to Lite Mode to load essentials faster with reduced data.',
    primaryActionLabel: 'Enable Lite Mode',
    secondaryActionLabel: 'Keep Full View',
    tone: 'warning',
    iconName: 'refresh',
    guidanceNote: 'Show real loading progress and offer a lighter bandwidth option.',
  },
  {
    id: 'no-results',
    order: 6,
    label: 'No Results',
    title: 'No exact matches found',
    message: 'We could not match your search in the selected hub. Try a suggested spelling or switch to a popular staple.',
    primaryActionLabel: 'Clear Filters',
    secondaryActionLabel: 'Search All Hubs',
    tone: 'neutral',
    iconName: 'search',
    guidanceNote: 'Never leave a dead end. Suggest close alternatives or auto-correct typos.',
  },
  {
    id: 'permission-denied',
    order: 7,
    label: 'Permission Denied',
    title: 'Location access is turned off',
    message: 'We use location only to detect your nearest FreshlyHub store and show accurate arrival minutes. You can enter a pincode manually instead.',
    primaryActionLabel: 'Enter Pincode Manually',
    secondaryActionLabel: 'How to Enable',
    tone: 'warning',
    iconName: 'location-pin',
    guidanceNote: 'Explain why permission is requested and always provide a manual alternative.',
  },
  {
    id: 'session-expired',
    order: 8,
    label: 'Session Expired',
    title: 'Session paused for your security',
    message: 'Your draft order notes, coupon code, and checkout progress have been saved locally before sign-out. Restore everything in one click.',
    primaryActionLabel: 'Sign In and Restore Draft',
    secondaryActionLabel: 'Continue as Guest',
    tone: 'warning',
    iconName: 'lock',
    guidanceNote: 'Preserve user work before expiring a session and provide one-click restoration.',
  },
  {
    id: 'validation-error',
    order: 9,
    label: 'Form Validation',
    title: 'Please review the highlighted fields',
    message: 'One or more entries need a quick fix before we can continue. Check the inline notes right under each field.',
    primaryActionLabel: 'Jump to First Error',
    secondaryActionLabel: 'Reset Form',
    tone: 'danger',
    iconName: 'warning',
    guidanceNote: 'Flag the exact field inline with actionable micro-guidance as the user types.',
  },
  {
    id: 'success',
    order: 10,
    label: 'Success',
    title: 'All set and confirmed',
    message: 'Your request has been processed and logged. Use the reference ID below to track progress or reach hub support anytime.',
    primaryActionLabel: 'Track Progress',
    secondaryActionLabel: 'Back to Storefront',
    tone: 'success',
    iconName: 'shield-check',
    guidanceNote: 'Confirm completion clearly, reassure the user, and show the next step with reference details.',
  },
];

export const UI_STATE_MAP: Record<Exclude<UiStateMode, 'default'>, UiStateMeta> = UI_STATE_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<Exclude<UiStateMode, 'default'>, UiStateMeta>
);

export function getUiStateMeta(mode: UiStateMode): UiStateMeta | null {
  if (mode === 'default') return null;
  return UI_STATE_MAP[mode] ?? null;
}

export const ALL_UI_STATE_MODES: UiStateMode[] = [
  'default',
  ...UI_STATE_LIST.map((s) => s.id),
];
