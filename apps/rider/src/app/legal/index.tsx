import { LEGAL_DOCS, formatDate } from '@freshlyhub/core';
import { Screen, spacing, type IconName } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { MenuRow, Notice } from '@/components/ui';

const SHOWN: { slug: string; icon: IconName }[] = [
  { slug: 'terms', icon: 'FileText' },
  { slug: 'privacy', icon: 'ShieldCheck' },
];

export default function LegalScreen() {
  const router = useRouter();
  const docs = SHOWN.flatMap(({ slug, icon }) => {
    const doc = LEGAL_DOCS.find((d) => d.slug === slug);
    return doc ? [{ doc, icon }] : [];
  });
  return (
    <Screen title="Legal">
      <View style={{ paddingTop: spacing.sm }}>
        {docs.map(({ doc, icon }) => (
          <MenuRow key={doc.slug} icon={icon} title={doc.title} subtitle={`Updated on ${formatDate(doc.updatedAt)}`} onPress={() => router.push(`/legal/${doc.slug}`)} />
        ))}
      </View>
      <View style={{ padding: spacing.base }}>
        <Notice tone="info" text="These are the FreshlyHub service terms and privacy policy. For a copy of your partner agreement, ask support in chat." actionLabel="Chat" onAction={() => router.push('/support/chat')} />
      </View>
    </Screen>
  );
}
