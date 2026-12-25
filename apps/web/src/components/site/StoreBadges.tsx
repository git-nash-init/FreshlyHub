import { Badge } from '@freshlyhub/ui-web';
import { AppleLogo, GooglePlayLogo } from '@phosphor-icons/react/dist/ssr';
import { cx } from './ui';

const STORES = [
  { id: 'play', label: 'Get it on Google Play', icon: GooglePlayLogo },
  { id: 'ios', label: 'Download on the App Store', icon: AppleLogo },
] as const;

/**
 * Store badges for apps that are not published yet. They are drawn as plain,
 * inactive buttons and say so, instead of linking nowhere.
 */
export function StoreBadges({ className, stacked }: { className?: string; stacked?: boolean }) {
  return (
    <ul className={cx('flex gap-3', stacked ? 'flex-col' : 'flex-col sm:flex-row', className)} aria-label="Mobile apps">
      {STORES.map(({ id, label, icon: Icon }) => (
        <li key={id} className="flex min-h-[56px] items-center gap-3 rounded-md border border-hairline bg-canvas px-4 py-2.5">
          <Icon weight="fill" className="size-6 shrink-0 text-muted" aria-hidden="true" />
          <span className="flex-1 text-title-sm text-body">{label}</span>
          <Badge>Coming soon</Badge>
        </li>
      ))}
    </ul>
  );
}
