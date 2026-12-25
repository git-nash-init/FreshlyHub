import {
  formatDate, useAuthStore, useChatStore, type Address, type SupportTicket, type TicketCategory, type TicketPriority,
} from '@freshlyhub/core';
import { EmptyState, Screen, Text, layout, spacing, type BadgeProps, type IconName } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';

/** Version shown on Account, About and the update screen. Matches app.json. */
export const APP_VERSION = '2.0.0';

/** Placeholder contact details. Nothing here reaches a real person. */
export const CONTACT = {
  phoneDisplay: '1800 000 0000',
  phoneUrl: 'tel:18000000000',
  email: 'help@freshlyhub.example',
  whatsappDisplay: '+91 00000 00000',
  whatsappUrl: 'https://wa.me/910000000000',
  hours: 'Every day, 7 am to 11:30 pm',
  office: ['FreshlyHub (demo address)', '2nd floor, Example House, GS Road', 'Guwahati 781005, Assam'],
} as const;

export const SUPPORT_THREAD_ID = 'chat-support';

/** The signed-in user, or null for guests. */
export const useUser = () => useAuthStore((s) => s.user);

/** Opens the support conversation, creating it first for people who have never written in. */
export function useSupportChat() {
  const router = useRouter();
  const open = useChatStore((s) => s.open);
  return () => {
    open({ id: SUPPORT_THREAD_ID, with: 'support', title: 'FreshlyHub support', subtitle: 'Usually replies in 2 minutes' });
    router.push(`/chat/${SUPPORT_THREAD_ID}`);
  };
}

/** Small muted heading above a group of list rows. */
export function GroupLabel({ title }: { title: string }) {
  return (
    <Text variant="titleSm" color="muted" accessibilityRole="header" style={{ paddingHorizontal: layout.gutter, marginTop: spacing.lg, marginBottom: spacing.xs }}>
      {title}
    </Text>
  );
}

/** Shown in place of a screen that only makes sense with an account. */
export function SignInPrompt({ title, icon, heading, body }: { title: string; icon: IconName; heading: string; body: string }) {
  const router = useRouter();
  return (
    <Screen title={title}>
      <EmptyState icon={icon} title={heading} body={body} actionLabel="Sign in" onAction={() => router.push('/login')} />
    </Screen>
  );
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Whole days between an ISO time and now: 0 is today, 1 is yesterday. */
export function daysAgo(iso: string, now: Date = new Date()): number {
  return Math.max(0, Math.round((startOfDay(now) - startOfDay(new Date(iso))) / 86400000));
}

/** "Today", "Yesterday", then a date. */
export function dayLabel(iso: string, now: Date = new Date()): string {
  const days = daysAgo(iso, now);
  return days === 0 ? 'Today' : days === 1 ? 'Yesterday' : formatDate(iso);
}

/** Splits a newest-first list into day sections, keeping the order. */
export function groupByDay<T extends { at: string }>(items: T[]): { label: string; items: T[] }[] {
  const groups: { label: string; items: T[] }[] = [];
  for (const item of items) {
    const label = dayLabel(item.at);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
}

export const addressTitle = (a: Address) => (a.label === 'home' ? 'Home' : a.label === 'work' ? 'Work' : a.area);
export const addressIcon = (a: Address): IconName => (a.label === 'home' ? 'House' : a.label === 'work' ? 'Briefcase' : 'MapPin');
export const addressText = (a: Address) => [a.line1, a.line2, a.landmark, `${a.area}, ${a.city} ${a.pincode}`].filter(Boolean).join(', ');

export const TICKET_CATEGORY_LABEL: Record<TicketCategory, string> = {
  order_issue: 'Order issue',
  payment: 'Payment',
  app_problem: 'App problem',
  feedback: 'Feedback',
  partner_request: 'Partnership request',
  other: 'Something else',
};

export const TICKET_PRIORITY_LABEL: Record<TicketPriority, string> = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' };

export const TICKET_STATUS: Record<SupportTicket['status'], { label: string; tone: NonNullable<BadgeProps['tone']>; icon: IconName }> = {
  open: { label: 'Open', tone: 'info', icon: 'Circle' },
  in_progress: { label: 'In progress', tone: 'warning', icon: 'Hourglass' },
  resolved: { label: 'Resolved', tone: 'success', icon: 'CheckCircle' },
  closed: { label: 'Closed', tone: 'neutral', icon: 'Lock' },
};
