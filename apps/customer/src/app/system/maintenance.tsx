import { formatTime } from '@freshlyhub/core';
import { Icon, Row, Text, goBack, radius, spacing, useTheme, useToast } from '@freshlyhub/ui-native';
import { useEffect, useRef, useState } from 'react';
import { SystemState } from '@/components/account/SystemState';

/** The end of the window: the next half hour that is at least 30 minutes away. */
function windowEnd(): string {
  const end = new Date(Date.now() + 30 * 60000);
  end.setMinutes(end.getMinutes() <= 30 ? 30 : 60, 0, 0);
  return end.toISOString();
}

export default function MaintenanceScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const [endsAt] = useState(windowEnd);
  const [checking, setChecking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  const backBy = formatTime(endsAt);

  const check = () => {
    if (checking) return;
    setChecking(true);
    // Stands in for asking the server whether the app is open again.
    timer.current = setTimeout(() => {
      setChecking(false);
      toast(`Still under maintenance. We expect to be back by ${backBy}.`);
    }, 900);
  };

  return (
    <SystemState
      icon="Wrench"
      title="FreshlyHub is closed for maintenance"
      body="We are upgrading our systems, and orders already placed are still being delivered."
      detail={
        <Row gap="sm" accessibilityLabel={`Back by ${backBy}`} style={{ backgroundColor: colors.surfaceSoft, borderRadius: radius.full, paddingHorizontal: spacing.base, paddingVertical: spacing.sm, marginTop: spacing.sm }}>
          <Icon name="Clock" size={18} color={colors.ink} />
          <Text variant="titleSm" style={{ fontVariant: ['tabular-nums'] }}>
            Back by {backBy}
          </Text>
        </Row>
      }
      actionLabel="Check again"
      actionIcon="ArrowClockwise"
      onAction={check}
      loading={checking}
      note="Preview from Settings. FreshlyHub is running normally."
      onClosePreview={() => goBack('/(tabs)')}
    />
  );
}
