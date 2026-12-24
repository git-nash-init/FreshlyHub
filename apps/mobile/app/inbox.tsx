import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { sanitizeText, validateUploadFiles } from '@freshlyhub/shared';
import {
  EmptyStateView,
  FhIcon,
  InlineFieldError,
  UiStateOverlayBanner,
} from '@/components';
import { useFreshly, useSafeHaptics, nativeFonts } from '@/hooks';

const QUICK_REPLIES = [
  'Please leave at gate',
  'Call when you arrive',
  'Keep fish chilled',
  'Thank you!',
];

export default function InboxScreen() {
  const router = useRouter();
  const { state, store, colors, radii, unreadChats } = useFreshly();
  const { triggerLight, triggerSuccess } = useSafeHaptics();

  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    state.chatThreads[0]?.id ?? null
  );
  const [draft, setDraft] = useState('');
  const [attachError, setAttachError] = useState<string | null>(null);
  const [attachedName, setAttachedName] = useState<string | null>(null);
  const [showListOnly, setShowListOnly] = useState(true);

  const activeThread = useMemo(
    () => state.chatThreads.find((t) => t.id === activeThreadId) ?? null,
    [state.chatThreads, activeThreadId]
  );

  const handleOpenThread = (threadId: string) => {
    triggerLight();
    setActiveThreadId(threadId);
    store.markThreadRead(threadId);
    setShowListOnly(false);
    setAttachError(null);
  };

  const handleSend = (rawText?: string) => {
    if (!activeThread) return;
    const baseText = rawText ?? draft;
    const clean = sanitizeText(baseText, 500);
    const composed = attachedName
      ? `${clean ? `${clean} ` : ''}[Attachment: ${sanitizeText(attachedName, 60)}]`
      : clean;
    if (!composed) return;
    triggerSuccess();
    store.sendChatMessage(activeThread.id, composed);
    if (!rawText) setDraft('');
    setAttachedName(null);
    setAttachError(null);
  };

  const handlePickAttachment = async () => {
    triggerLight();
    setAttachError(null);

    if (Platform.OS !== 'web') {
      try {
        const ImagePicker = require('expo-image-picker') as typeof import('expo-image-picker');
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          setAttachError(
            'Photo access denied. You can still type your delivery instruction directly below.'
          );
          return;
        }
        const picked = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.7,
        });
        if (picked.canceled || !picked.assets[0]) return;
        const asset = picked.assets[0];
        const fileName = asset.fileName ?? 'delivery-photo.jpg';
        const mime = asset.mimeType ?? 'image/jpeg';
        const size = asset.fileSize ?? 420000;
        const check = validateUploadFiles([{ name: fileName, size, type: mime }]);
        if (!check.valid) {
          setAttachError(check.error ?? 'Unsupported photo file.');
          return;
        }
        setAttachedName(fileName);
        return;
      } catch {
        // Fallback stub below for preview environments
      }
    }

    const sample = { name: 'doorstep-gate.jpg', size: 284000, type: 'image/jpeg' };
    const check = validateUploadFiles([sample]);
    if (check.valid) {
      setAttachedName(sample.name);
    } else {
      setAttachError(check.error ?? 'Invalid sample attachment.');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Pressable
            onPress={() => {
              if (!showListOnly && activeThread) {
                setShowListOnly(true);
              } else {
                router.back();
              }
            }}
            hitSlop={10}
            style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.sm }]}
          >
            <FhIcon name="chevron-left" size={20} color={colors.ink} />
          </Pressable>

          <View style={styles.flexOne}>
            <Text numberOfLines={1} style={[styles.headerTitle, { color: colors.ink }]}>
              {showListOnly || !activeThread ? 'Inbox' : activeThread.peerName}
            </Text>
            <Text numberOfLines={1} style={[styles.headerSub, { color: colors.inkMuted }]}>
              {showListOnly || !activeThread
                ? `${unreadChats} unread message${unreadChats === 1 ? '' : 's'}`
                : activeThread.peerSubtitle}
            </Text>
          </View>

          {!showListOnly && activeThread?.online && (
            <View style={[styles.onlineBadge, { backgroundColor: colors.successBg, borderRadius: radii.pill }]}>
              <View style={[styles.onlineDot, { backgroundColor: colors.success }]} />
              <Text style={[styles.onlineText, { color: colors.success }]}>Online</Text>
            </View>
          )}
        </View>

        <UiStateOverlayBanner />

        {state.chatThreads.length === 0 ? (
          <View style={styles.pad}>
            <EmptyStateView
              icon="chat"
              title="No active chats yet"
              message="When an order is placed, you can chat directly with your rider or hub counter right here."
              actionLabel="Browse Orders"
              onAction={() => router.push('/(tabs)/orders')}
            />
          </View>
        ) : showListOnly ? (
          <ScrollView contentContainerStyle={styles.listScroll}>
            {state.chatThreads.map((thread) => {
              const lastMsg = thread.messages[thread.messages.length - 1];
              return (
                <Pressable
                  key={thread.id}
                  onPress={() => handleOpenThread(thread.id)}
                  style={({ pressed }) => [
                    styles.threadCard,
                    {
                      backgroundColor: pressed ? colors.surfaceSunken : colors.surface,
                      borderColor: thread.unreadCount > 0 ? colors.forestBorder : colors.border,
                      borderRadius: radii.lg,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.threadAvatar,
                      {
                        backgroundColor:
                          thread.peerType === 'rider' ? colors.forestSoft : colors.vermilionSoft,
                        borderRadius: radii.md,
                      },
                    ]}
                  >
                    <FhIcon
                      name={thread.peerType === 'rider' ? 'truck-rider' : 'store-hub'}
                      size={20}
                      color={thread.peerType === 'rider' ? colors.forest : colors.vermilion}
                    />
                  </View>
                  <View style={styles.flexOne}>
                    <View style={styles.threadTop}>
                      <Text numberOfLines={1} style={[styles.peerName, { color: colors.ink }]}>
                        {thread.peerName}
                      </Text>
                      <Text style={[styles.timeText, { color: colors.inkSubtle }]}>
                        {lastMsg?.sentAt ?? ''}
                      </Text>
                    </View>
                    <Text numberOfLines={1} style={[styles.peerSub, { color: colors.inkMuted }]}>
                      {thread.peerSubtitle}
                    </Text>
                    <Text numberOfLines={1} style={[styles.previewMsg, { color: colors.inkSecondary }]}>
                      {lastMsg ? sanitizeText(lastMsg.text, 120) : 'No messages yet'}
                    </Text>
                  </View>
                  {thread.unreadCount > 0 && (
                    <View style={[styles.unreadBadge, { backgroundColor: colors.vermilion, borderRadius: radii.pill }]}>
                      <Text style={[styles.unreadText, { color: colors.inkOnAccent }]}>
                        {thread.unreadCount}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        ) : (
          activeThread && (
            <View style={styles.chatWrap}>
              {/* Thread Messages */}
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.messagesScroll}
              >
                {activeThread.messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <View
                      key={msg.id}
                      style={[
                        styles.bubbleWrap,
                        isUser ? styles.alignRight : styles.alignLeft,
                      ]}
                    >
                      <View
                        style={[
                          styles.bubble,
                          {
                            backgroundColor: isUser ? colors.forest : colors.surface,
                            borderColor: isUser ? colors.forest : colors.border,
                            borderRadius: radii.lg,
                            borderBottomRightRadius: isUser ? 4 : radii.lg,
                            borderBottomLeftRadius: isUser ? radii.lg : 4,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.bubbleText,
                            { color: isUser ? colors.inkOnDark : colors.ink },
                          ]}
                        >
                          {sanitizeText(msg.text, 500)}
                        </Text>
                        <Text
                          style={[
                            styles.bubbleTime,
                            { color: isUser ? 'rgba(247,246,240,0.72)' : colors.inkSubtle },
                          ]}
                        >
                          {msg.sentAt}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>

              {/* Quick Reply Chips */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickRow}
              >
                {QUICK_REPLIES.map((reply) => (
                  <Pressable
                    key={reply}
                    onPress={() => handleSend(reply)}
                    style={[
                      styles.quickChip,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.borderStrong,
                        borderRadius: radii.pill,
                      },
                    ]}
                  >
                    <Text style={[styles.quickText, { color: colors.forest }]}>{reply}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              {/* Attachment feedback */}
              {(attachedName || attachError) && (
                <View style={styles.attachStatus}>
                  {attachedName && (
                    <View
                      style={[
                        styles.attachChip,
                        { backgroundColor: colors.forestSoft, borderColor: colors.forestBorder, borderRadius: radii.sm },
                      ]}
                    >
                      <FhIcon name="camera" size={13} color={colors.forest} />
                      <Text numberOfLines={1} style={[styles.attachText, { color: colors.forest }]}>
                        {attachedName}
                      </Text>
                      <Pressable onPress={() => setAttachedName(null)} hitSlop={6}>
                        <FhIcon name="close" size={13} color={colors.forest} />
                      </Pressable>
                    </View>
                  )}
                  <InlineFieldError message={attachError} />
                </View>
              )}

              {/* Composer */}
              <View
                style={[
                  styles.composer,
                  { backgroundColor: colors.surface, borderTopColor: colors.border },
                ]}
              >
                <Pressable
                  onPress={handlePickAttachment}
                  accessibilityRole="button"
                  accessibilityLabel="Attach photo"
                  style={[
                    styles.attachBtn,
                    { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: radii.md },
                  ]}
                >
                  <FhIcon name="camera" size={19} color={colors.inkSecondary} />
                </Pressable>
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="Write a message..."
                  placeholderTextColor={colors.inkSubtle}
                  maxLength={500}
                  onSubmitEditing={() => handleSend()}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.surfaceRaised,
                      borderColor: colors.borderStrong,
                      color: colors.ink,
                      borderRadius: radii.md,
                    },
                  ]}
                />
                <Pressable
                  onPress={() => handleSend()}
                  accessibilityRole="button"
                  accessibilityLabel="Send message"
                  style={[
                    styles.sendBtn,
                    {
                      backgroundColor:
                        draft.trim() || attachedName ? colors.forest : colors.surfaceSunken,
                      borderRadius: radii.md,
                    },
                  ]}
                >
                  <FhIcon
                    name="arrow-right"
                    size={19}
                    color={draft.trim() || attachedName ? colors.inkOnDark : colors.inkSubtle}
                  />
                </Pressable>
              </View>
            </View>
          )
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flexOne: { flex: 1 },
  pad: { padding: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 18,
    fontWeight: '800',
  },
  headerSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  onlineText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
    fontWeight: '700',
  },
  listScroll: {
    padding: 16,
    gap: 10,
  },
  threadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  threadAvatar: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  threadTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  peerName: {
    fontFamily: nativeFonts.displayBold,
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
  },
  timeText: {
    fontFamily: nativeFonts.mono,
    fontSize: 10.5,
  },
  peerSub: {
    fontFamily: nativeFonts.body,
    fontSize: 11.5,
    marginTop: 1,
  },
  previewMsg: {
    fontFamily: nativeFonts.body,
    fontSize: 13,
    marginTop: 3,
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '800',
  },
  chatWrap: {
    flex: 1,
  },
  messagesScroll: {
    padding: 16,
    gap: 10,
    flexGrow: 1,
  },
  bubbleWrap: {
    flexDirection: 'row',
  },
  alignRight: {
    justifyContent: 'flex-end',
  },
  alignLeft: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '82%',
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 9,
    gap: 3,
  },
  bubbleText: {
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
    lineHeight: 19,
  },
  bubbleTime: {
    fontFamily: nativeFonts.mono,
    fontSize: 10,
    alignSelf: 'flex-end',
  },
  quickRow: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  quickChip: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  quickText: {
    fontFamily: nativeFonts.body,
    fontSize: 12,
    fontWeight: '700',
  },
  attachStatus: {
    paddingHorizontal: 16,
    paddingBottom: 6,
    gap: 4,
  },
  attachChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    maxWidth: '90%',
  },
  attachText: {
    fontFamily: nativeFonts.mono,
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  attachBtn: {
    width: 42,
    height: 42,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontFamily: nativeFonts.body,
    fontSize: 13.5,
  },
  sendBtn: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
