import qrcode from 'qrcode-generator';
import { cx } from './ui';

/** A QR code that scans, drawn on the server. It stays dark on white in both themes so cameras can read it. */
export function QrCode({ value, label, caption, className }: { value: string; label: string; caption?: string; className?: string }) {
  const qr = qrcode(0, 'M');
  qr.addData(value);
  qr.make();
  const count = qr.getModuleCount();
  const quiet = 3;
  let path = '';
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      if (qr.isDark(y, x)) path += `M${x + quiet} ${y + quiet}h1v1h-1z`;
    }
  }
  const size = count + quiet * 2;
  return (
    <figure className={cx('w-full max-w-[220px]', className)}>
      <svg viewBox={`0 0 ${size} ${size}`} className="block w-full rounded-md border border-hairline" role="img" aria-label={label} shapeRendering="crispEdges">
        <rect width={size} height={size} fill="#ffffff" />
        <path d={path} fill="#111111" />
      </svg>
      {caption ? <figcaption className="mt-2 text-caption-sm text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
