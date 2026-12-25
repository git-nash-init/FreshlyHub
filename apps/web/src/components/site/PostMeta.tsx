import { formatDate } from './data';
import { cx } from './ui';

/** Date and reading time for a blog post, as two separate items divided by a rule. */
export function PostMeta({ date, readMin, className }: { date: string; readMin: number; className?: string }) {
  return (
    <p className={cx('flex items-center text-body-sm text-muted', className)}>
      <time dateTime={date}>{formatDate(date)}</time>
      <span className="ml-3 border-l border-border-strong pl-3">{readMin} min read</span>
    </p>
  );
}
