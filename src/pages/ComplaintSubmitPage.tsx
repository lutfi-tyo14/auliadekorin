import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MessageCircle,
  ShieldAlert,
  Upload,
  X,
} from 'lucide-react';
import {
  lookupOrderByPhoneOrId,
  submitPublicComplaint,
  uploadComplaintEvidenceFile,
} from '../lib/supabase';
import {
  buildConsultationWhatsAppUrl,
  COMPLAINT_CATEGORY_OPTIONS,
  validatePublicComplaintForm,
  type ComplaintCategory,
  type PublicComplaintFormInput,
  type ValidationErrors,
} from '../utils/crmLogic';

interface ComplaintSubmitPageProps {
  onNavigate: (path: string) => void;
}

export function ComplaintSubmitPage({ onNavigate }: ComplaintSubmitPageProps) {
  const [form, setForm] = useState<PublicComplaintFormInput>({
    contact_or_order: '',
    customer_name: '',
    whatsapp_number: '',
    order_id: '',
    complaint_category: 'Warna/Konsep',
    description: '',
    evidence_image_url: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [matchedOrderNote, setMatchedOrderNote] = useState<string | null>(null);
  const [errors, setErrors] = useState<ValidationErrors<PublicComplaintFormInput>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleContactOrOrderBlur = async () => {
    const raw = form.contact_or_order.trim();
    if (!raw) return;

    const digits = raw.replace(/\D/g, '');
    const looksLikeOrder = /^order-/i.test(raw);
    setForm((prev) => ({
      ...prev,
      order_id: prev.order_id || (looksLikeOrder ? raw.toUpperCase() : ''),
      whatsapp_number: prev.whatsapp_number || (!looksLikeOrder && digits.length >= 9 ? raw : ''),
    }));

    const matched = await lookupOrderByPhoneOrId(raw);
    if (matched) {
      setMatchedOrderNote(`Pesanan ditemukan: ${matched.customer_name} (${matched.id})`);
      setForm((prev) => ({
        ...prev,
        order_id: matched.id,
        customer_name: prev.customer_name || matched.customer_name,
        whatsapp_number: prev.whatsapp_number || matched.customer_phone,
      }));
    } else {
      setMatchedOrderNote(null);
    }
  };

  const handleFileChange = (file: File | null) => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSubmitError('Ukuran foto bukti maksimal 5 MB.');
      return;
    }
    setSubmitError(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const rawContact = form.contact_or_order.trim();
    const digits = rawContact.replace(/\D/g, '');
    const normalizedInput: PublicComplaintFormInput = {
      ...form,
      order_id:
        form.order_id.trim() || (/^order-/i.test(rawContact) ? rawContact.toUpperCase() : ''),
      whatsapp_number:
        form.whatsapp_number.trim() || (!/^order-/i.test(rawContact) && digits.length >= 9 ? rawContact : ''),
    };

    const validation = validatePublicComplaintForm(normalizedInput);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);
    try {
      let evidenceUrl = normalizedInput.evidence_image_url;
      if (selectedFile) {
        const uploadRes = await uploadComplaintEvidenceFile(selectedFile);
        evidenceUrl = uploadRes.publicUrl;
      }

      await submitPublicComplaint({
        ...normalizedInput,
        evidence_image_url: evidenceUrl,
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Gagal mengirim pengaduan. Silakan coba lagi atau hubungi WhatsApp kami.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#182825] flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-xl bg-white border border-[#E6DDD0] rounded-2xl p-7 sm:p-9 shadow-xs">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-[#9F4A54]">
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>Layanan Pelanggan Aulia Dekorin · Denpasar, Bali</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#182825] mt-1.5">
            Form Pengaduan &amp; Komplain Pelanggan
          </h1>
          <p className="text-sm text-[#4A5552] mt-1.5 leading-relaxed">
            Kenyamanan dan kesempurnaan acara Anda adalah prioritas kami. Sampaikan kendala
            dekorasi atau pelayanan agar tim kami segera menindaklanjutinya.
          </p>
        </div>

        {submitted ? (
          <div className="py-4 space-y-5" data-testid="complaint-success-box">
            <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-3.5">
              <CheckCircle2
                className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700"
                aria-hidden="true"
              />
              <div className="text-sm leading-relaxed space-y-1.5">
                <p className="font-semibold">
                  Terima kasih, laporan pengaduan Anda telah kami terima.
                </p>
                <p className="text-emerald-900">
                  Tim Customer Support Aulia Dekorin memberikan{' '}
                  <strong>garansi respons maksimal 1x24 jam</strong> melalui WhatsApp untuk
                  memberikan solusi terbaik atas kendala Anda.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E6DDD0] flex items-center gap-3 text-xs text-[#4A5552]">
              <Clock className="w-4 h-4 text-[#9F4A54] shrink-0" aria-hidden="true" />
              <span>
                Butuh penanganan darurat di hari-H acara? Hubungi hotline kami langsung via
                WhatsApp +62 812-3704-2471.
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#182825] text-white text-xs font-semibold hover:bg-[#243B37] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </button>

              <a
                href={buildConsultationWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#9F4A54] text-[#9F4A54] text-xs font-semibold hover:bg-[#9F4A54]/5 transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat WhatsApp Darurat</span>
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="comp_contact_or_order"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Nomor WA / ID Pesanan *
              </label>
              <input
                id="comp_contact_or_order"
                type="text"
                value={form.contact_or_order}
                onChange={(e) => setForm({ ...form, contact_or_order: e.target.value })}
                onBlur={handleContactOrOrderBlur}
                placeholder="Contoh: 081234567890 atau ORDER-104"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              />
              {matchedOrderNote && (
                <p className="text-xs text-emerald-700 font-medium mt-1">{matchedOrderNote}</p>
              )}
              {errors.contact_or_order && (
                <p className="text-xs text-rose-600 mt-1">{errors.contact_or_order}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="comp_name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Nama Pasangan / Pelanggan *
                </label>
                <input
                  id="comp_name"
                  type="text"
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  placeholder="Contoh: Aisyah & Farhan"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                />
                {errors.customer_name && (
                  <p className="text-xs text-rose-600 mt-1">{errors.customer_name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="comp_wa"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Nomor WhatsApp Aktif *
                </label>
                <input
                  id="comp_wa"
                  type="tel"
                  value={form.whatsapp_number}
                  onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                  placeholder="0812xxxxxxxx"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                />
                {errors.whatsapp_number && (
                  <p className="text-xs text-rose-600 mt-1">{errors.whatsapp_number}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="comp_category"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Kategori Komplain *
                </label>
                <select
                  id="comp_category"
                  value={form.complaint_category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      complaint_category: e.target.value as ComplaintCategory,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                >
                  {COMPLAINT_CATEGORY_OPTIONS.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.complaint_category && (
                  <p className="text-xs text-rose-600 mt-1">{errors.complaint_category}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="comp_order_id"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  ID Pesanan (Opsional)
                </label>
                <input
                  id="comp_order_id"
                  type="text"
                  value={form.order_id}
                  onChange={(e) => setForm({ ...form, order_id: e.target.value })}
                  placeholder="Contoh: ORDER-104"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="comp_description"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Detail Keluhan *
              </label>
              <textarea
                id="comp_description"
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Jelaskan bagian dekorasi, waktu pemasangan, atau pelayanan yang kurang sesuai harapan Anda..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              />
              {errors.description && (
                <p className="text-xs text-rose-600 mt-1">{errors.description}</p>
              )}
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Upload Foto Bukti dari HP (Opsional)
              </span>
              <label
                htmlFor="comp_file"
                className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-[#FAF7F2] px-4 py-5 text-center cursor-pointer hover:border-[#9F4A54] transition-colors"
              >
                <Upload className="w-5 h-5 text-[#9F4A54]" aria-hidden="true" />
                <span className="text-xs font-semibold text-slate-800">
                  {selectedFile ? selectedFile.name : 'Pilih Foto Bukti dari Galeri / Kamera HP'}
                </span>
                <span className="text-[11px] text-slate-500">
                  JPG, PNG, WEBP (Maks. 5 MB) · Diunggah ke Bucket &lsquo;complaints&rsquo;
                </span>
                <input
                  id="comp_file"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                  className="sr-only"
                />
              </label>

              {previewUrl && (
                <div className="mt-3 relative rounded-xl overflow-hidden border border-slate-200 aspect-[16/9] bg-slate-100">
                  <img
                    src={previewUrl}
                    alt="Pratinjau foto bukti komplain"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleFileChange(null)}
                    aria-label="Hapus foto bukti"
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-slate-900"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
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
                {submitting ? 'Mengirim Laporan...' : 'Kirim Komplain'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
