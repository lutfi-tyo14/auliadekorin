import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  COMPLAINT_STATUS_OPTIONS,
  type ComplaintStatus,
  type CustomerComplaintItem,
} from '../utils/crmLogic';

interface ComplaintUpdateModalProps {
  complaint: CustomerComplaintItem | null;
  onClose: () => void;
  onSave: (id: string, status: ComplaintStatus, adminNotes: string) => Promise<void>;
}

export function ComplaintUpdateModal({
  complaint,
  onClose,
  onSave,
}: ComplaintUpdateModalProps) {
  const [status, setStatus] = useState<ComplaintStatus>('Baru');
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!complaint) return;
    setStatus(complaint.status);
    setAdminNotes(complaint.admin_notes ?? '');
  }, [complaint]);

  if (!complaint) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(complaint.id, status, adminNotes);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="complaint-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9F4A54]">
              Tindak Lanjut Komplain
            </p>
            <h2 id="complaint-modal-title" className="text-lg font-semibold text-slate-900">
              {complaint.customer_name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal komplain"
            className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1">
            <p className="font-semibold text-slate-800">
              Kategori: {complaint.complaint_category}
              {complaint.order_id ? ` · ${complaint.order_id}` : ''}
            </p>
            <p className="text-slate-600 leading-relaxed">{complaint.description}</p>
          </div>

          <div>
            <label
              htmlFor="complaint_status_select"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Status Penanganan *
            </label>
            <select
              id="complaint_status_select"
              value={status}
              onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
            >
              {COMPLAINT_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="complaint_admin_notes"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Catatan Solusi &amp; Tindakan Tim
            </label>
            <textarea
              id="complaint_admin_notes"
              rows={4}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Catat langkah perbaikan di lapangan, kompensasi, atau hasil koordinasi dengan pelanggan..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#9F4A54] text-white text-xs font-semibold hover:bg-[#873B44] disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Status & Solusi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
