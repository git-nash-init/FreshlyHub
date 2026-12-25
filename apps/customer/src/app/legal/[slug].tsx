import { api, formatDate, useQuery, type LegalDoc } from '@freshlyhub/core';
import { EmptyState, ErrorState, ListRow, Screen, Skeleton, Text, layout, spacing, useTheme } from '@freshlyhub/ui-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { GroupLabel } from '@/components/account/common';

const RELATED: { slug: LegalDoc['slug']; title: string }[] = [
  { slug: 'terms', title: 'Terms of service' },
  { slug: 'privacy', title: 'Privacy policy' },
  { slug: 'refunds', title: 'Refund policy' },
  { slug: 'returns', title: 'Return policy' },
  { slug: 'cancellation', title: 'Cancellation policy' },
];

export default function LegalScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const doc = useQuery(() => api.legal(slug), [slug]);

  if (doc.status === 'loading') {
    return (
      <Screen>
        <View accessibilityLabel="Loading" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, gap: spacing.md }}>
          <Skeleton width="70%" height={32} />
          <Skeleton width="40%" height={14} />
          {[0, 1, 2].map((i) => (
            <View key={i} style={{ gap: spacing.sm, marginTop: spacing.base }}>
              <Skeleton width="45%" height={20} />
              <Skeleton height={14} />
              <Skeleton height={14} />
              <Skeleton width="80%" height={14} />
            </View>
          ))}
        </View>
      </Screen>
    );
  }

  if (doc.status === 'error' || !doc.data) {
    return (
      <Screen>
        {doc.error?.code === 'not_found' ? (
          <EmptyState
            icon="FileText"
            title="We could not find that page"
            body="The link may be old. All our policies are listed on the About screen."
            actionLabel="Open About"
            onAction={() => router.replace('/about')}
          />
        ) : (
          <ErrorState error={doc.error} onRetry={doc.refetch} />
        )}
      </Screen>
    );
  }

  const { title, updatedAt, sections } = doc.data;
  const related = RELATED.filter((r) => r.slug !== doc.data?.slug);

  return (
    <Screen onRefresh={doc.refetch} refreshing={doc.isRefreshing}>
      <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm, maxWidth: 680, width: '100%', alignSelf: 'center' }}>
        <Text variant="displayXl" accessibilityRole="header">
          {title}
        </Text>
        <Text variant="captionSm" color="muted" style={{ marginTop: spacing.xs }}>
          Last updated {formatDate(updatedAt)}
        </Text>

        {sections.map((section) => (
          <View key={section.heading} style={{ marginTop: spacing.lg, gap: spacing.sm }}>
            <Text variant="displaySm" accessibilityRole="header">
              {section.heading}
            </Text>
            <Text variant="bodyMd" color="body" style={{ lineHeight: 26 }}>
              {section.body}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ marginTop: spacing.xl, borderTopWidth: 8, borderTopColor: colors.surfaceSoft }}>
        <GroupLabel title="More policies" />
        {related.map((r, i) => (
          <ListRow key={r.slug} icon="FileText" title={r.title} onPress={() => router.replace(`/legal/${r.slug}`)} divider={i < related.length - 1} />
        ))}
      </View>
    </Screen>
  );
}
