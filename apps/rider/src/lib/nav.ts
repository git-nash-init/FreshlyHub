import type { useRouter } from 'expo-router';

type AppRouter = ReturnType<typeof useRouter>;

/** Clears anything stacked on top and replaces the root with the given route. Used when the kind of session changes. */
export function resetTo(router: AppRouter, href: string) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}

/**
 * Returns to the tabs from any screen pushed above them. Inside the main app the tabs are the root of the stack,
 * so dismissing is enough and keeps their state; the replace covers a screen opened directly (web refresh, deep link).
 */
export function goHome(router: AppRouter) {
  if (router.canDismiss()) router.dismissAll();
  else router.replace('/(tabs)');
}
