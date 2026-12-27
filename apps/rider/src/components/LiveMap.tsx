import type { GeoPoint } from '@freshlyhub/core';
import type { ReactNode } from 'react';

/**
 * The web build of the live map. The map library only runs on Android and iOS (see LiveMap.native.tsx),
 * so in a browser this always shows the fallback, which is the drawn map.
 */
export const liveMapAvailable: boolean = false;

export interface LiveMapProps {
  height?: number;
  /** Where the partner is heading: the store, or the pin the customer set. */
  destination: GeoPoint;
  destinationTitle: string;
  /** Read by screen readers in place of the map. */
  label: string;
  /** Shown instead of the map when this build cannot draw one. */
  fallback?: ReactNode;
}

export function LiveMap({ fallback = null }: LiveMapProps) {
  return <>{fallback}</>;
}
