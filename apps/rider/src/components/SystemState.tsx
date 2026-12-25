import { Button, Icon, Logo, Screen, Text, spacing, useTheme, type IconName } from '@freshlyhub/ui-native';
import { type ReactNode } from 'react';
import { View } from 'react-native';
import { BigButton } from './ui';

export interface SystemStateProps {
  icon: IconName;
  title: string;
  body: string;
  /** Extra facts under the body, e.g. when the service returns. */
  children?: ReactNode;
  actionLabel: string;
  onAction: () => void;
  loading?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

/** Full-screen state for when the app cannot be used normally: offline, maintenance, update needed, signed out. */
export function SystemState({ icon, title, body, children, actionLabel, onAction, loading, secondaryLabel, onSecondary }: SystemStateProps) {
  const { colors } = useTheme();
  return (
    <Screen
      bare
      padded
      footer={
        <View style={{ gap: spacing.xs }}>
          <BigButton title={actionLabel} onPress={onAction} loading={loading} />
          {secondaryLabel ? <Button title={secondaryLabel} variant="ghost" onPress={onSecondary} /> : null}
        </View>
      }
    >
      <View style={{ paddingTop: spacing.lg }}>
        <Logo size={24} suffix="Partner" />
      </View>
      <View style={{ flex: 1, justifyContent: 'center', gap: spacing.md, paddingVertical: spacing.xl }}>
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm }}>
          <Icon name={icon} size={40} color={colors.canvas} />
        </View>
        <Text variant="displayXl" accessibilityRole="header">
          {title}
        </Text>
        <Text variant="bodyMd" color="body" accessibilityLiveRegion="polite">
          {body}
        </Text>
        {children}
      </View>
    </Screen>
  );
}
