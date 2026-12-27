/**
 * Where the Android apps are downloaded from. The apps are test builds served as APK files from the download site,
 * not from Google Play. The `/latest/` paths always point at the newest build, so these links never need a version.
 * Set NEXT_PUBLIC_APP_DOWNLOAD_BASE to serve them from somewhere else.
 */
const BASE = (process.env.NEXT_PUBLIC_APP_DOWNLOAD_BASE ?? 'https://freshlyhub-demo-apps.vercel.app').replace(/\/+$/, '');

export const APP_DOWNLOADS = {
  /** The page that lists every app with its logo. The QR code opens this on a phone. */
  page: `${BASE}/`,
  customer: { href: `${BASE}/latest/customer.apk`, name: 'FreshlyHub', size: 'about 72 MB' },
  partner: { href: `${BASE}/latest/partner.apk`, name: 'FreshlyHub Partner', size: 'about 74 MB' },
} as const;
