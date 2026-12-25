/**
 * Class-name helpers and layout constants for the marketing site.
 * Plain strings, so both server and client components can use them
 * (the kit's `cn` lives in a client module and cannot be called on the server).
 */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** 1280px content width with 16 / 24 / 32px gutters. */
export const CONTAINER = 'mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8';

/** Vertical rhythm between bands. */
export const SECTION = 'py-14 sm:py-16 lg:py-24';

export const H1 = 'text-balance text-[34px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[44px] lg:text-[56px]';
export const H1_PAGE = 'text-balance text-[32px] font-bold leading-[1.1] tracking-[-0.02em] sm:text-[40px] lg:text-[48px]';
export const H2 = 'text-balance text-[26px] font-bold leading-[1.15] tracking-[-0.02em] sm:text-[32px] lg:text-[40px]';
export const H3 = 'text-display-md text-ink';
export const LEAD = 'text-pretty text-[17px] leading-[1.55] text-body sm:text-[18px]';
export const TEXT_LINK = 'font-semibold text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-ink';

/** "06:00" becomes "6 am", "23:30" becomes "11:30 pm". */
export function formatClock(time: string): string {
  const [h, m] = time.split(':').map(Number) as [number, number];
  const hour = h % 12 || 12;
  return `${hour}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`;
}
