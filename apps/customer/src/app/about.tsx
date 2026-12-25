import { DEFAULT_SETTINGS, LANGUAGES, formatPrice } from '@freshlyhub/core';
import { ListRow, Logo, Row, Screen, Text, layout, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { APP_VERSION, GroupLabel } from '@/components/account/common';

export default function AboutScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <Screen title="About">
      <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.base, gap: spacing.base }}>
        <Logo size={36} />
        <Text variant="bodyMd" color="body" style={{ lineHeight: 26 }}>
          FreshlyHub delivers groceries, fresh produce, fish, meat and dairy across Guwahati from small hubs inside the neighbourhoods it serves. Most orders arrive in 9 to 15 minutes, and delivery is free above {formatPrice(DEFAULT_SETTINGS.freeDeliveryAbove)}.
        </Text>
        <Text variant="bodyMd" color="body" style={{ lineHeight: 26 }}>
          This is a demo build. The catalogue, stores, orders and payments are sample data kept on this phone, and no money moves.
        </Text>

        <Row style={{ backgroundColor: colors.surfaceSoft, borderRadius: radius.md, padding: spacing.base }} align="flex-start">
          <Fact label="Version" value={APP_VERSION} />
          <Fact label="City" value="Guwahati" />
          <Fact label="Languages" value={String(LANGUAGES.length)} />
        </Row>
      </View>

      <GroupLabel title="Our story" />
      <ListRow icon="Leaf" title="About FreshlyHub" subtitle="Where the food comes from and how it reaches you" onPress={() => router.push('/legal/about')} divider={false} />

      <GroupLabel title="Policies" />
      <ListRow icon="FileText" title="Terms of service" onPress={() => router.push('/legal/terms')} />
      <ListRow icon="ShieldCheck" title="Privacy policy" onPress={() => router.push('/legal/privacy')} />
      <ListRow icon="Receipt" title="Refund policy" onPress={() => router.push('/legal/refunds')} />
      <ListRow icon="Package" title="Return policy" onPress={() => router.push('/legal/returns')} />
      <ListRow icon="XCircle" title="Cancellation policy" onPress={() => router.push('/legal/cancellation')} divider={false} />

      <GroupLabel title="Credits" />
      <ListRow icon="Image" title="Image credits" subtitle="Who took the placeholder photographs" onPress={() => router.push('/legal/credits')} />
      <ListRow icon="Phone" title="Contact us" onPress={() => router.push('/contact')} divider={false} />

      <Text variant="captionSm" color="muted" align="center" style={{ marginTop: spacing.xl, paddingHorizontal: layout.gutter }}>
        Packed fresh in Guwahati. FreshlyHub version {APP_VERSION}.
      </Text>
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text variant="captionSm" color="muted">
        {label}
      </Text>
      <Text variant="titleMd" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
    </View>
  );
}
