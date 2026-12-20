import { useEffect } from 'react';
import { Star, X } from 'lucide-react';
import type { TestimonialItem } from '../utils/crmLogic';

interface TestimonialModalProps {
  testimonial: TestimonialItem | null;
  onClose: () => void;
}

export function TestimonialModal({ testimonial, onClose }: TestimonialModalProps) {
  useEffect(() => {
    if (!testimonial) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [testimonial, onClose]);

  if (!testimonial) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="testimonial-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#182825]/75 backdrop-blur-xs p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#FAF7F2] border border-[#E6DDD0] shadow-xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E6DDD0] bg-white flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-widest text-[#B5893E]">
              Testimoni Pasangan
            </p>
            <h3
              id="testimonial-modal-title"
              className="font-display text-2xl font-semibold text-[#182825] mt-0.5 break-words"
            >
              {testimonial.customer_name}
            </h3>
            <p className="text-xs text-[#5C6662] mt-0.5 break-words">{testimonial.event_label}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup ulasan lengkap"
            className="w-9 h-9 rounded-lg border border-[#E6DDD0] bg-white text-[#182825] hover:bg-[#F3EDE3] flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div
            className="flex items-center gap-1.5 text-[#B5893E]"
            aria-label={`Rating ${testimonial.rating} dari 5`}
          >
            {Array.from({ length: 5 }).map((_, starIdx) => (
              <Star
                key={starIdx}
                className="w-4 h-4"
                fill={starIdx < testimonial.rating ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            ))}
            <span className="text-xs font-mono-tabular font-semibold text-[#4A5552] ml-1">
              {testimonial.rating}.0 / 5.0
            </span>
          </div>

          <p className="text-sm sm:text-base text-[#182825] leading-relaxed break-words whitespace-pre-line">
            “{testimonial.review_text}”
          </p>
        </div>

        <div className="px-6 py-3.5 border-t border-[#E6DDD0] bg-white flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#182825] text-white text-xs font-semibold hover:bg-[#243B37] transition-colors"
          >
            Tutup Ulasan
          </button>
        </div>
      </div>
    </div>
  );
}
