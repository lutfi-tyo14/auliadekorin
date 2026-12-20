import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Star } from 'lucide-react';
import { findOrderByTokenId, submitPublicTestimonial } from '../lib/supabase';
import {
  validatePublicTestimonialForm,
  type PublicTestimonialFormInput,
  type ValidationErrors,
} from '../utils/crmLogic';

interface TestimonialSubmitPageProps {
  orderTokenId: string;
  onNavigate: (path: string) => void;
}

export function TestimonialSubmitPage({
  orderTokenId,
  onNavigate,
}: TestimonialSubmitPageProps) {
  const [form, setForm] = useState<PublicTestimonialFormInput>({
    customer_name: '',
    event_label: '',
    rating: 5,
    review_text: '',
  });
  const [errors, setErrors] = useState<ValidationErrors<PublicTestimonialFormInput>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!orderTokenId) return;
    let active = true;
    findOrderByTokenId(orderTokenId).then((order) => {
      if (active && order) {
        setForm((prev) => ({
          ...prev,
          customer_name: prev.customer_name || order.customer_name,
          event_label: prev.event_label || `${order.package_name} · ${order.event_location}`,
        }));
      }
    });
    return () => {
      active = false;
    };
  }, [orderTokenId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validatePublicTestimonialForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);
    try {
      await submitPublicTestimonial(orderTokenId, form);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Gagal mengirim testimoni. Silakan coba lagi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#182825] flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-lg bg-white border border-[#E6DDD0] rounded-2xl p-7 sm:p-9 shadow-xs">
        <div className="mb-6">
          <p className="text-xs font-medium uppercase tracking-widest text-[#9F4A54]">
            Aulia Dekorin · Denpasar, Bali
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#182825] mt-1">
            Bagikan Kesan Acara Anda
          </h1>
          <p className="text-sm text-[#4A5552] mt-1.5 leading-relaxed">
            Tanpa perlu login, ceritakan pengalaman Anda bersama tim dekorasi kami
            {orderTokenId ? ` untuk pesanan ${orderTokenId}` : ''}.
          </p>
        </div>

        {submitted ? (
          <div className="py-6 space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
              <div className="text-sm leading-relaxed">
                <p className="font-semibold">Terima kasih atas ulasan hangat Anda!</p>
                <p className="mt-1 text-emerald-800">
                  Testimoni Anda telah masuk ke tim Aulia Dekorin untuk ditinjau dan akan segera
                  ditampilkan pada portofolio kami.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#182825] text-white text-xs font-semibold hover:bg-[#243B37] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Kembali ke Portofolio Aulia Dekorin</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="testi_name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Nama Pasangan / Pelanggan *
              </label>
              <input
                id="testi_name"
                type="text"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                placeholder="Contoh: Melati & Dimas"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              />
              {errors.customer_name && (
                <p className="text-xs text-rose-600 mt-1">{errors.customer_name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="testi_event"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Jenis Acara & Lokasi
              </label>
              <input
                id="testi_event"
                type="text"
                value={form.event_label}
                onChange={(e) => setForm({ ...form, event_label: e.target.value })}
                placeholder="Contoh: Resepsi Garden Party · Ubud, Gianyar"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Penilaian Bintang (1–5) *
              </span>
              <div className="flex items-center gap-2" role="radiogroup" aria-label="Rating bintang">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= form.rating;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setForm({ ...form, rating: star })}
                      aria-label={`Beri ${star} bintang`}
                      aria-pressed={form.rating === star}
                      className={`p-2 rounded-lg border transition-colors ${
                        active
                          ? 'bg-amber-50 border-amber-300 text-amber-500'
                          : 'bg-white border-slate-200 text-slate-300 hover:text-amber-400'
                      }`}
                    >
                      <Star
                        className="w-5 h-5"
                        fill={active ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
                <span className="text-xs font-mono-tabular text-slate-600 ml-1">
                  {form.rating}/5
                </span>
              </div>
              {errors.rating && <p className="text-xs text-rose-600 mt-1">{errors.rating}</p>}
            </div>

            <div>
              <label
                htmlFor="testi_review"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Ucapan & Kesan Acara *
              </label>
              <textarea
                id="testi_review"
                rows={4}
                value={form.review_text}
                onChange={(e) => setForm({ ...form, review_text: e.target.value })}
                placeholder="Tuliskan kesan Anda terhadap hasil dekorasi, ketepatan waktu, dan pelayanan tim..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              />
              {errors.review_text && (
                <p className="text-xs text-rose-600 mt-1">{errors.review_text}</p>
              )}
            </div>

            {submitError && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5"
              >
                {submitError}
              </p>
            )}

            <div className="pt-2 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="text-xs font-medium text-slate-600 hover:text-[#9F4A54]"
              >
                Kembali ke Beranda
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-[#9F4A54] text-white text-sm font-semibold hover:bg-[#873B44] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Mengirim...' : 'Kirim Ulasan'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
