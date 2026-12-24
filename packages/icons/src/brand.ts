/**
 * FreshlyHub 2.0 Brand Logo & Geometric Emblem
 * Concept: Minimalist folded leaf arc forming a delivery hub pin with an internal
 * speed ribbon midrib and a harvest vermilion hub locator dot.
 * Replaces legacy scooter clipart and generic template assets.
 */

export type LogoTheme = 'light' | 'dark';
export type LogoVariant = 'mark' | 'horizontal' | 'stacked' | 'favicon';

export const BRAND_COLORS = {
  light: {
    bg: '#0B4631',
    leaf: '#0B4631',
    leafAccent: '#2D8A56',
    ribbon: '#F7F6F0',
    dot: '#E8531E',
    wordmarkPrimary: '#141A16',
    wordmarkAccent: '#0B4631',
    tagline: '#58635B',
    surface: '#F7F6F0',
  },
  dark: {
    bg: '#163323',
    leaf: '#3EA368',
    leafAccent: '#62C289',
    ribbon: '#0F1612',
    dot: '#F06A38',
    wordmarkPrimary: '#F2F0E8',
    wordmarkAccent: '#4EB378',
    tagline: '#99A59C',
    surface: '#0F1612',
  },
} as const;

/**
 * Pure geometric paths on a 48x48 coordinate grid so React Web and React Native SVG
 * can render the exact same brand mark natively.
 */
export const LOGO_MARK_PATHS = {
  viewBox: '0 0 48 48',
  /** Outer folded leaf + hub pin body */
  pinBody:
    'M24 43.2C24 43.2 8.5 31.4 8.5 19.6C8.5 11.4 15.1 5.6 24.4 5.6C29.6 5.6 34.4 5.2 38.6 4.6C39.2 4.5 39.7 5.0 39.6 5.6C39.0 9.9 39.5 14.4 39.5 19.6C39.5 31.4 24 43.2 24 43.2Z',
  /** Folded bright right-upper leaf plane (clipped to pinBody for razor edges) */
  leafFold:
    'M42 4H22C29.8 11.2 33.4 22.8 29.8 39.2L42 36Z',
  /** Sweeping speed ribbon / leaf midrib cutout */
  speedRibbon:
    'M16.2 32.0C19.6 25.4 25.0 19.4 32.8 14.2C27.2 20.8 23.2 27.0 21.0 34.0L16.2 32.0Z',
  /** Delivery hub node indicator dot */
  hubDot: {
    cx: 19.8,
    cy: 18.2,
    r: 3.1,
  },
} as const;

export function getLogoMarkSvg(theme: LogoTheme = 'light', size = 48): string {
  const c = BRAND_COLORS[theme];
  const clipId = `fh-pin-clip-${theme}-${size}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${LOGO_MARK_PATHS.viewBox}" fill="none" role="img" aria-label="FreshlyHub Mark">
  <defs>
    <clipPath id="${clipId}">
      <path d="${LOGO_MARK_PATHS.pinBody}"/>
    </clipPath>
  </defs>
  <g clip-path="url(#${clipId})">
    <path d="${LOGO_MARK_PATHS.pinBody}" fill="${c.leaf}"/>
    <path d="${LOGO_MARK_PATHS.leafFold}" fill="${c.leafAccent}"/>
    <path d="${LOGO_MARK_PATHS.speedRibbon}" fill="${c.ribbon}"/>
    <circle cx="${LOGO_MARK_PATHS.hubDot.cx}" cy="${LOGO_MARK_PATHS.hubDot.cy}" r="${LOGO_MARK_PATHS.hubDot.r}" fill="${c.dot}"/>
  </g>
</svg>`;
}

export function getFaviconSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none" role="img" aria-label="FreshlyHub">
  <defs>
    <clipPath id="fh-fav-clip">
      <path d="${LOGO_MARK_PATHS.pinBody}"/>
    </clipPath>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="15" fill="#0B4631"/>
  <g transform="translate(8, 8)" clip-path="url(#fh-fav-clip)">
    <path d="${LOGO_MARK_PATHS.pinBody}" fill="#F7F6F0"/>
    <path d="${LOGO_MARK_PATHS.leafFold}" fill="#DCE7DF"/>
    <path d="${LOGO_MARK_PATHS.speedRibbon}" fill="#0B4631"/>
    <circle cx="${LOGO_MARK_PATHS.hubDot.cx}" cy="${LOGO_MARK_PATHS.hubDot.cy}" r="${LOGO_MARK_PATHS.hubDot.r}" fill="#E8531E"/>
  </g>
</svg>`;
}

export function getLogoHorizontalSvg(
  theme: LogoTheme = 'light',
  withTagline = false
): string {
  const c = BRAND_COLORS[theme];
  const height = withTagline ? 56 : 48;
  const clipId = `fh-h-clip-${theme}-${withTagline ? 'tag' : 'std'}`;
  const taglineNode = withTagline
    ? `\n  <text x="56" y="45" fill="${c.tagline}" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="10.2" font-weight="600" letter-spacing="0.12em">FRESH AT YOUR DOOR</text>`
    : '';
  const wordmarkY = withTagline ? 30 : 32;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="212" height="${height}" viewBox="0 0 212 ${height}" fill="none" role="img" aria-label="FreshlyHub">
  <defs>
    <clipPath id="${clipId}">
      <path d="${LOGO_MARK_PATHS.pinBody}"/>
    </clipPath>
  </defs>
  <g transform="translate(2, ${withTagline ? 4 : 0})" clip-path="url(#${clipId})">
    <path d="${LOGO_MARK_PATHS.pinBody}" fill="${c.leaf}"/>
    <path d="${LOGO_MARK_PATHS.leafFold}" fill="${c.leafAccent}"/>
    <path d="${LOGO_MARK_PATHS.speedRibbon}" fill="${c.ribbon}"/>
    <circle cx="${LOGO_MARK_PATHS.hubDot.cx}" cy="${LOGO_MARK_PATHS.hubDot.cy}" r="${LOGO_MARK_PATHS.hubDot.r}" fill="${c.dot}"/>
  </g>
  <text x="56" y="${wordmarkY}" fill="${c.wordmarkPrimary}" font-family="'Outfit', 'Cabinet Grotesk', system-ui, sans-serif" font-size="25" font-weight="700" letter-spacing="-0.03em">Freshly<tspan fill="${c.wordmarkAccent}">Hub</tspan></text>${taglineNode}
</svg>`;
}

export function getLogoStackedSvg(theme: LogoTheme = 'light'): string {
  const c = BRAND_COLORS[theme];
  const clipId = `fh-s-clip-${theme}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="176" height="124" viewBox="0 0 176 124" fill="none" role="img" aria-label="FreshlyHub">
  <defs>
    <clipPath id="${clipId}">
      <path d="${LOGO_MARK_PATHS.pinBody}"/>
    </clipPath>
  </defs>
  <g transform="translate(56, 6) scale(1.333)" clip-path="url(#${clipId})">
    <path d="${LOGO_MARK_PATHS.pinBody}" fill="${c.leaf}"/>
    <path d="${LOGO_MARK_PATHS.leafFold}" fill="${c.leafAccent}"/>
    <path d="${LOGO_MARK_PATHS.speedRibbon}" fill="${c.ribbon}"/>
    <circle cx="${LOGO_MARK_PATHS.hubDot.cx}" cy="${LOGO_MARK_PATHS.hubDot.cy}" r="${LOGO_MARK_PATHS.hubDot.r}" fill="${c.dot}"/>
  </g>
  <text x="88" y="96" text-anchor="middle" fill="${c.wordmarkPrimary}" font-family="'Outfit', 'Cabinet Grotesk', system-ui, sans-serif" font-size="24" font-weight="700" letter-spacing="-0.03em">Freshly<tspan fill="${c.wordmarkAccent}">Hub</tspan></text>
  <text x="88" y="114" text-anchor="middle" fill="${c.tagline}" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="9.5" font-weight="600" letter-spacing="0.14em">NEIGHBORHOOD FRESH</text>
</svg>`;
}

export const LOGO_MARK_SVG = {
  light: getLogoMarkSvg('light'),
  dark: getLogoMarkSvg('dark'),
} as const;

export const LOGO_HORIZONTAL_SVG = {
  light: getLogoHorizontalSvg('light'),
  lightTagline: getLogoHorizontalSvg('light', true),
  dark: getLogoHorizontalSvg('dark'),
  darkTagline: getLogoHorizontalSvg('dark', true),
} as const;

export const LOGO_STACKED_SVG = {
  light: getLogoStackedSvg('light'),
  dark: getLogoStackedSvg('dark'),
} as const;

export const FAVICON_SVG = getFaviconSvg();

export function getLogoSvg(variant: LogoVariant, theme: LogoTheme = 'light'): string {
  switch (variant) {
    case 'mark':
      return getLogoMarkSvg(theme);
    case 'horizontal':
      return getLogoHorizontalSvg(theme);
    case 'stacked':
      return getLogoStackedSvg(theme);
    case 'favicon':
      return getFaviconSvg();
  }
}
