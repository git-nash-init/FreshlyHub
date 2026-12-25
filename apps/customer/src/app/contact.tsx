import { Button, Icon, InlineNotice, ListRow, Row, Screen, Text, layout, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { Linking, View } from 'react-native';
import { CONTACT, GroupLabel, useSupportChat } from '@/components/account/common';

export default function ContactScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const chatWithUs = useSupportChat();

  const open = async (url: string, fallback: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      toast(fallback, { tone: 'error' });
    }
  };

  return (
    <Screen title="Contact us">
      <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, gap: spacing.md }}>
        <Text variant="bodyMd" color="muted">
          Chat is the quickest way to reach us. Phone, email and WhatsApp are answered during support hours.
        </Text>
        <Button title="Chat with us" icon="ChatCircleDots" onPress={chatWithUs} />
        <InlineNotice tone="info" text="Demo build. The phone number, email address and office below are placeholders and do not reach anyone." />
      </View>

      <GroupLabel title="Other ways to reach us" />
      <ListRow
        icon="Phone"
        title="Call us"
        subtitle={`${CONTACT.phoneDisplay}, toll free`}
        onPress={() => open(CONTACT.phoneUrl, `This device cannot place calls. Dial ${CONTACT.phoneDisplay} from a phone.`)}
      />
      <ListRow
        icon="Envelope"
        title="Email us"
        subtitle={CONTACT.email}
        onPress={() => open(`mailto:${CONTACT.email}?subject=${encodeURIComponent('Help with FreshlyHub')}`, `No email app is set up here. Write to ${CONTACT.email}.`)}
      />
      <ListRow
        icon="WhatsappLogo"
        title="WhatsApp"
        subtitle={CONTACT.whatsappDisplay}
        onPress={() => open(CONTACT.whatsappUrl, `We could not open WhatsApp. Message ${CONTACT.whatsappDisplay} from the app.`)}
      />
      <ListRow icon="Lifebuoy" title="Raise a ticket" subtitle="For refunds, payments and anything that needs a follow-up" onPress={() => router.push('/support/new')} divider={false} />

      <GroupLabel title="Support hours" />
      <Row gap="md" align="flex-start" style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.md }}>
        <Icon name="Clock" size={24} color={colors.ink} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyMd">{CONTACT.hours}</Text>
          <Text variant="bodySm" color="muted">
            Chat and tickets can be sent at any time. Messages sent overnight are answered first thing in the morning.
          </Text>
        </View>
      </Row>

      <GroupLabel title="Office" />
      <Row gap="md" align="flex-start" style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.md }}>
        <Icon name="Buildings" size={24} color={colors.ink} />
        <View style={{ flex: 1, gap: 2 }}>
          {CONTACT.office.map((line, i) => (
            <Text key={line} variant={i === 0 ? 'bodyMd' : 'bodySm'} color={i === 0 ? 'ink' : 'muted'}>
              {line}
            </Text>
          ))}
          <Text variant="bodySm" color="muted" style={{ marginTop: spacing.xs }}>
            The office does not take walk-in orders or returns.
          </Text>
        </View>
      </Row>
    </Screen>
  );
}
