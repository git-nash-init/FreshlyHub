import React, { useId } from 'react';
import { BRAND_COLORS, LOGO_MARK_PATHS, type LogoTheme } from '@freshlyhub/icons';

interface BrandLogoProps {
  theme?: LogoTheme;
  size?: number;
  withWordmark?: boolean;
  withTagline?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  theme = 'light',
  size = 34,
  withWordmark = true,
  withTagline = false,
  className = '',
}) => {
  const c = BRAND_COLORS[theme];
  const rawId = useId();
  const clipId = `fh-logo-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <span className={`fh-brand-logo ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox={LOGO_MARK_PATHS.viewBox}
        fill="none"
        role="img"
        aria-label="FreshlyHub emblem"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={LOGO_MARK_PATHS.pinBody} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <path d={LOGO_MARK_PATHS.pinBody} fill={c.leaf} />
          <path d={LOGO_MARK_PATHS.leafFold} fill={c.leafAccent} />
          <path d={LOGO_MARK_PATHS.speedRibbon} fill={c.ribbon} />
          <circle
            cx={LOGO_MARK_PATHS.hubDot.cx}
            cy={LOGO_MARK_PATHS.hubDot.cy}
            r={LOGO_MARK_PATHS.hubDot.r}
            fill={c.dot}
          />
        </g>
      </svg>
      {withWordmark && (
        <span className="fh-brand-text">
          <span className="fh-brand-wordmark" style={{ color: c.wordmarkPrimary }}>
            Freshly<span style={{ color: c.wordmarkAccent }}>Hub</span>
          </span>
          {withTagline && (
            <span className="fh-brand-tagline" style={{ color: c.tagline }}>
              ASSAM FRESH NETWORK
            </span>
          )}
        </span>
      )}
    </span>
  );
};
