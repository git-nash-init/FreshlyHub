import React, { useState } from 'react';
import { isSafeUrl } from '@freshlyhub/shared';
import { Icon } from './Icon';

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackColor?: string;
  fallbackLabel?: string;
  liteMode?: boolean;
  className?: string;
  iconName?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  fallbackColor = '#E3ECE6',
  fallbackLabel,
  liteMode = false,
  className = '',
  iconName = 'leaf',
}) => {
  const [failed, setFailed] = useState(false);
  const safe = isSafeUrl(src);

  if (liteMode || failed || !safe) {
    return (
      <div
        className={`fh-safe-fallback ${className}`}
        style={{ backgroundColor: fallbackColor }}
        role="img"
        aria-label={alt}
      >
        <Icon name={iconName} size={24} color="#0B4631" strokeWidth={1.6} />
        <span className="fh-safe-fallback-label">{fallbackLabel || alt}</span>
        {liteMode && <span className="fh-safe-lite-tag">Lite</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
