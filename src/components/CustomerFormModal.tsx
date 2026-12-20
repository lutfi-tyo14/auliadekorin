import { useEffect, useState, type FormEvent } from 'react';
import { CalendarDays, Clock, Hourglass, X } from 'lucide-react';
import {
  computeSetupScheduleBadge,
  DECORATION_PACKAGES,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  validateCustomerForm,
  type CustomerFormInput,
  type LeadOrderItem,
  type OrderStatus,
  type PaymentStatus,
  type ValidationErrors,
} from '../utils/crmLogic';

interface CustomerFormModalProps {
  isOpen: boolean;
  editingOrder: LeadOrderItem | null;
  onClose: () => void;
  onSubmit: (input: CustomerFormInput, editingId?: string) => Promise<void>;
}

function shiftIsoDays(isoDate: string, deltaDays: number): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

const EMPTY_FORM: CustomerFormInput = {
  customer_name: '',
  customer_phone: '',
  event_date: '',
  event_time: '15:00',
  setup_date: '',
  setup_time: '08:00',
  event_location: '',
  package_name: DECORATION_PACKAGES[0].name,
  order_status: 'Leads',
  payment_status: 'Belum DP',
  payment_notes: '',
  custom_request_notes: '',
};

export function CustomerFormModal({
  isOpen,
  editingOrder,
  onClose,
  onSubmit,
}: CustomerFormModalProps) {
  const [form, setForm] = useState<CustomerFormInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<ValidationErrors<CustomerFormInput>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingOrder) {
      setForm({
        customer_name: editingOrder.customer_name,
        customer_phone: editingOrder.customer_phone,
        event_date: editingOrder.event_date,
        event_time: editingOrder.event_time ?? '15:00',
        setup_date: editingOrder.setup_date ?? editingOrder.event_date,
        setup_time: editingOrder.setup_time ?? '08:00',
        event_location: editingOrder.event_location,
        package_name: editingOrder.package_name,
        order_status: editingOrder.order_status,
        payment_status: editingOrder.payment_status,
        payment_notes: editingOrder.payment_notes ?? '',
        custom_request_notes: editingOrder.custom_request_notes ?? '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [isOpen, editingOrder]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateCustomerForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(form, editingOrder?.id);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-xl my-4 max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="customer-modal-title" className="text-lg font-semibold text-slate-900">
              {editingOrder ? `Edit Data Pelanggan: ${editingOrder.customer_name}` : 'Tambah Pelanggan & Pesanan'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Catat data klien, jadwal pemasangan, catatan DP/pelunasan, dan request khusus.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form pelanggan"
            className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col min-h-0 flex-1">
          <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="customer_name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Pelanggan / Pasangan *
              </label>
              <input
                id="customer_name"
                type="text"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                placeholder="Contoh: Nadia & Pratama"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              />
              {errors.customer_name && (
                <p className="text-xs text-rose-600 mt-1">{errors.customer_name}</p>
              )}
            </div>

            <div>
              <label htmlFor="customer_phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nomor WhatsApp *
              </label>
              <input
                id="customer_phone"
                type="tel"
                value={form.customer_phone}
                onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                placeholder="Contoh: 081234567890"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              />
              {errors.customer_phone && (
                <p className="text-xs text-rose-600 mt-1">{errors.customer_phone}</p>
              )}
            </div>

            {/* KELOMPOK 1: Tanggal & Jam Acara Sakral */}
            <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-[#9F4A54]" aria-hidden="true" />
                <span className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                  Kelompok 1 · Tanggal &amp; Jam Acara Sakral
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="event_date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tanggal Acara Sakral *
                  </label>
                  <input
                    id="event_date"
                    type="date"
                    value={form.event_date}
                    onChange={(e) => {
                      const nextEventDate = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        event_date: nextEventDate,
                        setup_date:
                          !prev.setup_date || prev.setup_date === prev.event_date
                            ? nextEventDate
                            : prev.setup_date,
                      }));
                    }}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                  />
                  {errors.event_date && (
                    <p className="text-xs text-rose-600 mt-1">{errors.event_date}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="event_time" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Jam Mulai Acara (WITA)
                  </label>
                  <input
                    id="event_time"
                    type="time"
                    value={form.event_time ?? '15:00'}
                    onChange={(e) => setForm({ ...form, event_time: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                  />
                </div>
              </div>
            </div>

            {/* KELOMPOK 2: Tanggal & Jam Pemasangan / Setup */}
            <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#B5893E]" aria-hidden="true" />
                  <span className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                    Kelompok 2 · Tanggal &amp; Jam Pemasangan / Setup
                  </span>
                </div>
                {form.event_date && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          setup_date: prev.event_date,
                          setup_time: '08:00',
                        }))
                      }
                      className="px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-medium text-slate-700 hover:border-[#9F4A54] hover:text-[#9F4A54]"
                    >
                      Set H-0 (08:00)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          setup_date: shiftIsoDays(prev.event_date, -1),
                          setup_time: '20:00',
                        }))
                      }
                      className="px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-medium text-slate-700 hover:border-[#9F4A54] hover:text-[#9F4A54]"
                    >
                      Set H-1 Malam (20:00)
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="setup_date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tanggal Pemasangan / Setup
                  </label>
                  <input
                    id="setup_date"
                    type="date"
                    value={form.setup_date || form.event_date}
                    onChange={(e) => setForm({ ...form, setup_date: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                  />
                  {errors.setup_date && (
                    <p className="text-xs text-rose-600 mt-1">{errors.setup_date}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="setup_time" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Jam Pemasangan / Setup (WITA)
                  </label>
                  <input
                    id="setup_time"
                    type="time"
                    value={form.setup_time ?? '08:00'}
                    onChange={(e) => setForm({ ...form, setup_time: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                  />
                </div>
              </div>
            </div>

            {(() => {
              const scheduleInfo = computeSetupScheduleBadge({
                event_date: form.event_date || '2026-12-15',
                event_time: form.event_time,
                setup_date: form.setup_date || form.event_date || '2026-12-15',
                setup_time: form.setup_time,
              });
              const badgeStyle =
                scheduleInfo.mode === 'H-1'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-900'
                  : scheduleInfo.mode === 'H-0'
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900';

              return (
                <div
                  data-testid="auto-target-estimate"
                  className="sm:col-span-2 rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="text-slate-600">
                    Acara:{' '}
                    <strong className="font-mono-tabular text-slate-900">
                      {scheduleInfo.eventDateTimeLabel}
                    </strong>{' '}
                    · Setup:{' '}
                    <strong className="font-mono-tabular text-slate-900">
                      {scheduleInfo.setupDateTimeLabel}
                    </strong>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-semibold whitespace-nowrap shrink-0 ${badgeStyle}`}
                  >
                    <Hourglass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{scheduleInfo.badgeLabel}</span>
                  </span>
                </div>
              );
            })()}

            <div className="sm:col-span-2">
              <label htmlFor="package_name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Paket Dekorasi *
              </label>
              <select
                id="package_name"
                value={form.package_name}
                onChange={(e) => setForm({ ...form, package_name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              >
                {DECORATION_PACKAGES.map((pkg) => (
                  <option key={pkg.id} value={pkg.name}>
                    {pkg.name} ({pkg.priceLabel})
                  </option>
                ))}
                {form.package_name &&
                  !DECORATION_PACKAGES.some((pkg) => pkg.name === form.package_name) && (
                    <option value={form.package_name}>{form.package_name}</option>
                  )}
              </select>
              {errors.package_name && (
                <p className="text-xs text-rose-600 mt-1">{errors.package_name}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="event_location" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Lokasi Acara / Venue *
            </label>
            <input
              id="event_location"
              type="text"
              value={form.event_location}
              onChange={(e) => setForm({ ...form, event_location: e.target.value })}
              placeholder="Contoh: Taman Bagenda, Renon, Denpasar Bali"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
            />
            {errors.event_location && (
              <p className="text-xs text-rose-600 mt-1">{errors.event_location}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="order_status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Status Pesanan
              </label>
              <select
                id="order_status"
                value={form.order_status}
                onChange={(e) => setForm({ ...form, order_status: e.target.value as OrderStatus })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              >
                {ORDER_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="payment_status" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Status Pembayaran
              </label>
              <select
                id="payment_status"
                value={form.payment_status}
                onChange={(e) => setForm({ ...form, payment_status: e.target.value as PaymentStatus })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              >
                {PAYMENT_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="payment_notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Catatan Transaksi
            </label>
            <textarea
              id="payment_notes"
              rows={2}
              value={form.payment_notes}
              onChange={(e) => setForm({ ...form, payment_notes: e.target.value })}
              placeholder="Contoh: Sudah DP Rp 2.500.000 via BCA Tgl 1 Nov. Sisa Rp 2.500.000 pelunasan H-3."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
            />
          </div>

          <div>
            <label htmlFor="custom_request_notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Catatan Request Khusus
            </label>
            <textarea
              id="custom_request_notes"
              rows={2}
              value={form.custom_request_notes}
              onChange={(e) => setForm({ ...form, custom_request_notes: e.target.value })}
              placeholder="Contoh: Tema warna Warm Rose & Cream, bunga mawar segar, tambahan welcome sign cermin."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
            />
          </div>

          </div>

          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-[#9F4A54] text-white text-sm font-semibold hover:bg-[#873B44] disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Menyimpan...' : editingOrder ? 'Simpan Perubahan' : 'Simpan Pelanggan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
