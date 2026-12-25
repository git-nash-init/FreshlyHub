import { summariseEarnings, type EarningDay } from '@freshlyhub/core';

export type Period = 'today' | 'week' | 'lastWeek';

export const PERIOD_LABEL: Record<Period, string> = { today: 'Today', week: 'This week', lastWeek: 'Last week' };

const DAY_MS = 86400000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Same day key the rider store writes earnings under. */
export const dayKey = (d: Date = new Date()) => d.toISOString().slice(0, 10);

const emptyDay = (date: string): EarningDay => ({ date, deliveries: 0, baseFare: 0, incentives: 0, tips: 0, onlineMinutes: 0 });

export const dayTotal = (d: EarningDay) => d.baseFare + d.incentives + d.tips;

/** Monday to Sunday of the week `offset` weeks from this one (0 is this week, -1 is last week). */
export function weekDays(earnings: EarningDay[], offset: number, now: Date = new Date()): EarningDay[] {
  const today = new Date(`${dayKey(now)}T00:00:00.000Z`);
  const sinceMonday = (today.getUTCDay() + 6) % 7;
  const monday = today.getTime() - sinceMonday * DAY_MS + offset * 7 * DAY_MS;
  return Array.from({ length: 7 }, (_, i) => {
    const key = dayKey(new Date(monday + i * DAY_MS));
    return earnings.find((e) => e.date === key) ?? emptyDay(key);
  });
}

export function todayEarnings(earnings: EarningDay[], now: Date = new Date()): EarningDay {
  const key = dayKey(now);
  return earnings.find((e) => e.date === key) ?? emptyDay(key);
}

export function periodDays(earnings: EarningDay[], period: Period): EarningDay[] {
  if (period === 'today') return [todayEarnings(earnings)];
  return weekDays(earnings, period === 'week' ? 0 : -1);
}

export const periodSummary = (earnings: EarningDay[], period: Period) => summariseEarnings(periodDays(earnings, period));

export const weekdayShort = (date: string) => WEEKDAYS[new Date(`${date}T00:00:00.000Z`).getUTCDay()];
export const weekdayLong = (date: string) => WEEKDAYS_LONG[new Date(`${date}T00:00:00.000Z`).getUTCDay()];

/** "3 h 12 min", "45 min". */
export function formatDuration(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  if (h === 0) return `${m} min`;
  return m % 60 === 0 ? `${h} h` : `${h} h ${m % 60} min`;
}

/** Minutes online today: what is already recorded plus the current session. */
export function onlineMinutesToday(today: EarningDay, onlineSince: string | undefined, now: number): number {
  const live = onlineSince ? Math.max(0, (now - new Date(onlineSince).getTime()) / 60000) : 0;
  return today.onlineMinutes + live;
}
