import React, { useState } from 'react';

interface SafeImgProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
}

export const SafeImg: React.FC<SafeImgProps> = ({
  src,
  alt,
  className = '',
  fallbackIcon = 'fitness_center',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-gutter-xs bg-dark-surface-container text-signal-yellow p-gutter-sm text-center ${className}`}
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          {fallbackIcon}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export function SafeImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <SafeImg src={src} alt={alt} className={className} fallbackIcon="directions_run" />;
}
