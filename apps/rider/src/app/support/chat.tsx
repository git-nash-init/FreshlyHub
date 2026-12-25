import { formatTime, makeId } from '@freshlyhub/core';
import { IconButton, Input, Row, Screen, Text, layout, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Notice, Pill } from '@/components/ui';

interface Message {
  id: string;
  from: 'me' | 'support';
  text: string;
  at: string;
}

const TOPICS = ['My payout has not arrived', 'Problem with an order', 'Update my documents', 'I had an accident'];

/** Stands in for a support agent. Picks a reply from what the partner wrote. */
function autoReply(text: string): string {
  const t = text.toLowerCase();
  if (/accident|hurt|injur|unsafe|danger/.test(t)) return 'I am sorry to hear that. If you are hurt or in danger, call 112 now from the Emergency button. I am marking you offline and a support lead will phone you in the next few minutes.';
  if (/payout|withdraw|bank|money|paid/.test(t)) return 'I can see your payout request. Withdrawals reach the bank within 1 working day, and a little longer on bank holidays. If it has not arrived by tomorrow evening, message us here with the amount.';
  if (/order|customer|item|address|deliver/.test(t)) return 'Thank you. Please send the order number, for example FH-481043, and tell me what went wrong. I will check it with the store and the customer.';
  if (/document|licen|aadhaar|pan|rc|vehicle/.test(t)) return 'You can add a new photo under Account, then Documents. Our team checks new documents within 24 hours, and you can keep delivering while they do.';
  if (/incentive|bonus|target/.test(t)) return 'Incentives are added to the payout for the week in which you reach the target. You can see your progress under Earnings.';
  return 'Thank you for writing to us. Tell me a little more about what happened and I will help you with it.';
}

export default function SupportChatScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [messages, setMessages] = useState<Message[]>(() => [
    { id: 'hello', from: 'support', text: 'Hello, this is FreshlyHub partner support. How can we help you today?', at: new Date().toISOString() },
  ]);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<string>();

  // The reply arrives a moment after each message, as it would from a person typing.
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      setMessages((m) => [...m, { id: makeId('msg'), from: 'support', text: autoReply(pending), at: new Date().toISOString() }]);
      setPending(undefined);
    }, 1400);
    return () => clearTimeout(timer);
  }, [pending]);

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((m) => [...m, { id: makeId('msg'), from: 'me', text: clean, at: new Date().toISOString() }]);
    setDraft('');
    setPending(clean);
  };

  const started = messages.some((m) => m.from === 'me');

  return (
    <Screen title="Chat with support" subtitle="Partner support, 6 am to midnight" scroll={false} border>
      <ScrollView
        ref={scroller}
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}
        contentContainerStyle={{ padding: layout.gutter, gap: spacing.md }}
      >
        <Notice tone="info" text="Demo build: replies are automatic and this chat is not saved." />
        {messages.map((m) => {
          const mine = m.from === 'me';
          return (
            <View key={m.id} accessible accessibilityLabel={`${mine ? 'You' : 'Support'} at ${formatTime(m.at)}: ${m.text}`} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '86%' }}>
              <View
                style={{
                  backgroundColor: mine ? colors.ink : colors.surfaceStrong, borderRadius: radius.lg, paddingHorizontal: spacing.base, paddingVertical: spacing.md,
                  borderBottomRightRadius: mine ? radius.xs : radius.lg, borderBottomLeftRadius: mine ? radius.lg : radius.xs,
                }}
              >
                <Text variant="bodyMd" color={mine ? 'canvas' : 'ink'}>
                  {m.text}
                </Text>
              </View>
              <Text variant="captionSm" color="body" align={mine ? 'right' : 'left'} style={{ marginTop: spacing.xs, fontVariant: ['tabular-nums'] }}>
                {mine ? 'You' : 'Support'}, {formatTime(m.at)}
              </Text>
            </View>
          );
        })}
        <View accessibilityLiveRegion="polite">
          {pending ? (
            <Text variant="bodySm" color="body">
              Support is typing
            </Text>
          ) : null}
        </View>
        {started ? null : (
          <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
            <Text variant="titleSm">Or choose a topic</Text>
            <Row gap="sm" wrap>
              {TOPICS.map((t) => (
                <Pill key={t} label={t} onPress={() => send(t)} />
              ))}
            </Row>
          </View>
        )}
      </ScrollView>
      <Row gap="sm" align="flex-end" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: Math.max(insets.bottom, spacing.md), borderTopWidth: 1, borderTopColor: colors.hairlineSoft, backgroundColor: colors.canvas }}>
        <View style={{ flex: 1 }}>
          <Input label="Write a message" value={draft} onChangeText={setDraft} returnKeyType="send" onSubmitEditing={() => send(draft)} submitBehavior="submit" />
        </View>
        <IconButton icon="PaperPlaneRight" label="Send message" size={56} variant="soft" weight="fill" disabled={!draft.trim()} onPress={() => send(draft)} />
      </Row>
    </Screen>
  );
}
