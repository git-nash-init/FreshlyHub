'use client';

import { DEFAULT_SETTINGS, formatDate, formatPrice, useAuthStore, useWalletStore } from '@freshlyhub/core';
import { Button, Card, EmptyState, useToast } from '@freshlyhub/ui-web';
import { Copy, ShareNetwork, UsersThree } from '@phosphor-icons/react';
import { AccountPage, SectionTitle } from './shared';

const REWARD = formatPrice(DEFAULT_SETTINGS.referralReward);

const STEPS = [
  { title: 'Share your code', body: 'Send it to a friend in Guwahati who has not ordered from FreshlyHub before.' },
  { title: 'They sign up with it', body: `They enter your code when creating their account and get ${REWARD} in their wallet straight away.` },
  { title: 'You get your reward', body: `${REWARD} is added to your wallet when they join, and it shows in your invite history below.` },
];

function Refer() {
  const toast = useToast();
  const code = useAuthStore((s) => s.user?.referralCode ?? '');
  // Rewards are wallet credits, so the invite history is read from the wallet rather than kept twice.
  const rewards = useWalletStore((s) => s.txns).filter((t) => t.type === 'credit' && t.title === 'Referral reward');
  const earned = rewards.reduce((sum, t) => sum + t.amount, 0);
  const message = `Join FreshlyHub with my code ${code} and get ${REWARD} of wallet money for your groceries.`;

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(done, { tone: 'success' });
    } catch {
      toast(`Copying is blocked in this browser. Select the code ${code} and copy it by hand.`, { tone: 'error' });
    }
  };

  const share = async () => {
    if (typeof navigator.share !== 'function') {
      await copy(message, 'Invite message copied. Paste it into any chat.');
      return;
    }
    try {
      await navigator.share({ title: 'FreshlyHub', text: message, url: `${window.location.origin}/shop` });
    } catch (e) {
      // Closing the share sheet is not an error worth reporting.
      if (!(e instanceof DOMException && e.name === 'AbortError')) await copy(message, 'Invite message copied. Paste it into any chat.');
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <Card as="section" className="p-5">
        <p className="text-display-md text-ink">
          Give {REWARD}, get {REWARD}
        </p>
        <p className="mt-1 max-w-xl text-body-sm text-muted">Your friend gets {REWARD} of wallet money when they join with your code, and so do you.</p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="rounded-md border border-dashed border-border-strong px-5 py-3">
            <p className="text-caption-sm text-muted">Your code</p>
            <p className="tabular select-all text-display-md tracking-[0.08em] text-ink">{code}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => copy(code, `Code ${code} copied.`)} icon={<Copy className="size-4" aria-hidden="true" />}>
              Copy code
            </Button>
            <Button onClick={share} icon={<ShareNetwork className="size-4" aria-hidden="true" />}>
              Share invite
            </Button>
          </div>
        </div>
      </Card>

      <section aria-labelledby="refer-steps">
        <SectionTitle id="refer-steps">How it works</SectionTitle>
        <ol className="mt-3 grid gap-3 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3 rounded-md border border-hairline p-4">
              <span className="tabular flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-title-sm text-canvas" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <p className="text-title-sm text-ink">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </p>
                <p className="mt-0.5 text-body-sm text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="refer-history">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <SectionTitle id="refer-history">Invite history</SectionTitle>
          {rewards.length > 0 ? (
            <p className="tabular text-body-sm text-muted">
              {rewards.length === 1 ? '1 friend joined' : `${rewards.length} friends joined`}, {formatPrice(earned)} earned
            </p>
          ) : null}
        </div>
        {rewards.length === 0 ? (
          <EmptyState
            icon={<UsersThree />}
            title="No one has joined with your code yet"
            body="When a friend signs up with it, their name and your reward will be listed here."
            action={
              <Button onClick={share} icon={<ShareNetwork className="size-4" aria-hidden="true" />}>
                Share invite
              </Button>
            }
          />
        ) : (
          <ul className="mt-1 divide-y divide-hairline-soft">
            {rewards.map((reward) => (
              <li key={reward.id} className="flex items-center justify-between gap-3 py-3.5">
                <div className="min-w-0">
                  <p className="text-title-sm text-ink">{reward.note || 'A friend joined with your code'}</p>
                  <p className="tabular mt-0.5 text-caption-sm text-muted">{formatDate(reward.at)}</p>
                </div>
                <p className="tabular shrink-0 text-title-sm text-ink">
                  <span className="sr-only">Reward: </span>+{formatPrice(reward.amount)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function ReferView() {
  return (
    <AccountPage title="Refer and earn" description={`Invite friends to FreshlyHub. You each get ${REWARD} of wallet money.`} rows={3} rowClassName="h-28">
      <Refer />
    </AccountPage>
  );
}
