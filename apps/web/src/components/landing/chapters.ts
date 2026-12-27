/**
 * Where each part of the landing-page journey starts and ends, as a share of the scroll (0 to 1).
 * Kept apart from the 3D scene so the page can read these without loading three.js.
 */
export const CHAPTERS = { heroEnd: 0.1, aislesEnd: 0.58, packStop: 0.64, packEnd: 0.72, rideStart: 0.78, rideEnd: 0.94 } as const;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * How far along the route the rider is (0 to 1) for a scroll position.
 * Pulls away, cruises, then brakes: constant acceleration at both ends.
 */
export function rideProgress(p: number): number {
  const s = clamp01((p - CHAPTERS.rideStart) / (CHAPTERS.rideEnd - CHAPTERS.rideStart));
  const a = 0.2;
  if (s < a) return (0.5 * s * s) / a / (1 - a);
  if (s < 1 - a) return (s - a / 2) / (1 - a);
  return 1 - (0.5 * (1 - s) * (1 - s)) / a / (1 - a);
}
