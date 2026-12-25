import { formatTime, type ChatMessage } from '@freshlyhub/core';
import { Icon, IconButton, Row, Tap, Text, layout, radius, spacing, type, useTheme } from '@freshlyhub/ui-native';
import { Image } from 'expo-image';
import { TextInput, View } from 'react-native';

/** One chat message. Mine sit on the right in ink; theirs on the left on a soft surface. */
export function MessageBubble({ message, senderName }: { message: ChatMessage; senderName: string }) {
  const { colors } = useTheme();
  const mine = message.from === 'me';
  const who = mine ? 'You' : senderName;
  return (
    <View
      accessible
      accessibilityLabel={`${who}, ${formatTime(message.at)}: ${message.text || 'Photo'}${message.image && message.text ? ', with a photo' : ''}`}
      style={{ alignSelf: mine ? 'flex-end' : 'flex-start', alignItems: mine ? 'flex-end' : 'flex-start', maxWidth: '84%', gap: spacing.xs }}
    >
      <View
        style={{
          backgroundColor: mine ? colors.ink : colors.surfaceStrong, borderRadius: radius.lg, overflow: 'hidden',
          borderBottomRightRadius: mine ? radius.xs : radius.lg, borderBottomLeftRadius: mine ? radius.lg : radius.xs,
        }}
      >
        {message.image ? <Image source={{ uri: message.image }} style={{ width: 220, height: 220 }} contentFit="cover" transition={160} /> : null}
        {message.text ? (
          <Text variant="bodyMd" color={mine ? 'canvas' : 'ink'} style={{ paddingHorizontal: spacing.md + 2, paddingVertical: spacing.sm + 2 }}>
            {message.text}
          </Text>
        ) : null}
      </View>
      <Text variant="captionSm" color="muted" style={{ fontVariant: ['tabular-nums'] }}>
        {formatTime(message.at)}
      </Text>
    </View>
  );
}

/** Centred day marker between messages from different days. */
export function DayMarker({ label }: { label: string }) {
  return (
    <Text variant="captionSm" color="muted" align="center" accessibilityRole="header" style={{ marginVertical: spacing.xs }}>
      {label}
    </Text>
  );
}

/** Shown while the other side is writing a reply. */
export function TypingBubble({ name }: { name: string }) {
  const { colors } = useTheme();
  return (
    <View accessibilityLiveRegion="polite" style={{ alignSelf: 'flex-start', backgroundColor: colors.surfaceStrong, borderRadius: radius.lg, borderBottomLeftRadius: radius.xs, paddingHorizontal: spacing.md + 2, paddingVertical: spacing.sm + 2 }}>
      <Text variant="bodySm" color="muted">
        {name} is typing
      </Text>
    </View>
  );
}

export interface ComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  placeholder?: string;
  /** Show the photo button. */
  onAttach?: () => void;
  /** Photo picked and waiting to be sent. */
  attachment?: string;
  onRemoveAttachment?: () => void;
  disabled?: boolean;
}

/** Message box with a send button, used at the bottom of chats and support tickets. */
export function Composer({ value, onChangeText, onSend, placeholder = 'Write a message', onAttach, attachment, onRemoveAttachment, disabled }: ComposerProps) {
  const { colors } = useTheme();
  const canSend = !disabled && (!!value.trim() || !!attachment);
  return (
    <View style={{ gap: spacing.sm }}>
      {attachment ? (
        <Row gap="md">
          <Image source={{ uri: attachment }} style={{ width: 64, height: 64, borderRadius: radius.sm }} contentFit="cover" accessibilityLabel="Photo ready to send" />
          <Text variant="bodySm" color="muted" style={{ flex: 1 }}>
            Photo attached. Add a note or send it as it is.
          </Text>
          <IconButton icon="X" label="Remove the attached photo" onPress={onRemoveAttachment} size={44} />
        </Row>
      ) : null}
      <Row gap="sm" align="flex-end">
        {onAttach ? <IconButton icon="Image" label="Attach a photo" onPress={onAttach} size={44} disabled={disabled} /> : null}
        <View style={{ flex: 1, minHeight: layout.minTouch, maxHeight: 120, borderRadius: radius.lg, backgroundColor: colors.surfaceSoft, borderWidth: 1, borderColor: colors.hairline, paddingHorizontal: spacing.base, paddingVertical: spacing.sm + 2, justifyContent: 'center' }}>
          <TextInput
            accessibilityLabel={placeholder}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={colors.muted}
            selectionColor={colors.primary}
            editable={!disabled}
            multiline
            style={[
              type('bodyMd'),
              { color: colors.ink, padding: 0, lineHeight: undefined, textAlignVertical: 'center' },
              // @ts-expect-error web-only: the field draws its own border
              { outlineStyle: 'none' },
            ]}
          />
        </View>
        <Tap
          label="Send message"
          onPress={onSend}
          disabled={!canSend}
          haptics="light"
          feedback="scale"
          hitSlop={4}
          style={{ width: layout.minTouch, height: layout.minTouch, borderRadius: layout.minTouch / 2, backgroundColor: canSend ? colors.primary : colors.primaryDisabled, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="PaperPlaneRight" size={20} color={colors.onPrimary} weight="fill" />
        </Tap>
      </Row>
    </View>
  );
}
