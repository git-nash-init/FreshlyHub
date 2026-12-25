import { Badge, Button, Icon, IconButton, Row, Text, layout, spacing, useTheme, type IconName } from '@freshlyhub/ui-native';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface SystemStateProps {
  icon: IconName;
  title: string;
  body: string;
  /** A fact worth setting apart, e.g. when maintenance ends. */
  detail?: ReactNode;
  actionLabel: string;
  actionIcon?: IconName;
  onAction: () => void;
  loading?: boolean;
  /** Small print under the action. */
  note?: string;
  /** Set when the screen was opened from Settings to look at it. Adds a way out. */
  onClosePreview?: () => void;
}

/** Full-screen state that replaces the app: offline, maintenance, forced update, expired session. One title, one sentence, one action. */
export function SystemState({ icon, title, body, detail, actionLabel, actionIcon, onAction, loading, note, onClosePreview }: SystemStateProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas, paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, spacing.base) }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Row justify="space-between" style={{ minHeight: 56, paddingLeft: layout.gutter, paddingRight: spacing.sm }}>
        {onClosePreview ? <Badge label="Preview" tone="neutral" icon="Eye" /> : <View />}
        {onClosePreview ? <IconButton icon="X" label="Close preview" onPress={onClosePreview} size={44} /> : null}
      </Row>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl, gap: spacing.md }}>
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
          <Icon name={icon} size={40} color={colors.ink} />
        </View>
        <Text variant="displayLg" align="center" accessibilityRole="header">
          {title}
        </Text>
        <Text variant="bodyMd" color="muted" align="center" style={{ maxWidth: 320 }}>
          {body}
        </Text>
        {detail}
      </View>
      <View style={{ paddingHorizontal: layout.gutter, gap: spacing.md }}>
        <Button title={actionLabel} icon={actionIcon} onPress={onAction} loading={loading} />
        {note ? (
          <Text variant="captionSm" color="muted" align="center">
            {note}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
