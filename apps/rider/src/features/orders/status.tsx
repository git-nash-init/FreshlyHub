import { formatDate, formatTime, type RiderJob } from '@freshlyhub/core';
import { Badge, type BadgeProps, type IconName } from '@freshlyhub/ui-native';
import { useLocalStore } from '@/store/local';

export type JobOutcome = 'delivered' | 'declined' | 'missed' | 'undelivered';

const OUTCOME: Record<JobOutcome, { label: string; tone: NonNullable<BadgeProps['tone']>; icon: IconName }> = {
  delivered: { label: 'Delivered', tone: 'success', icon: 'CheckCircle' },
  declined: { label: 'Declined', tone: 'neutral', icon: 'Prohibit' },
  missed: { label: 'Missed', tone: 'warning', icon: 'Clock' },
  undelivered: { label: 'Not delivered', tone: 'error', icon: 'WarningCircle' },
};

/** How a past job ended. "Not delivered" lives in this app's own notes because the shared store has no stage for it. */
export function useJobOutcome() {
  const undelivered = useLocalStore((s) => s.undelivered);
  return (job: RiderJob): JobOutcome => {
    if (undelivered[job.id]) return 'undelivered';
    if (job.stage === 'delivered') return 'delivered';
    return job.stage === 'missed' ? 'missed' : 'declined';
  };
}

export const outcomeLabel = (outcome: JobOutcome) => OUTCOME[outcome].label;

/** Status shown as text plus an icon, never by colour alone. */
export function OutcomeBadge({ outcome }: { outcome: JobOutcome }) {
  const o = OUTCOME[outcome];
  return <Badge label={o.label} tone={o.tone} icon={o.icon} />;
}

/** "Today, 10:12 am", "Yesterday, 6:40 pm", then "18 Dec 2026, 6:40 pm". */
export function formatWhen(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((startOfDay(now) - startOfDay(d)) / 86400000);
  const day = days === 0 ? 'Today' : days === 1 ? 'Yesterday' : formatDate(iso);
  return `${day}, ${formatTime(iso)}`;
}

export const jobWhen = (job: RiderJob) => formatWhen(job.completedAt ?? job.offeredAt);
