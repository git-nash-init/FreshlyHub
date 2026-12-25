import type { ReactNode } from 'react';
import { cx } from './ui';

export interface Step {
  title: string;
  body: ReactNode;
}

/**
 * A numbered sequence. Use it only where the order matters: the numerals are
 * the main visual, joined by a rule so the steps read as one journey.
 */
export function Steps({ steps, className, tone = 'default' }: { steps: Step[]; className?: string; tone?: 'default' | 'onSoft' }) {
  return (
    <ol className={cx('relative', className)}>
      {steps.map((step, i) => (
        <li key={step.title} className="relative flex gap-5 pb-8 last:pb-0 sm:gap-7">
          {i < steps.length - 1 ? <span aria-hidden="true" className="absolute bottom-0 left-[21px] top-11 w-px bg-hairline" /> : null}
          <span aria-hidden="true" className={cx('tabular relative flex size-11 shrink-0 items-center justify-center rounded-full border border-ink text-title-md text-ink', tone === 'onSoft' ? 'bg-surface-soft' : 'bg-canvas')}>
            {i + 1}
          </span>
          <div className="min-w-0 pt-2">
            <h3 className="text-display-sm text-ink">{step.title}</h3>
            <div className="mt-1.5 max-w-[58ch] text-body-md text-body">{step.body}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
