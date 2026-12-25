import { formatDateTime, useSupportStore } from '@freshlyhub/core';
import { Badge, Button, ConfirmSheet, EmptyState, InlineNotice, Row, Screen, Text, layout, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Fragment, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { Composer, DayMarker, MessageBubble } from '@/components/account/Conversation';
import { SignInPrompt, TICKET_CATEGORY_LABEL, TICKET_PRIORITY_LABEL, TICKET_STATUS, dayLabel, useUser } from '@/components/account/common';

export default function TicketScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const user = useUser();
  const { id } = useLocalSearchParams<{ id: string }>();
  const ticket = useSupportStore((s) => s.tickets.find((t) => t.id === id));
  const reply = useSupportStore((s) => s.reply);
  const close = useSupportStore((s) => s.close);
  const [text, setText] = useState('');
  const [confirmClose, setConfirmClose] = useState(false);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);

  if (!user) return <SignInPrompt title="Ticket" icon="Lifebuoy" heading="Sign in to see this ticket" body="Tickets are kept with the account that raised them." />;

  if (!ticket) {
    return (
      <Screen title="Ticket">
        <EmptyState
          icon="Lifebuoy"
          title="We could not find that ticket"
          body="It may belong to another account, or the link is old. All your tickets are listed under Support tickets."
          actionLabel="See your tickets"
          onAction={() => router.replace('/support')}
        />
      </Screen>
    );
  }

  const status = TICKET_STATUS[ticket.status];
  const closed = ticket.status === 'closed';
  const toEnd = (animated: boolean) => scroller.current?.scrollToEnd({ animated });

  const send = () => {
    const message = text.trim();
    if (!message) return;
    reply(ticket.id, message);
    setText('');
    toast('Reply added. The support team has been told.', { tone: 'success' });
  };

  return (
    <Screen
      title={ticket.number}
      subtitle={`Raised ${formatDateTime(ticket.createdAt)}`}
      border
      scroll={false}
      footer={
        closed ? (
          <View style={{ gap: spacing.md }}>
            <InlineNotice tone="info" icon="Lock" text="This ticket is closed, so it cannot take new replies." />
            <Button title="Raise a new ticket" variant="secondary" onPress={() => router.push('/support/new')} />
          </View>
        ) : (
          <Composer value={text} onChangeText={setText} onSend={send} placeholder="Reply to support" />
        )
      }
    >
      <ScrollView
        ref={scroller}
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => toEnd(true)}
        onLayout={() => toEnd(false)}
        contentContainerStyle={{ paddingBottom: spacing.base, flexGrow: 1 }}
      >
        <View style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.base, gap: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.hairlineSoft }}>
          <Text variant="displaySm" accessibilityRole="header">
            {ticket.subject}
          </Text>
          <Row gap="sm" wrap>
            <Badge label={status.label} tone={status.tone} icon={status.icon} />
            <Badge label={TICKET_CATEGORY_LABEL[ticket.category]} />
            <Badge label={`${TICKET_PRIORITY_LABEL[ticket.priority]} priority`} />
          </Row>
          {ticket.status === 'resolved' ? (
            <Text variant="bodySm" color="body">
              Support marked this as resolved. Reply below if it is not, or close the ticket if you are happy with the answer.
            </Text>
          ) : null}
          {closed ? null : <Button title="Close ticket" variant="secondary" size="sm" onPress={() => setConfirmClose(true)} />}
        </View>

        <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.base, gap: spacing.md }}>
          {ticket.messages.map((message, i) => {
            const label = dayLabel(message.at);
            const previous = ticket.messages[i - 1];
            return (
              <Fragment key={message.id}>
                {!previous || dayLabel(previous.at) !== label ? <DayMarker label={label} /> : null}
                <MessageBubble message={message} senderName="FreshlyHub support" />
              </Fragment>
            );
          })}
          {!closed && ticket.messages[ticket.messages.length - 1]?.from === 'me' ? (
            <Text variant="captionSm" color="muted" align="center" style={{ marginTop: spacing.xs }}>
              Waiting for support to reply. You will get a notification when they do.
            </Text>
          ) : null}
        </View>
      </ScrollView>

      <ConfirmSheet
        visible={confirmClose}
        onClose={() => setConfirmClose(false)}
        title={`Close ticket ${ticket.number}?`}
        body="Support will stop working on it and you will not be able to reply here again. The conversation stays in your ticket list. If the problem comes back you will need to raise a new ticket."
        confirmLabel="Close ticket"
        danger
        onConfirm={() => {
          close(ticket.id);
          toast(`Ticket ${ticket.number} closed.`);
        }}
      />
    </Screen>
  );
}
