import { SOURCES } from './data';
import { cx } from './ui';

/** What comes from where, as a two-column ledger. */
export function SourceList({ className }: { className?: string }) {
  return (
    <dl className={cx('grid gap-x-12 border-t border-hairline sm:grid-cols-2', className)}>
      {SOURCES.map(([what, where]) => (
        <div key={what} className="flex flex-col gap-0.5 border-b border-hairline py-4 sm:flex-row sm:gap-6">
          <dt className="text-title-md text-ink sm:w-44 sm:shrink-0">{what}</dt>
          <dd className="text-body-md text-body">{where}</dd>
        </div>
      ))}
    </dl>
  );
}
