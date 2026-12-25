/** Joins class names, skipping falsy values. Plain module, so server components can call it too. */
export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}
