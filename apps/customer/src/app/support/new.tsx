import { useOrder, useSupportStore, type TicketCategory, type TicketPriority } from '@freshlyhub/core';
import { Button, Chip, Icon, InlineNotice, Input, Row, Screen, Text, haptic, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { SignInPrompt, TICKET_CATEGORY_LABEL, TICKET_PRIORITY_LABEL, useUser } from '@/components/account/common';

const CATEGORIES: TicketCategory[] = ['order_issue', 'payment', 'app_problem', 'feedback', 'partner_request', 'other'];
const PRIORITIES: TicketPriority[] = ['low', 'medium', 'high', 'urgent'];
const PRIORITY_HINT: Record<TicketPriority, string> = {
  low: 'A question or suggestion. We reply within 2 days.',
  medium: 'Something is wrong but it can wait. We reply within a day.',
  high: 'Money or an order is affected. We reply within 4 hours.',
  urgent: 'A delivery in progress or a safety concern. We reply within 30 minutes.',
};
const SUBJECT_MIN = 5;
const DESCRIPTION_MIN = 20;
const DESCRIPTION_MAX = 1000;

interface Errors {
  category?: string;
  subject?: string;
  description?: string;
}

export default function NewTicketScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const user = useUser();
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  const order = useOrder(orderId);
  const create = useSupportStore((s) => s.create);
  const orderRef = order?.number ?? orderId;
  const [category, setCategory] = useState<TicketCategory | undefined>(orderId ? 'order_issue' : undefined);
  const [priority, setPriority] = useState<TicketPriority>(orderId ? 'high' : 'medium');
  const [subject, setSubject] = useState(orderRef ? `Problem with order ${orderRef}` : '');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  if (!user) return <SignInPrompt title="New ticket" icon="Lifebuoy" heading="Sign in to raise a ticket" body="We reply inside the ticket, so it needs to be linked to your account." />;

  const clear = (field: keyof Errors) => {
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const submit = () => {
    if (submitting) return;
    const next: Errors = {
      category: category ? undefined : 'Choose what this is about.',
      subject: !subject.trim() ? 'Enter a subject, for example "Refund not received".' : subject.trim().length < SUBJECT_MIN ? `Make the subject at least ${SUBJECT_MIN} characters long.` : undefined,
      description: !description.trim()
        ? 'Describe what happened so we can help.'
        : description.trim().length < DESCRIPTION_MIN
          ? `Add a little more detail. ${DESCRIPTION_MIN - description.trim().length} more characters are needed.`
          : undefined,
    };
    setErrors(next);
    if (!category || next.subject || next.description) return haptic('error');
    setSubmitting(true);
    // Stands in for the request that creates the ticket.
    setTimeout(() => {
      const ticket = create({ subject: subject.trim(), category, priority, description: description.trim() });
      setSubmitting(false);
      toast(`Ticket ${ticket.number} raised. We will reply inside the ticket.`, { tone: 'success' });
      router.replace(`/support/${ticket.id}`);
    }, 700);
  };

  return (
    <Screen title="New ticket" padded footer={<Button title="Raise ticket" onPress={submit} loading={submitting} />}>
      <View style={{ gap: spacing.lg, paddingTop: spacing.sm }}>
        {orderRef ? <InlineNotice tone="info" icon="Receipt" text={`This ticket is about order ${orderRef}. The support team will see the order details.`} /> : null}

        <View style={{ gap: spacing.sm }}>
          <Text variant="titleMd" accessibilityRole="header">
            What is this about?
          </Text>
          <Row gap="sm" wrap>
            {CATEGORIES.map((c) => (
              <Chip
                key={c}
                label={TICKET_CATEGORY_LABEL[c]}
                selected={category === c}
                onPress={() => {
                  setCategory(c);
                  clear('category');
                }}
              />
            ))}
          </Row>
          {errors.category ? (
            <Row gap="xs">
              <Icon name="WarningCircle" size={14} color={colors.error} weight="fill" />
              <Text variant="captionSm" color="error" accessibilityLiveRegion="polite" style={{ flex: 1 }}>
                {errors.category}
              </Text>
            </Row>
          ) : null}
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text variant="titleMd" accessibilityRole="header">
            How urgent is it?
          </Text>
          <Row gap="sm" wrap>
            {PRIORITIES.map((p) => (
              <Chip key={p} label={TICKET_PRIORITY_LABEL[p]} selected={priority === p} onPress={() => setPriority(p)} />
            ))}
          </Row>
          <Text variant="captionSm" color="muted" accessibilityLiveRegion="polite">
            {PRIORITY_HINT[priority]}
          </Text>
        </View>

        <View style={{ gap: spacing.base }}>
          <Input
            label="Subject"
            value={subject}
            onChangeText={(v) => {
              setSubject(v);
              clear('subject');
            }}
            error={errors.subject}
            maxLength={80}
            returnKeyType="next"
            autoCapitalize="sentences"
          />
          <Input
            label="What happened?"
            value={description}
            onChangeText={(v) => {
              setDescription(v);
              clear('description');
            }}
            error={errors.description}
            hint={`Include dates, amounts and item names if you have them. ${description.length} of ${DESCRIPTION_MAX} characters.`}
            multiline
            maxLength={DESCRIPTION_MAX}
            autoCapitalize="sentences"
          />
        </View>
      </View>
    </Screen>
  );
}
