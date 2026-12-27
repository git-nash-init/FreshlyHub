import { Badge } from '@freshlyhub/ui-web';
import { AndroidLogo, AppleLogo, DownloadSimple } from '@phosphor-icons/react/dist/ssr';
import { APP_DOWNLOADS } from './appDownloads';
import { cx } from './ui';

const ROW = 'flex min-h-[56px] items-center gap-3 rounded-md border px-4 py-2.5';

/**
 * The customer app, where to get it. Android downloads the app file directly: it is a test build and is not
 * on Google Play, so the button says what it does. The iPhone app is not out, and says so.
 */
export function StoreBadges({ className, stacked }: { className?: string; stacked?: boolean }) {
  return (
    <ul className={cx('flex gap-3', stacked ? 'flex-col' : 'flex-col sm:flex-row', className)} aria-label="Mobile apps">
      <li className="sm:min-w-[250px]">
        <a href={APP_DOWNLOADS.customer.href} download className={cx(ROW, 'border-ink bg-ink text-canvas transition-opacity hover:opacity-90')}>
          <AndroidLogo weight="fill" className="size-6 shrink-0" aria-hidden="true" />
          <span className="flex-1">
            <span className="block text-title-sm">Download for Android</span>
            <span className="block text-caption-sm opacity-75">Test build, {APP_DOWNLOADS.customer.size}</span>
          </span>
          <DownloadSimple weight="bold" className="size-5 shrink-0" aria-hidden="true" />
        </a>
      </li>
      <li className={cx(ROW, 'border-hairline bg-canvas sm:min-w-[250px]')}>
        <AppleLogo weight="fill" className="size-6 shrink-0 text-muted" aria-hidden="true" />
        <span className="flex-1 text-title-sm text-body">iPhone app</span>
        <Badge>Coming soon</Badge>
      </li>
    </ul>
  );
}

/** The delivery partner app, for people who ride for FreshlyHub. Kept apart from the customer app so nobody installs the wrong one. */
export function PartnerAppDownload({ className, onDark }: { className?: string; onDark?: boolean }) {
  return (
    <a
      href={APP_DOWNLOADS.partner.href}
      download
      className={cx(ROW, 'max-w-[340px] transition-colors', onDark ? 'border-canvas/40 text-canvas hover:border-canvas' : 'border-border-strong bg-canvas text-ink hover:border-ink', className)}
    >
      <AndroidLogo weight="fill" className="size-6 shrink-0" aria-hidden="true" />
      <span className="flex-1">
        <span className="block text-title-sm">Download the partner app</span>
        <span className="block text-caption-sm opacity-75">For delivery partners. Android, {APP_DOWNLOADS.partner.size}</span>
      </span>
      <DownloadSimple weight="bold" className="size-5 shrink-0" aria-hidden="true" />
    </a>
  );
}
