import { api, useQuery, type Faq } from '@freshlyhub/core';
import { Button, Chip, EmptyState, ErrorState, Icon, InlineNotice, ListRow, Row, Screen, SearchField, Skeleton, Tap, Text, layout, radius, spacing, useTheme } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSupportChat } from '@/components/account/common';

const ALL = 'All';

export default function HelpScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const chatWithUs = useSupportChat();
  const faqs = useQuery(() => api.faqs(), []);
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState(ALL);
  const [openId, setOpenId] = useState<string>();

  const all = faqs.data ?? [];
  const topics = [ALL, ...new Set(all.map((f) => f.topic))];
  const q = query.trim().toLowerCase();
  const matches = all.filter((f) => (topic === ALL || f.topic === topic) && (!q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)));

  return (
    <Screen title="Help and support" onRefresh={faqs.data ? faqs.refetch : undefined} refreshing={faqs.isRefreshing}>
      <View style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.xs, paddingBottom: spacing.md, flexDirection: 'row' }}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Search help" editable={faqs.status === 'success'} />
      </View>

      {faqs.status === 'loading' ? (
        <FaqSkeleton />
      ) : faqs.status === 'error' ? (
        <ErrorState error={faqs.error} onRetry={faqs.refetch} fill={false} />
      ) : (
        <>
          {faqs.error ? (
            <View style={{ paddingHorizontal: layout.gutter, paddingBottom: spacing.md }}>
              <InlineNotice tone="warning" icon="WifiSlash" text="We could not refresh Help. Showing the answers saved earlier." actionLabel="Try again" onAction={faqs.refetch} />
            </View>
          ) : null}

          <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: spacing.sm, paddingBottom: spacing.sm }}>
            {topics.map((name) => (
              <Chip key={name} label={name} selected={topic === name} onPress={() => setTopic(name)} />
            ))}
          </ScrollView>

          {matches.length === 0 ? (
            <EmptyState
              icon="MagnifyingGlass"
              title={q ? `No answers match "${query.trim()}"` : 'No answers in this topic yet'}
              body="Try a shorter word such as refund, delivery or wallet, or ask us directly below."
              actionLabel={q ? 'Clear search' : 'Show all topics'}
              onAction={() => {
                setQuery('');
                setTopic(ALL);
              }}
              fill={false}
            />
          ) : (
            <View>
              <Text variant="captionSm" color="muted" accessibilityLiveRegion="polite" style={{ paddingHorizontal: layout.gutter, paddingTop: spacing.sm }}>
                {matches.length} {matches.length === 1 ? 'answer' : 'answers'}
              </Text>
              {matches.map((faq, i) => (
                <FaqItem key={faq.id} faq={faq} open={openId === faq.id} onToggle={() => setOpenId(openId === faq.id ? undefined : faq.id)} divider={i < matches.length - 1} showTopic={topic === ALL} />
              ))}
            </View>
          )}
        </>
      )}

      <View style={{ marginHorizontal: layout.gutter, marginTop: spacing.xl, backgroundColor: colors.surfaceSoft, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md }}>
        <View style={{ gap: spacing.xs }}>
          <Text variant="displaySm" accessibilityRole="header">
            Still need help?
          </Text>
          <Text variant="bodySm" color="body">
            Chat gets the fastest answer. Raise a ticket for anything that needs a follow-up, such as a refund.
          </Text>
        </View>
        <Button title="Chat with us" icon="ChatCircleDots" onPress={chatWithUs} />
        <Button title="Raise a ticket" icon="Lifebuoy" variant="secondary" onPress={() => router.push('/support/new')} />
      </View>

      <View style={{ marginTop: spacing.base }}>
        <ListRow icon="ListBullets" title="Your tickets" onPress={() => router.push('/support')} />
        <ListRow icon="Phone" title="Call, email or WhatsApp" onPress={() => router.push('/contact')} divider={false} />
      </View>
    </Screen>
  );
}

function FaqItem({ faq, open, onToggle, divider, showTopic }: { faq: Faq; open: boolean; onToggle: () => void; divider: boolean; showTopic: boolean }) {
  const { colors } = useTheme();
  return (
    <View>
      <Tap onPress={onToggle} hitSlop={0} haptics="select" accessibilityState={{ expanded: open }} label={`${faq.question}. ${open ? 'Hide the answer' : 'Show the answer'}`}>
        <Row gap="md" style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.base, minHeight: 60 }}>
          <View style={{ flex: 1, gap: 2 }}>
            {showTopic ? (
              <Text variant="captionSm" color="muted">
                {faq.topic}
              </Text>
            ) : null}
            <Text variant={open ? 'titleMd' : 'bodyMd'}>{faq.question}</Text>
          </View>
          <Icon name={open ? 'CaretUp' : 'CaretDown'} size={18} color={colors.muted} />
        </Row>
      </Tap>
      {open ? (
        <Text variant="bodyMd" color="body" style={{ paddingHorizontal: layout.gutter, paddingBottom: spacing.base }}>
          {faq.answer}
        </Text>
      ) : null}
      {divider ? <View style={{ height: 1, backgroundColor: colors.hairlineSoft, marginLeft: layout.gutter }} /> : null}
    </View>
  );
}

function FaqSkeleton() {
  return (
    <View accessibilityLabel="Loading answers" style={{ paddingHorizontal: layout.gutter, gap: spacing.lg, paddingTop: spacing.sm }}>
      <Row gap="sm">
        {[56, 84, 72, 92].map((w, i) => (
          <Skeleton key={i} width={w} height={36} radius={18} />
        ))}
      </Row>
      {[92, 70, 84, 62, 78, 88].map((w, i) => (
        <Row key={i} gap="md" justify="space-between">
          <Skeleton width={`${w - 12}%`} height={18} />
          <Skeleton width={18} height={18} />
        </Row>
      ))}
    </View>
  );
}
