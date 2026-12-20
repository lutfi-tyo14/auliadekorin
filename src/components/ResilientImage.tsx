import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F3EDE3] via-[#EADFD3] to-[#E6D5CE] text-[#6B4E4B] p-6 text-center"
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-7 h-7 mb-2 opacity-60" strokeWidth={1.5} aria-hidden="true" />
        <span className="font-display text-lg font-semibold text-[#182825]">
          {fallbackTitle ?? alt}
        </span>
        <span className="text-xs text-[#6B4E4B]/80 mt-1">
          Aulia Dekorin · Dokumentasi Portofolio
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
