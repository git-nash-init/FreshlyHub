import { timeAgo, useChatStore, type ChatThread } from '@freshlyhub/core';
import { Button, EmptyState, Icon, Row, Screen, Tap, Text, layout, spacing, useTheme, type IconName } from '@freshlyhub/ui-native';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { SignInPrompt, useSupportChat, useUser } from '@/components/account/common';

const WITH_ICON: Record<ChatThread['with'], IconName> = { support: 'Headset', store: 'Storefront', rider: 'Moped', customer: 'User' };

const lastAt = (thread: ChatThread) => thread.messages[thread.messages.length - 1]?.at ?? '';

function preview(thread: ChatThread): string {
  const last = thread.messages[thread.messages.length - 1];
  if (!last) return 'No messages yet. Say hello.';
  const text = last.text || 'Photo';
  return last.from === 'me' ? `You: ${text}` : text;
}

export default function InboxScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const user = useUser();
  const threads = useChatStore((s) => s.threads);
  const chatWithUs = useSupportChat();

  if (!user) return <SignInPrompt title="Messages" icon="ChatText" heading="Sign in to see your messages" body="Chats with support, stores and your delivery partner are kept with your account." />;

  const sorted = [...threads].sort((a, b) => lastAt(b).localeCompare(lastAt(a)));

  if (sorted.length === 0) {
    return (
      <Screen title="Messages">
        <EmptyState icon="ChatText" title="No messages yet" body="When you chat with support, a store or your delivery partner, the conversation is saved here." actionLabel="Chat with support" onAction={chatWithUs} />
      </Screen>
    );
  }

  return (
    <Screen title="Messages" footer={<Button title="Chat with support" icon="Headset" variant="secondary" onPress={chatWithUs} />}>
      {sorted.map((thread, i) => {
        const at = lastAt(thread);
        const hasUnread = thread.unread > 0;
        return (
          <View key={thread.id}>
            <Tap
              onPress={() => router.push(`/chat/${thread.id}`)}
              hitSlop={0}
              label={`${thread.title}. ${hasUnread ? `${thread.unread} unread. ` : ''}${preview(thread)}${at ? `. ${timeAgo(at)}` : ''}`}
            >
              <Row gap="md" style={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.md, minHeight: 76 }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={WITH_ICON[thread.with]} size={24} color={colors.ink} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Row gap="sm" justify="space-between">
                    <Text variant="titleMd" numberOfLines={1} style={{ flex: 1 }}>
                      {thread.title}
                    </Text>
                    {at ? (
                      <Text variant="captionSm" color="muted">
                        {timeAgo(at)}
                      </Text>
                    ) : null}
                  </Row>
                  <Row gap="sm">
                    <Text variant={hasUnread ? 'titleSm' : 'bodySm'} color={hasUnread ? 'ink' : 'muted'} numberOfLines={1} style={{ flex: 1 }}>
                      {preview(thread)}
                    </Text>
                    {hasUnread ? (
                      <View style={{ minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                        <Text variant="badge" color="onPrimary" style={{ fontVariant: ['tabular-nums'] }}>
                          {thread.unread > 9 ? '9+' : thread.unread}
                        </Text>
                      </View>
                    ) : null}
                  </Row>
                  <Text variant="captionSm" color="muted" numberOfLines={1}>
                    {thread.subtitle}
                  </Text>
                </View>
              </Row>
            </Tap>
            {i < sorted.length - 1 ? <View style={{ height: 1, backgroundColor: colors.hairlineSoft, marginLeft: layout.gutter + 60 }} /> : null}
          </View>
        );
      })}
    </Screen>
  );
}
