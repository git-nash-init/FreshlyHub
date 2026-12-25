'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Wraps a save so its button can show a loading state and cannot be pressed twice.
 * The store is synchronous, so a short pause stands in for the network round trip.
 */
export function useBusy(delayMs = 320) {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const run = useCallback(
    async (work: () => void) => {
      if (lock.current) return;
      lock.current = true;
      setBusy(true);
      await new Promise((resolve) => window.setTimeout(resolve, delayMs));
      try {
        work();
      } finally {
        lock.current = false;
        setBusy(false);
      }
    },
    [delayMs],
  );
  return [busy, run] as const;
}

/** The current time in milliseconds. Pass an interval to keep it ticking (countdowns). */
export function useNow(intervalMs?: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!intervalMs) return;
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}

/** "fresh-vegetables" from "Fresh Vegetables". Used for ids and blog slugs. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Adds "-2", "-3" and so on until the id is not already taken. */
export function uniqueId(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  const root = base || 'item';
  if (!used.has(root)) return root;
  let n = 2;
  while (used.has(`${root}-${n}`)) n += 1;
  return `${root}-${n}`;
}

/** Parses a typed amount. Returns undefined for blanks and anything that is not a plain number. */
export function parseNumber(text: string): number | undefined {
  const trimmed = text.trim();
  if (!/^\d+(\.\d+)?$/.test(trimmed)) return undefined;
  return Number(trimmed);
}

/** Today's date as YYYY-MM-DD in local time. Call from event handlers, not during render. */
export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Moves one item of a list by `delta` places and returns the new list. */
export function moveItem<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item as T);
  return next;
}
