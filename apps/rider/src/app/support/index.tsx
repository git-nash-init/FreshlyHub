import { MIN_PAYOUT, formatPrice } from '@freshlyhub/core';
import { Icon, Row, Screen, Tap, Text, layout, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { BigButton, LoadGate, MenuRow, Pill, useLoad } from '@/components/ui';
import { CASH_LIMIT, DAILY_BONUS, DAILY_TARGET, SUPPORT_PHONE } from '@/lib/constants';
import { callNumber } from '@/lib/links';

type Topic = 'Earnings' | 'Deliveries' | 'Cash' | 'Account' | 'Safety';

/** Written for partners. The shared FAQ list in @freshlyhub/core answers customer questions only. */
const PARTNER_FAQS: { id: string; topic: Topic; question: string; answer: string }[] = [
  { id: 'p1', topic: 'Earnings', question: 'How is my pay for a delivery worked out?', answer: 'Each request shows the base fare before you accept it. The fare depends on the distance from the store to the customer. Tips from customers are added on top and go to you in full.' },
  { id: 'p2', topic: 'Earnings', question: 'When do I get paid?', answer: `Earnings are settled to your bank account every week. You can also withdraw at any time once your balance is ${formatPrice(MIN_PAYOUT)} or more. A withdrawal usually reaches your bank within 1 working day.` },
  { id: 'p3', topic: 'Earnings', question: 'How do incentives work?', answer: `Complete ${DAILY_TARGET} deliveries in a day and you earn ${formatPrice(DAILY_BONUS)} extra. Weekly and weekend targets are shown under Earnings. An incentive is added to the payout for the week in which you reach it.` },
  { id: 'p4', topic: 'Deliveries', question: 'What happens if I decline or miss a request?', answer: 'The order is offered to another partner. A request waits 30 seconds. If you need a break, go offline so requests are not sent to you.' },
  { id: 'p5', topic: 'Deliveries', question: 'An item is missing at the store. What do I do?', answer: 'Ask the store staff first. If they do not have it, tap "Report a missing item" on the pickup screen and carry on with the rest of the order. The customer is refunded for that item.' },
  { id: 'p6', topic: 'Deliveries', question: 'The customer does not have a delivery code.', answer: 'Tap "Customer has no code" on the handover screen and take a photo of the order at the door. The photo is your proof of delivery.' },
  { id: 'p7', topic: 'Deliveries', question: 'I cannot reach the customer.', answer: 'Call once and send a message from the app. Wait 5 minutes at the address. If there is still no answer, tap "Cannot complete this delivery" and choose the reason. Support will tell you where to return the items.' },
  { id: 'p8', topic: 'Cash', question: 'What do I do with cash from cash-on-delivery orders?', answer: `It is added to your cash in hand. Deposit it at the hub counter or by UPI to FreshlyHub. If you hold more than ${formatPrice(CASH_LIMIT)}, withdrawals pause until you deposit.` },
  { id: 'p9', topic: 'Account', question: 'How do I change my bank account or vehicle?', answer: 'Go to Account, then Bank details or Vehicle. A new bank account is used from your next payout. A new vehicle needs its registration certificate under Documents.' },
  { id: 'p10', topic: 'Account', question: 'A document is about to expire.', answer: 'Go to Account, then Documents, and add a photo of the renewed document. It shows as verified after our team has checked it.' },
  { id: 'p11', topic: 'Safety', question: 'What should I do if I have an accident?', answer: 'Stop somewhere safe. Use the Emergency button to call 112 or partner support. Do not worry about the order: support will take care of the customer.' },
  { id: 'p12', topic: 'Safety', question: 'Can I stop delivering in heavy rain?', answer: 'Yes. Your safety comes first. Go offline when the roads are not safe. You are never penalised for going offline between deliveries.' },
];

const TOPICS: ('All' | Topic)[] = ['All', 'Earnings', 'Deliveries', 'Cash', 'Account', 'Safety'];

export default function HelpCentreScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const load = useLoad();
  const [topic, setTopic] = useState<'All' | Topic>('All');
  const [open, setOpen] = useState<string>();
  const faqs = PARTNER_FAQS.filter((f) => topic === 'All' || f.topic === topic);

  const call = async () => {
    const ok = await callNumber(SUPPORT_PHONE);
    if (!ok) toast(`This device cannot place calls. Dial ${SUPPORT_PHONE} from a phone.`, { tone: 'error' });
  };

  return (
    <Screen title="Help centre" footer={<BigButton title="Call support" icon="Phone" onPress={call} />}>
      <MenuRow icon="ChatCircleDots" title="Chat with support" subtitle="Usually answers within a few minutes" onPress={() => router.push('/support/chat')} />
      <Text variant="displayMd" accessibilityRole="header" style={{ paddingHorizontal: layout.gutter, marginTop: spacing.lg, marginBottom: spacing.sm }}>
        Common questions
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: spacing.sm, paddingVertical: spacing.sm }} accessibilityRole="radiogroup" accessibilityLabel="Filter questions by topic">
        {TOPICS.map((t) => (
          <Pill key={t} label={t} selected={t === topic} onPress={() => setTopic(t)} />
        ))}
      </ScrollView>
      <LoadGate load={load} rows={4}>
        <View style={{ paddingHorizontal: layout.gutter }}>
          {faqs.map((f) => {
            const expanded = open === f.id;
            return (
              <View key={f.id} style={{ borderBottomWidth: 1, borderBottomColor: colors.hairlineSoft }}>
                <Tap onPress={() => setOpen(expanded ? undefined : f.id)} hitSlop={0} accessibilityState={{ expanded }} style={{ minHeight: 60, paddingVertical: spacing.md }}>
                  <Row gap="md">
                    <Text variant="titleMd" style={{ flex: 1 }}>
                      {f.question}
                    </Text>
                    <Icon name={expanded ? 'CaretUp' : 'CaretDown'} size={20} />
                  </Row>
                </Tap>
                {expanded ? (
                  <Text variant="bodyMd" color="body" accessibilityLiveRegion="polite" style={{ paddingBottom: spacing.base }}>
                    {f.answer}
                  </Text>
                ) : null}
              </View>
            );
          })}
        </View>
      </LoadGate>
    </Screen>
  );
}
