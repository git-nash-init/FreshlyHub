import { MIN_PAYOUT, formatPrice, type Payout } from '@freshlyhub/core';
import { Badge, Icon, Row, Text, spacing, type BadgeProps, type IconName } from '@freshlyhub/ui-native';
import { View } from 'react-native';
import { Panel } from '@/components/ui';
import { CASH_LIMIT } from '@/lib/constants';
import { maskAccount } from '@/lib/validate';

const STATUS: Record<Payout['status'], { label: string; tone: NonNullable<BadgeProps['tone']>; icon: IconName }> = {
  processing: { label: 'Processing', tone: 'info', icon: 'Hourglass' },
  paid: { label: 'Paid', tone: 'success', icon: 'CheckCircle' },
  failed: { label: 'Failed', tone: 'error', icon: 'WarningCircle' },
};

export const payoutStatusLabel = (status: Payout['status']) => STATUS[status].label;

export function PayoutStatusBadge({ status }: { status: Payout['status'] }) {
  const s = STATUS[status];
  return <Badge label={s.label} tone={s.tone} icon={s.icon} />;
}

/** Where the money goes, shown before any withdrawal. */
export function BankSummary({ bank }: { bank: { holderName: string; accountNumber: string; ifsc: string } }) {
  return (
    <Panel>
      <Row gap="md" align="flex-start">
        <Icon name="Bank" size={26} />
        <View style={{ flex: 1 }}>
          <Text variant="caption" color="body">
            Paid to
          </Text>
          <Text variant="titleMd">{bank.holderName}</Text>
          <Text variant="bodySm" color="body" style={{ marginTop: spacing.xxs, fontVariant: ['tabular-nums'] }}>
            {maskAccount(bank.accountNumber)}, IFSC {bank.ifsc}
          </Text>
        </View>
      </Row>
    </Panel>
  );
}

/**
 * The same checks, in the same order and with the same wording, that the rider store's requestPayout applies.
 * Used to validate before the confirmation step; requestPayout still has the final say when the request is sent.
 */
export function payoutProblem(amount: number, state: { hasBank: boolean; payoutBalance: number; cashInHand: number }): string | undefined {
  if (!state.hasBank) return 'Add your bank details before requesting a payout.';
  if (!Number.isFinite(amount) || amount <= 0) return 'Enter an amount.';
  if (amount < MIN_PAYOUT) return `The minimum payout is \u20b9${MIN_PAYOUT}.`;
  if (amount > state.payoutBalance) return `You can withdraw up to \u20b9${state.payoutBalance}.`;
  if (state.cashInHand > CASH_LIMIT) return 'Deposit the cash you are holding before requesting a payout.';
  return undefined;
}

/** Mirrors the rider store's depositCash checks. */
export function depositProblem(amount: number, cashInHand: number): string | undefined {
  if (!Number.isFinite(amount) || amount <= 0) return 'Enter the amount you are depositing.';
  if (amount > cashInHand) return `You are holding \u20b9${cashInHand}.`;
  return undefined;
}

export const amountFromInput = (text: string) => (text.trim() ? Number(text) : NaN);
export const describeAmount = (amount: number) => (Number.isFinite(amount) && amount > 0 ? formatPrice(amount) : '');
