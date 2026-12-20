import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { GalleryMediaItem } from '../utils/crmLogic';
import { ResilientImage } from './ResilientImage';

interface LightboxModalProps {
  item: GalleryMediaItem | null;
  onClose: () => void;
}

export function LightboxModal({ item, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau foto ${item.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#182825]/85 backdrop-blur-sm p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full bg-[#FAF7F2] rounded-2xl overflow-hidden border border-[#E6DDD0] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pratinjau galeri"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#182825]/80 text-white hover:bg-[#182825] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="aspect-[4/3] sm:aspect-[16/10] w-full bg-[#182825]">
          <ResilientImage
            src={item.media_url}
            alt={item.title}
            fallbackTitle={item.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-[#E6DDD0]">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#182825]">
              {item.title}
            </h3>
            <p className="text-xs text-[#5C6662] mt-0.5">
              {item.category} · Portofolio Aulia Dekorin
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="self-start sm:self-auto px-4 py-2 rounded-lg border border-[#D8CEC0] text-xs font-medium text-[#182825] hover:bg-[#F3EDE3] transition-colors whitespace-nowrap shrink-0"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
