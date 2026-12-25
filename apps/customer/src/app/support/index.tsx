import { formatDate, timeAgo, useSupportStore, type SupportTicket } from '@freshlyhub/core';
import { Badge, Button, EmptyState, Icon, Row, Screen, Tap, Text, layout, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { SignInPrompt, TICKET_CATEGORY_LABEL, TICKET_STATUS, useUser } from '@/components/account/common';

const isOpen = (t: SupportTicket) => t.status === 'open' || t.status === 'in_progress';

export default function SupportTicketsScreen() {
  const router = useRouter();
  const user = useUser();
  const tickets = useSupportStore((s) => s.tickets);

  if (!user) return <SignInPrompt title="Support tickets" icon="Lifebuoy" heading="Sign in to raise a ticket" body="Tickets are kept with your account so you can follow the reply. You can still chat with us or read Help without signing in." />;

  const raise = () => router.push('/support/new');

  if (tickets.length === 0) {
    return (
      <Screen title="Support tickets">
        <EmptyState
          icon="Lifebuoy"
          title="No tickets yet"
          body="Raise a ticket for anything that needs a follow-up, such as a refund or a payment that went wrong."
          actionLabel="Raise a ticket"
          onAction={raise}
          secondaryLabel="Read Help first"
          onSecondary={() => router.push('/help')}
        />
      </Screen>
    );
  }

  const sorted = [...tickets].sort((a, b) => Number(isOpen(b)) - Number(isOpen(a)) || b.createdAt.localeCompare(a.createdAt));
  const openCount = tickets.filter(isOpen).length;

  return (
    <Screen
      title="Support tickets"
      subtitle={openCount ? `${openCount} being worked on` : 'Nothing waiting on us'}
      footer={<Button title="Raise a new ticket" icon="Plus" onPress={raise} />}
    >
      {sorted.map((ticket, i) => (
        <TicketRow key={ticket.id} ticket={ticket} divider={i < sorted.length - 1} onPress={() => router.push(`/support/${ticket.id}`)} />
      ))}
    </Screen>
  );
}

function TicketRow({ ticket, divider, onPress }: { ticket: SupportTicket; divider: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const status = TICKET_STATUS[ticket.status];
  const last = ticket.messages[ticket.messages.length - 1];
  return (
    <View>
      <Tap onPress={onPress} hitSlop={0} label={`Ticket ${ticket.number}, ${ticket.subject}. Status: ${status.label}. Raised on ${formatDate(ticket.createdAt)}`}>
        <View style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.base, gap: spacing.sm }}>
          <Row gap="sm" justify="space-between" align="flex-start">
            <Text variant="titleMd" style={{ flex: 1 }} numberOfLines={2}>
              {ticket.subject}
            </Text>
            <Badge label={status.label} tone={status.tone} icon={status.icon} />
          </Row>
          {last ? (
            <Text variant="bodySm" color="body" numberOfLines={2}>
              {last.from === 'me' ? 'You: ' : 'Support: '}
              {last.text}
            </Text>
          ) : null}
          <Row gap="sm" justify="space-between">
            <Text variant="captionSm" color="muted" style={{ flex: 1, fontVariant: ['tabular-nums'] }}>
              {ticket.number}, {TICKET_CATEGORY_LABEL[ticket.category].toLowerCase()}. {last ? `Updated ${timeAgo(last.at).toLowerCase()}` : `Raised ${formatDate(ticket.createdAt)}`}
            </Text>
            <Icon name="CaretRight" size={16} color={colors.mutedSoft} />
          </Row>
        </View>
      </Tap>
      {divider ? <View style={{ height: 1, backgroundColor: colors.hairlineSoft, marginLeft: layout.gutter }} /> : null}
    </View>
  );
}
