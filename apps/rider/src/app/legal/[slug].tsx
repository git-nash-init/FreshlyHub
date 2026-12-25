import { LEGAL_DOCS, formatDate } from '@freshlyhub/core';
import { EmptyState, Screen, Text, spacing } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';

export default function LegalDocScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const doc = LEGAL_DOCS.find((d) => d.slug === slug);

  if (!doc) {
    return (
      <Screen title="Legal">
        <EmptyState icon="FileText" title="We could not find that document" body="Go back and choose a document from the list." actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen title={doc.title} padded>
      <Text variant="bodySm" color="body" style={{ paddingTop: spacing.sm }}>
        Updated on {formatDate(doc.updatedAt)}
      </Text>
      <View style={{ gap: spacing.lg, paddingTop: spacing.base, paddingBottom: spacing.xl }}>
        {doc.sections.map((s) => (
          <View key={s.heading} style={{ gap: spacing.xs }}>
            <Text variant="displaySm" accessibilityRole="header">
              {s.heading}
            </Text>
            <Text variant="bodyMd">{s.body}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}
