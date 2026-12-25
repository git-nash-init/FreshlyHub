import { useChatStore, type ChatThread } from '@freshlyhub/core';
import { EmptyState, IconButton, Screen, Text, layout, spacing, useToast } from '@freshlyhub/ui-native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Fragment, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { Composer, DayMarker, MessageBubble, TypingBubble } from '@/components/account/Conversation';
import { dayLabel } from '@/components/account/common';

const STARTERS: Record<ChatThread['with'], string> = {
  support: 'Tell us what you need help with. Add your order number if it is about an order.',
  store: 'Ask the store about stock, cuts or packing before you order.',
  rider: 'Message your delivery partner about directions or the handover.',
  customer: 'Send a message to start the conversation.',
};

export default function ChatScreen() {
  const router = useRouter();
  const toast = useToast();
  const { id } = useLocalSearchParams<{ id: string }>();
  const thread = useChatStore((s) => s.threads.find((t) => t.id === id));
  const send = useChatStore((s) => s.send);
  const markRead = useChatStore((s) => s.markRead);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<string>();
  const [waiting, setWaiting] = useState(false);
  const [picking, setPicking] = useState(false);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);

  const count = thread?.messages.length ?? 0;
  const unread = thread?.unread ?? 0;
  const lastFrom = thread?.messages[count - 1]?.from;

  // Opening the chat, or receiving a message while it is open, counts as reading it.
  useEffect(() => {
    if (id && unread > 0) markRead(id);
  }, [id, unread, count, markRead]);

  // The typing note goes away when the reply lands, or after a few seconds if none comes.
  useEffect(() => {
    if (!waiting) return;
    if (lastFrom === 'them') return setWaiting(false);
    const timer = setTimeout(() => setWaiting(false), 4000);
    return () => clearTimeout(timer);
  }, [waiting, lastFrom, count]);

  if (!thread) {
    return (
      <Screen title="Messages">
        <EmptyState
          icon="ChatText"
          title="This conversation is not available"
          body="It may have been closed, or the link is old. Your other conversations are in Messages."
          actionLabel="Open messages"
          onAction={() => router.replace('/inbox')}
        />
      </Screen>
    );
  }

  const toEnd = (animated: boolean) => scroller.current?.scrollToEnd({ animated });

  const submit = () => {
    if (!text.trim() && !photo) return;
    send(thread.id, text, photo);
    setText('');
    setPhoto(undefined);
    setWaiting(true);
  };

  const attach = async () => {
    if (picking) return;
    setPicking(true);
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          toast('Photo access is off for FreshlyHub. Turn it on in your phone settings to attach a photo.', { tone: 'error' });
          return;
        }
      }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
      const uri = result.canceled ? undefined : result.assets[0]?.uri;
      if (uri) setPhoto(uri);
    } catch {
      toast('We could not open your photos. Try again, or describe the problem in a message.', { tone: 'error' });
    } finally {
      setPicking(false);
    }
  };

  return (
    <Screen
      title={thread.title}
      subtitle={thread.subtitle}
      border
      scroll={false}
      right={thread.orderId ? <IconButton icon="Receipt" label="Open the order this chat is about" size={44} onPress={() => router.push(`/order/${thread.orderId}`)} /> : undefined}
      footer={
        <Composer
          value={text}
          onChangeText={setText}
          onSend={submit}
          onAttach={attach}
          attachment={photo}
          onRemoveAttachment={() => setPhoto(undefined)}
          placeholder={`Message ${thread.with === 'support' ? 'support' : thread.title}`}
        />
      }
    >
      <ScrollView
        ref={scroller}
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => toEnd(true)}
        onLayout={() => toEnd(false)}
        contentContainerStyle={{ paddingHorizontal: layout.gutter, paddingVertical: spacing.base, gap: spacing.md, flexGrow: 1, justifyContent: 'flex-end' }}
      >
        {count === 0 ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg }}>
            <Text variant="bodySm" color="muted" align="center">
              {STARTERS[thread.with]}
            </Text>
          </View>
        ) : null}
        {thread.messages.map((message, i) => {
          const label = dayLabel(message.at);
          const previous = thread.messages[i - 1];
          return (
            <Fragment key={message.id}>
              {!previous || dayLabel(previous.at) !== label ? <DayMarker label={label} /> : null}
              <MessageBubble message={message} senderName={thread.title} />
            </Fragment>
          );
        })}
        {waiting && lastFrom === 'me' ? <TypingBubble name={thread.title} /> : null}
      </ScrollView>
    </Screen>
  );
}
