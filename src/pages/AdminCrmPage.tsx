import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  HelpCircle,
  Hourglass,
  ImagePlus,
  Images,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { CalendarScheduler } from '../components/CalendarScheduler';
import { ComplaintUpdateModal } from '../components/ComplaintUpdateModal';
import { CustomerFormModal } from '../components/CustomerFormModal';
import { ResilientImage } from '../components/ResilientImage';
import {
  addGalleryMedia,
  createLeadOrder,
  deleteGalleryMedia,
  deleteLeadOrder,
  fetchCustomerComplaints,
  fetchGalleryMedia,
  fetchLeadsOrders,
  fetchTestimonials,
  getOwnerSession,
  isSupabaseConfigured,
  SEED_GALLERY_MEDIA,
  signInOwner,
  signOutOwner,
  subscribeToRealtimeUpdates,
  updateComplaintStatusAndNotes,
  updateLeadOrder,
  updateTestimonialStatus,
  uploadGalleryImageFile,
  type OwnerAuthUser,
} from '../lib/supabase';
import {
  buildComplaintWhatsAppUrl,
  buildCustomerDirectWhatsAppUrl,
  buildTestimonialLink,
  buildTestimonialWhatsAppUrl,
  COMPLAINT_STATUS_OPTIONS,
  computeCrmMetrics,
  computeRepeatOrderMap,
  computeSetupScheduleBadge,
  filterAndSearchOrders,
  filterComplaintsByStatus,
  filterOrdersByPeriod,
  filterTestimonialsByPeriod,
  filterTestimonialsByStatus,
  formatIndonesianDayDate,
  formatTodayWita,
  GALLERY_CATEGORY_OPTIONS,
  getOrderStatusDisplayLabel,
  MONTH_FILTER_OPTIONS,
  normalizeClockTime,
  ORDER_STATUS_OPTIONS,
  TESTIMONIAL_STATUS_OPTIONS,
  validateGalleryForm,
  YEAR_FILTER_OPTIONS,
  type ComplaintStatus,
  type CustomerComplaintItem,
  type CustomerFormInput,
  type GalleryFormInput,
  type GalleryMediaCategory,
  type GalleryMediaItem,
  type LeadOrderItem,
  type OrderStatus,
  type PaymentStatus,
  type TestimonialItem,
  type TestimonialStatus,
  type ValidationErrors,
} from '../utils/crmLogic';

interface AdminCrmPageProps {
  initialSection?: AdminSection;
  onNavigate: (path: string) => void;
}

type AdminSection =
  | 'metrics'
  | 'orders'
  | 'calendar'
  | 'gallery'
  | 'testimonials'
  | 'complaints';

function getOrderStatusBadge(status: OrderStatus): string {
  if (status === 'Leads') return 'bg-amber-50 text-amber-900 border-amber-300';
  if (status === 'Confirmed Order') return 'bg-emerald-50 text-emerald-900 border-emerald-300';
  return 'bg-sky-50 text-sky-900 border-sky-300';
}

function getPaymentStatusBadge(status: PaymentStatus): string {
  if (status === 'Belum DP') return 'bg-rose-50 text-rose-800 border-rose-200';
  if (status === 'DP 50%') return 'bg-amber-50 text-amber-900 border-amber-200';
  return 'bg-emerald-50 text-emerald-900 border-emerald-200';
}

function getTestimonialStatusBadge(status: TestimonialStatus): string {
  if (status === 'Menunggu Validasi') {
    return 'bg-purple-50 text-purple-900 border-purple-200';
  }
  if (status === 'Testimoni Disetujui (Tampil di Web)') {
    return 'bg-emerald-50 text-emerald-900 border-emerald-200';
  }
  return 'bg-orange-50 text-orange-900 border-orange-200';
}

export function AdminCrmPage({
  initialSection = 'metrics',
  onNavigate,
}: AdminCrmPageProps) {
  const [authChecking, setAuthChecking] = useState(true);
  const [ownerUser, setOwnerUser] = useState<OwnerAuthUser | null>(null);

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard State
  const [activeSection, setActiveSection] = useState<AdminSection>(initialSection);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [orders, setOrders] = useState<LeadOrderItem[]>([]);
  const [gallery, setGallery] = useState<GalleryMediaItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [complaints, setComplaints] = useState<CustomerComplaintItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Customer Filter & Modal State
  const [selectedMonth, setSelectedMonth] = useState<string>('Semua Bulan');
  const [selectedYear, setSelectedYear] = useState<string>('Semua Tahun');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'Semua'>('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<LeadOrderItem | null>(null);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);
  const [leadsTooltipVisible, setLeadsTooltipVisible] = useState(false);

  // Testimonial Filter State
  const [testimonialFilter, setTestimonialFilter] = useState<TestimonialStatus | 'Semua'>('Semua');

  // Complaints State
  const [complaintFilter, setComplaintFilter] = useState<ComplaintStatus | 'Semua'>('Semua');
  const [editingComplaint, setEditingComplaint] = useState<CustomerComplaintItem | null>(null);
  const [evidencePreviewUrl, setEvidencePreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  // Gallery Form State (URL or Supabase Storage Upload)
  const [galleryInputMode, setGalleryInputMode] = useState<'url' | 'upload'>('upload');
  const [galleryForm, setGalleryForm] = useState<GalleryFormInput>({
    title: '',
    category: 'Dekorasi A',
    media_url: '',
  });
  const [selectedGalleryFile, setSelectedGalleryFile] = useState<File | null>(null);
  const [galleryFilePreviewUrl, setGalleryFilePreviewUrl] = useState<string | null>(null);
  const [galleryErrors, setGalleryErrors] = useState<ValidationErrors<GalleryFormInput>>({});
  const [addingGallery, setAddingGallery] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (galleryFilePreviewUrl) {
        URL.revokeObjectURL(galleryFilePreviewUrl);
      }
    };
  }, [galleryFilePreviewUrl]);

  const todayWitaLabel = useMemo(() => formatTodayWita(), []);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    let active = true;
    getOwnerSession()
      .then((sessionUser) => {
        if (active) {
          setOwnerUser(sessionUser);
        }
      })
      .finally(() => {
        if (active) {
          setAuthChecking(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const loadDashboardData = async (silent = false) => {
    if (!silent) {
      setLoadingData(true);
    }
    try {
      const [ordersData, galleryRes, testimonialsData, complaintsData] = await Promise.all([
        fetchLeadsOrders(),
        fetchGalleryMedia(),
        fetchTestimonials(),
        fetchCustomerComplaints(),
      ]);
      setOrders(ordersData);
      setGallery(galleryRes.items);
      setTestimonials(testimonialsData);
      setComplaints(complaintsData);
    } finally {
      if (!silent) {
        setLoadingData(false);
      }
    }
  };

  useEffect(() => {
    if (!ownerUser) return;
    void loadDashboardData(false);

    const unsubscribe = subscribeToRealtimeUpdates({
      onGalleryChange: () => {
        void loadDashboardData(true);
      },
      onOrdersChange: () => {
        void loadDashboardData(true);
      },
      onComplaintsChange: () => {
        void loadDashboardData(true);
      },
    });

    return () => {
      unsubscribe();
    };
  }, [ownerUser]);

  const repeatOrderMap = useMemo(() => computeRepeatOrderMap(orders), [orders]);

  const periodOrders = useMemo(
    () => filterOrdersByPeriod(orders, selectedMonth, selectedYear),
    [orders, selectedMonth, selectedYear]
  );

  const periodTestimonials = useMemo(
    () => filterTestimonialsByPeriod(testimonials, orders, selectedMonth, selectedYear),
    [testimonials, orders, selectedMonth, selectedYear]
  );

  const metrics = useMemo(
    () => computeCrmMetrics(periodOrders, periodTestimonials),
    [periodOrders, periodTestimonials]
  );

  const filteredOrders = useMemo(
    () => filterAndSearchOrders(periodOrders, searchQuery, statusFilter),
    [periodOrders, searchQuery, statusFilter]
  );

  const hasPeriodOrStatusFilter =
    selectedMonth !== 'Semua Bulan' ||
    selectedYear !== 'Semua Tahun' ||
    statusFilter !== 'Semua' ||
    searchQuery.trim() !== '';

  const filteredTestimonials = useMemo(
    () => filterTestimonialsByStatus(testimonials, testimonialFilter),
    [testimonials, testimonialFilter]
  );

  const filteredComplaints = useMemo(
    () => filterComplaintsByStatus(complaints, complaintFilter),
    [complaints, complaintFilter]
  );

  const openComplaintsCount = useMemo(
    () => complaints.filter((c) => c.status === 'Baru').length,
    [complaints]
  );

  const handleSaveComplaintStatus = async (
    id: string,
    status: ComplaintStatus,
    adminNotes: string
  ) => {
    const updated = await updateComplaintStatusAndNotes(id, status, adminNotes);
    if (updated) {
      setComplaints((prev) => prev.map((c) => (c.id === id ? updated : c)));
      showToast(`Status komplain ${updated.customer_name} diperbarui: ${status}`);
    }
  };

  const handleLoginSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const result = await signInOwner(loginEmail, loginPassword);
      if (result.error) {
        setLoginError(result.error);
      } else if (result.user) {
        setOwnerUser(result.user);
      }
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Terjadi kesalahan saat masuk.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await signOutOwner();
    setOwnerUser(null);
    setLoginPassword('');
  };

  const handleSaveCustomer = async (input: CustomerFormInput, editingId?: string) => {
    if (editingId) {
      const updated = await updateLeadOrder(editingId, input, orders);
      setOrders((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
      showToast(`Data ${updated.customer_name} berhasil diperbarui.`);
    } else {
      const created = await createLeadOrder(input, orders);
      setOrders((prev) => [created, ...prev]);
      showToast(`Pelanggan ${created.customer_name} (${created.id}) ditambahkan.`);
    }
  };

  const handleDeleteOrder = async (order: LeadOrderItem) => {
    await deleteLeadOrder(order.id);
    setOrders((prev) => prev.filter((item) => item.id !== order.id));
    setConfirmDeleteOrderId(null);
    showToast(`Data ${order.customer_name} dihapus.`);
  };

  const handleGalleryFileChange = (file: File | null) => {
    if (!file) {
      setSelectedGalleryFile(null);
      setGalleryFilePreviewUrl(null);
      return;
    }
    if (!file.type.startsWith('image/')) {
      setGalleryErrors((prev) => ({
        ...prev,
        media_url: 'Format file harus berupa gambar (JPG, PNG, atau WEBP).',
      }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setGalleryErrors((prev) => ({
        ...prev,
        media_url: 'Ukuran file gambar maksimal 5 MB.',
      }));
      return;
    }

    setGalleryErrors((prev) => ({ ...prev, media_url: undefined }));
    setSelectedGalleryFile(file);
    setGalleryFilePreviewUrl(URL.createObjectURL(file));

    if (!galleryForm.title.trim()) {
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      if (cleanName) {
        setGalleryForm((prev) => ({ ...prev, title: cleanName }));
      }
    }
  };

  const handleAddGallerySubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (galleryInputMode === 'upload') {
      const nextErrors: ValidationErrors<GalleryFormInput> = {};
      if (!galleryForm.title.trim()) {
        nextErrors.title = 'Judul karya wajib diisi.';
      }
      if (!selectedGalleryFile) {
        nextErrors.media_url = 'Pilih file foto dekorasi dari HP atau komputer Anda.';
      }
      if (Object.keys(nextErrors).length > 0) {
        setGalleryErrors(nextErrors);
        return;
      }

      setGalleryErrors({});
      setAddingGallery(true);
      try {
        const uploadResult = await uploadGalleryImageFile(selectedGalleryFile!);
        const created = await addGalleryMedia({
          title: galleryForm.title,
          category: galleryForm.category,
          media_url: uploadResult.publicUrl,
        });
        setGallery((prev) => [created, ...prev]);
        setGalleryForm({ title: '', category: 'Dekorasi A', media_url: '' });
        setSelectedGalleryFile(null);
        setGalleryFilePreviewUrl(null);
        showToast(
          uploadResult.warning
            ? `${uploadResult.warning} (${created.title})`
            : `Foto "${created.title}" berhasil diunggah ke Storage 'gallery' & tampil di web.`
        );
      } finally {
        setAddingGallery(false);
      }
      return;
    }

    const validation = validateGalleryForm(galleryForm);
    if (Object.keys(validation).length > 0) {
      setGalleryErrors(validation);
      return;
    }

    setGalleryErrors({});
    setAddingGallery(true);
    try {
      const created = await addGalleryMedia(galleryForm);
      setGallery((prev) => [created, ...prev]);
      setGalleryForm({ title: '', category: 'Dekorasi A', media_url: '' });
      showToast(`Foto "${created.title}" ditambahkan ke galeri publik.`);
    } finally {
      setAddingGallery(false);
    }
  };

  const handleDeleteGallery = async (item: GalleryMediaItem) => {
    await deleteGalleryMedia(item.id);
    setGallery((prev) => prev.filter((g) => g.id !== item.id));
    showToast(`Foto "${item.title}" dihapus dari galeri.`);
  };

  const handleModerateTestimonial = async (
    testimonial: TestimonialItem,
    nextStatus: TestimonialStatus
  ) => {
    const updated = await updateTestimonialStatus(
      testimonial.id,
      nextStatus,
      testimonial.order_id
    );
    if (updated) {
      setTestimonials((prev) =>
        prev.map((item) => (item.id === testimonial.id ? updated : item))
      );
      showToast(`Testimoni ${testimonial.customer_name}: ${nextStatus}`);
    }
  };

  const handleCopyTestimonialLink = async (orderId: string) => {
    const link = buildTestimonialLink(orderId);
    try {
      await navigator.clipboard.writeText(link);
      showToast(`Tautan testimoni disalin: ${link}`);
    } catch {
      showToast(`Tautan testimoni: ${link}`);
    }
  };

  const resetAllFilters = () => {
    setSelectedMonth('Semua Bulan');
    setSelectedYear('Semua Tahun');
    setStatusFilter('Semua');
    setSearchQuery('');
    setTestimonialFilter('Semua');
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-6">
        <p className="text-sm text-slate-600">Memeriksa sesi admin...</p>
      </div>
    );
  }

  // Login Screen
  if (!ownerUser) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex flex-col justify-center items-center p-5">
        <div className="w-full max-w-md bg-white border border-[#E6DDD0] rounded-2xl p-8 shadow-xs">
          <div className="mb-6">
            <p className="text-xs font-medium uppercase tracking-widest text-[#9F4A54]">
              CRM Internal · Denpasar, Bali
            </p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 mt-1">
              Aulia Dekorin Admin
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">
              Masuk untuk mengelola leads pelanggan, jadwal pemasangan, galeri, dan validasi
              testimoni.
            </p>
          </div>

          <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
            <p className="font-semibold">Mode Pratinjau Lokal (Supabase Connected)</p>
            <p className="leading-relaxed">
              {isSupabaseConfigured
                ? 'Kredensial Supabase aktif. Masuk menggunakan akun Owner terdaftar pada Supabase Auth.'
                : 'Klien @supabase/supabase-js siap terhubung. Pada mode pratinjau lokal, data tersimpan otomatis di browser Anda.'}
            </p>
            {!isSupabaseConfigured && (
              <button
                type="button"
                onClick={() => {
                  setLoginEmail('owner@auliadekorin.id');
                  setLoginPassword('aulia2026');
                  setLoginError(null);
                }}
                className="font-semibold text-[#9F4A54] underline underline-offset-2"
              >
                Isi Kredensial Demo Owner (owner@auliadekorin.id)
              </button>
            )}
          </div>

          <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="admin_email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Owner / Admin
              </label>
              <input
                id="admin_email"
                type="email"
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="owner@auliadekorin.id"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              />
            </div>

            <div>
              <label htmlFor="admin_password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kata Sandi
              </label>
              <input
                id="admin_password"
                type="password"
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
              />
            </div>

            {loginError && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2"
              >
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 transition-colors"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>{loggingIn ? 'Memverifikasi...' : 'Masuk Dashboard CRM'}</span>
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#9F4A54] font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kembali ke Website Publik</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'metrics', label: 'Ringkasan Metrics', icon: LayoutDashboard },
    { id: 'orders', label: 'Data Pelanggan & Pesanan', icon: Users },
    { id: 'calendar', label: 'Kalender Jadwal Pemasangan', icon: CalendarDays },
    { id: 'gallery', label: 'Kelola Galeri Portofolio', icon: Images },
    { id: 'testimonials', label: 'Validasi Testimoni Pelanggan', icon: Star },
    { id: 'complaints', label: 'Manajemen Komplain', icon: Megaphone },
  ];

  const activeNavTitle = navItems.find((item) => item.id === activeSection)?.label ?? 'Dashboard';

  // Reusable 6-column Customers & Orders table renderer
  const renderOrdersTable = () => (
    <div className="space-y-4">
      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, WA, lokasi Bali, atau request..."
            aria-label="Cari data pelanggan"
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter status pesanan"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {(['Semua', ...ORDER_STATUS_OPTIONS] as const).map((status) => {
              const active = statusFilter === status;
              const label = status === 'Semua' ? 'Semua' : getOrderStatusDisplayLabel(status);
              return (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {hasPeriodOrStatusFilter && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </div>

      {/* 6-Column Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loadingData ? (
          <div className="p-8 text-center text-sm text-slate-500">Memuat data pelanggan...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              Tidak ada data pelanggan yang sesuai dengan filter.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" data-testid="orders-table">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  <th className="py-3 px-3">Pelanggan, WA &amp; Repeat Order</th>
                  <th className="py-3 px-3">Waktu Acara &amp; Setup</th>
                  <th className="py-3 px-3">Paket Dekorasi</th>
                  <th className="py-3 px-3">Status Pesanan</th>
                  <th className="py-3 px-3">Catatan Pembayaran</th>
                  <th className="py-3 px-3 text-right">Aksi Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredOrders.map((order) => {
                  const repeatInfo = repeatOrderMap[order.id] ?? {
                    orderNumber: 1,
                    isRepeat: false,
                    badgeLabel: 'Pemesanan ke-1 (Baru)',
                    historyText: '',
                  };
                  return (
                  <tr key={order.id} className="hover:bg-slate-50/80 align-top">
                    {/* Kolom 1: Pelanggan, WA & Repeat Order Tracking */}
                    <td className="py-3.5 px-3 min-w-[215px] max-w-[265px]">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <p className="font-semibold text-slate-900 leading-snug">
                          {order.customer_name}
                        </p>
                        <span className="text-[11px] font-mono-tabular text-slate-400 whitespace-nowrap shrink-0">
                          {order.id}
                        </span>
                      </div>
                      <a
                        href={buildCustomerDirectWhatsAppUrl(order.customer_phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-mono-tabular text-[#9F4A54] hover:underline mt-0.5 whitespace-nowrap"
                      >
                        <span>{order.customer_phone}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>

                      {/* Repeat Order Badge & History */}
                      <div className="mt-2 space-y-1">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold ${
                            repeatInfo.isRepeat
                              ? 'bg-amber-50 text-amber-900 border-amber-300'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {repeatInfo.badgeLabel}
                        </span>
                        {repeatInfo.isRepeat && repeatInfo.historyText && (
                          <p className="text-[11px] font-medium text-[#9F4A54] leading-snug">
                            {repeatInfo.historyText}
                          </p>
                        )}
                      </div>

                      {order.custom_request_notes && (
                        <div className="mt-2 p-2 rounded-lg bg-neutral-50 border border-slate-200 text-[11px] leading-snug text-slate-600">
                          <span className="font-semibold text-slate-700">Catatan Request Khusus: </span>
                          {order.custom_request_notes}
                        </div>
                      )}
                    </td>

                    {/* Kolom 2: Waktu Acara & Setup */}
                    <td className="py-3.5 px-3 min-w-[205px] max-w-[245px]">
                      {(() => {
                        const scheduleInfo = computeSetupScheduleBadge(order);
                        const eventTimeLabel = normalizeClockTime(order.event_time, '15:00');
                        const badgeClass =
                          scheduleInfo.mode === 'H-1'
                            ? 'bg-indigo-50 text-indigo-900 border-indigo-200'
                            : scheduleInfo.mode === 'H-0'
                              ? 'bg-amber-50 text-amber-900 border-amber-300'
                              : 'bg-rose-50 text-rose-900 border-rose-200';
                        return (
                          <div className="space-y-1">
                            <p className="font-mono-tabular text-xs font-semibold text-slate-900">
                              Acara: {formatIndonesianDayDate(order.event_date)} · {eventTimeLabel} WITA
                            </p>
                            <p className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[#9F4A54] font-medium">
                              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>Setup: {scheduleInfo.setupDateTimeLabel}</span>
                            </p>
                            <div>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold leading-snug ${badgeClass}`}
                              >
                                <Hourglass className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>{scheduleInfo.badgeLabel}</span>
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-snug pt-0.5">
                              {order.event_location}
                            </p>
                          </div>
                        );
                      })()}
                    </td>

                    {/* Kolom 3: Paket Dekorasi */}
                    <td className="py-3.5 px-3 text-xs font-medium text-slate-800 max-w-[130px] leading-snug">
                      {order.package_name}
                    </td>

                    {/* Kolom 4: Status Pesanan */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-1 rounded border text-[11px] font-medium ${getOrderStatusBadge(
                          order.order_status
                        )}`}
                      >
                        {getOrderStatusDisplayLabel(order.order_status)}
                      </span>
                    </td>

                    {/* Kolom 5: Catatan Pembayaran */}
                    <td className="py-3.5 px-3 min-w-[165px] max-w-[215px]">
                      <span
                        className={`inline-block px-2 py-0.5 rounded border text-[11px] font-medium whitespace-nowrap ${getPaymentStatusBadge(
                          order.payment_status
                        )}`}
                      >
                        {order.payment_status}
                      </span>
                      {order.payment_notes && (
                        <p className="text-[11px] text-slate-600 mt-1.5 leading-snug">
                          {order.payment_notes}
                        </p>
                      )}
                    </td>

                    {/* Kolom 6: Aksi Admin */}
                    <td className="py-3.5 px-3 text-right min-w-[175px]">
                      <div className="flex flex-col items-end gap-1.5">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingOrder(order);
                              setModalOpen(true);
                            }}
                            aria-label={`Edit '${order.customer_name}'`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          {confirmDeleteOrderId === order.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteOrder(order)}
                                className="px-2 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-semibold hover:bg-rose-700 whitespace-nowrap"
                              >
                                Ya, Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteOrderId(null)}
                                className="px-2 py-1.5 rounded-lg border border-slate-300 text-[11px] text-slate-600"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteOrderId(order.id)}
                              aria-label={`Hapus '${order.customer_name}'`}
                              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>

                        {order.order_status === 'Selesai' && (
                          <div className="inline-flex items-center justify-end gap-1">
                            <a
                              href={buildTestimonialWhatsAppUrl(
                                order.customer_name,
                                order.customer_phone,
                                order.id
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-medium hover:bg-[#9F4A54] whitespace-nowrap shrink-0"
                            >
                              <MessageCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>Minta Testimoni WhatsApp</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyTestimonialLink(order.id)}
                              aria-label={`Salin tautan testimoni ${order.id}`}
                              title={buildTestimonialLink(order.id)}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 shrink-0"
                            >
                              <Copy className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between sticky top-0 z-30">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          aria-label="Buka menu navigasi CRM"
          className="w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700"
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>
        <span className="font-display text-xl font-semibold text-slate-900">Aulia Dekorin CRM</span>
        <button
          type="button"
          onClick={() => {
            setEditingOrder(null);
            setModalOpen(true);
          }}
          aria-label="Tambah Pelanggan Baru"
          className="w-10 h-10 rounded-lg bg-[#9F4A54] text-white flex items-center justify-center"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Dark Slate Sidebar (Slate-900) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-20 h-screen w-72 shrink-0 bg-slate-900 text-slate-100 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
            <div>
              <p className="font-display text-2xl font-semibold text-white leading-none">
                Aulia Dekorin
              </p>
              <p className="text-[11px] text-[#E3C17B] mt-1.5">CRM Internal · Denpasar Bali</p>
            </div>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Tutup sidebar"
              className="lg:hidden text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Menu CRM" className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileSidebarOpen(false);
                    if (typeof window !== 'undefined') {
                      const targetPath = item.id === 'complaints' ? '/admin/complaints' : '/admin';
                      if (window.location.pathname !== targetPath) {
                        window.history.pushState({}, '', targetPath);
                      }
                    }
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs font-medium text-left ${
                    isActive
                      ? 'bg-[#9F4A54] text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </span>
                  {item.id === 'testimonials' && metrics.totalPendingTestimonials > 0 && (
                    <span className="font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-slate-800 text-[#E3C17B] shrink-0">
                      {metrics.totalPendingTestimonials}
                    </span>
                  )}
                  {item.id === 'complaints' && openComplaintsCount > 0 && (
                    <span className="font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200 border border-rose-400/30 shrink-0">
                      {openComplaintsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="px-2 pb-2">
            <p className="text-[11px] text-slate-400">Akun Owner</p>
            <p className="text-xs font-medium text-white truncate">{ownerUser.email}</p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Website Portofolio Publik</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-200 hover:bg-rose-500/20 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 font-mono-tabular">{todayWitaLabel}</p>
            <h1 className="text-xl font-semibold text-slate-900 mt-0.5">{activeNavTitle}</h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingOrder(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#9F4A54] text-white text-xs font-semibold hover:bg-[#873B44] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah Pelanggan Baru</span>
            </button>
          </div>
        </header>

        {/* Feedback Toast */}
        {toastMessage && (
          <div
            role="status"
            className="mx-6 mt-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900 flex items-center justify-between gap-3"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              {toastMessage}
            </span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="Tutup notifikasi"
              className="text-emerald-700 hover:text-emerald-950"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <main className="p-6 space-y-6 flex-1">
          {/* Ringkasan Metrics (Period Filter Dropdowns + 4 Interactive Clickable Cards + Live Filtered Table) */}
          {activeSection === 'metrics' && (
            <div className="space-y-6">
              {/* Filter Periode Waktu (Bulan & Tahun) */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Filter Periode Waktu Pesanan
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Menampilkan statistik metrik &amp; tabel untuk:{' '}
                    <strong className="text-slate-800">
                      {selectedMonth} · {selectedYear}
                    </strong>{' '}
                    ({periodOrders.length} pesanan)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="filter_month"
                      className="text-xs font-semibold text-slate-700 whitespace-nowrap"
                    >
                      Pilih Bulan
                    </label>
                    <select
                      id="filter_month"
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                    >
                      {MONTH_FILTER_OPTIONS.map((month) => (
                        <option key={month} value={month}>
                          {month}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="filter_year"
                      className="text-xs font-semibold text-slate-700 whitespace-nowrap"
                    >
                      Pilih Tahun
                    </label>
                    <select
                      id="filter_year"
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                    >
                      {YEAR_FILTER_OPTIONS.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>

                  {hasPeriodOrStatusFilter && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset Filter</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* Kartu 1 (Kuning): Calon Pelanggan / Leads + Tooltip ? */}
                <div
                  className={`relative rounded-xl border p-5 transition-colors bg-white ${
                    statusFilter === 'Leads'
                      ? 'border-amber-500 ring-2 ring-amber-200'
                      : 'border-amber-200 hover:border-amber-400'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('Leads');
                      }}
                      className="text-left flex-1 focus:outline-none"
                    >
                      <p className="text-xs font-semibold text-amber-800">
                        Calon Pelanggan / Leads (Tanya-tanya)
                      </p>
                      <p
                        data-testid="metric-leads"
                        className="text-3xl font-semibold text-slate-900 mt-2 font-mono-tabular"
                      >
                        {metrics.totalLeads}
                      </p>
                      <p className="text-xs text-slate-500 mt-2">
                        Klik kartu untuk menyaring tabel Leads
                      </p>
                    </button>

                    {/* Tooltip "?" */}
                    <div
                      className="relative shrink-0"
                      onMouseEnter={() => setLeadsTooltipVisible(true)}
                      onMouseLeave={() => setLeadsTooltipVisible(false)}
                    >
                      <button
                        type="button"
                        onFocus={() => setLeadsTooltipVisible(true)}
                        onBlur={() => setLeadsTooltipVisible(false)}
                        onClick={() => setLeadsTooltipVisible((prev) => !prev)}
                        aria-label="Info arti status Leads"
                        className="w-7 h-7 rounded-full border border-amber-300 bg-amber-50 text-amber-800 flex items-center justify-center hover:bg-amber-100"
                      >
                        <HelpCircle className="w-4 h-4" aria-hidden="true" />
                      </button>

                      {leadsTooltipVisible && (
                        <div
                          role="tooltip"
                          className="absolute right-0 top-9 z-30 w-64 p-3 rounded-lg bg-slate-900 text-white text-xs leading-relaxed shadow-lg"
                        >
                          Calon pelanggan yang baru berkonsultasi via WA tetapi belum membayar DP
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Kartu 2 (Hijau): Jadwal Terkunci / Confirmed Order */}
                <button
                  type="button"
                  onClick={() => setStatusFilter('Confirmed Order')}
                  className={`text-left rounded-xl border p-5 transition-colors bg-white ${
                    statusFilter === 'Confirmed Order'
                      ? 'border-emerald-500 ring-2 ring-emerald-200'
                      : 'border-emerald-200 hover:border-emerald-400'
                  }`}
                >
                  <p className="text-xs font-semibold text-emerald-800">
                    Jadwal Terkunci / Confirmed Order (Sudah DP)
                  </p>
                  <p
                    data-testid="metric-confirmed"
                    className="text-3xl font-semibold text-slate-900 mt-2 font-mono-tabular"
                  >
                    {metrics.totalConfirmed}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    Klik kartu untuk menyaring tabel Jadwal Terkunci
                  </p>
                </button>

                {/* Kartu 3 (Biru): Acara Selesai / Siap Follow-Up */}
                <button
                  type="button"
                  onClick={() => setStatusFilter('Selesai')}
                  className={`text-left rounded-xl border p-5 transition-colors bg-white ${
                    statusFilter === 'Selesai'
                      ? 'border-sky-500 ring-2 ring-sky-200'
                      : 'border-sky-200 hover:border-sky-400'
                  }`}
                >
                  <p className="text-xs font-semibold text-sky-800">
                    Acara Selesai / Siap Follow-Up
                  </p>
                  <p
                    data-testid="metric-completed"
                    className="text-3xl font-semibold text-slate-900 mt-2 font-mono-tabular"
                  >
                    {metrics.totalCompleted}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    Klik kartu untuk menyaring acara selesai & kirim WA
                  </p>
                </button>

                {/* Kartu 4 (Ungu): Testimoni Baru / Menunggu Validasi */}
                <button
                  type="button"
                  onClick={() => {
                    setTestimonialFilter('Menunggu Validasi');
                    setActiveSection('testimonials');
                  }}
                  className="text-left rounded-xl border border-purple-200 hover:border-purple-400 p-5 transition-colors bg-white"
                >
                  <p className="text-xs font-semibold text-purple-800">
                    Testimoni Baru / Menunggu Validasi
                  </p>
                  <p
                    data-testid="metric-pending-testimonials"
                    className="text-3xl font-semibold text-slate-900 mt-2 font-mono-tabular"
                  >
                    {metrics.totalPendingTestimonials}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    Klik kartu untuk meninjau ulasan pelanggan masuk
                  </p>
                </button>
              </div>

              {/* Filter indicator & 6-column Table right below the clickable metric cards */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Daftar Pelanggan &amp; Pesanan{' '}
                    {statusFilter !== 'Semua'
                      ? `— Filter: ${getOrderStatusDisplayLabel(statusFilter)}`
                      : `(${filteredOrders.length} Data)`}
                  </h2>
                </div>

                {renderOrdersTable()}
              </div>
            </div>
          )}

          {/* Data Pelanggan & Pesanan */}
          {activeSection === 'orders' && renderOrdersTable()}

          {/* Kalender Jadwal Pemasangan */}
          {activeSection === 'calendar' && (
            <CalendarScheduler
              orders={orders}
              onSelectOrder={(order) => {
                setEditingOrder(order);
                setModalOpen(true);
              }}
            />
          )}

          {/* Kelola Galeri Portofolio */}
          {activeSection === 'gallery' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5">
                <h2 className="text-base font-semibold text-slate-900">
                  Tambah Karya ke Galeri Publik
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Item baru langsung tampil pada katalog portofolio publik Aulia Dekorin.
                </p>

                <form onSubmit={handleAddGallerySubmit} noValidate className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="gal_title"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Judul Foto / Tema Dekorasi *
                    </label>
                    <input
                      id="gal_title"
                      type="text"
                      value={galleryForm.title}
                      onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                      placeholder="Contoh: Pelaminan Taman Mawar Renon"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                    />
                    {galleryErrors.title && (
                      <p className="text-xs text-rose-600 mt-1">{galleryErrors.title}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="gal_category"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Kategori *
                    </label>
                    <select
                      id="gal_category"
                      value={galleryForm.category}
                      onChange={(e) =>
                        setGalleryForm({
                          ...galleryForm,
                          category: e.target.value as GalleryMediaCategory,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                    >
                      {GALLERY_CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Sumber Foto Portofolio *
                    </span>
                    <div
                      role="tablist"
                      aria-label="Sumber gambar galeri"
                      className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-3"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={galleryInputMode === 'upload'}
                        onClick={() => {
                          setGalleryInputMode('upload');
                          setGalleryErrors({});
                        }}
                        className={`py-1.5 px-2 rounded-md text-xs font-medium whitespace-nowrap ${
                          galleryInputMode === 'upload'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Upload File (HP/Drive)
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={galleryInputMode === 'url'}
                        onClick={() => {
                          setGalleryInputMode('url');
                          setGalleryErrors({});
                        }}
                        className={`py-1.5 px-2 rounded-md text-xs font-medium whitespace-nowrap ${
                          galleryInputMode === 'url'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Input URL Gambar
                      </button>
                    </div>

                    {galleryInputMode === 'upload' ? (
                      <div>
                        <label
                          htmlFor="gal_file"
                          className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center cursor-pointer hover:border-[#9F4A54] hover:bg-rose-50/30 transition-colors"
                        >
                          <Upload className="w-5 h-5 text-[#9F4A54]" aria-hidden="true" />
                          <span className="text-xs font-semibold text-slate-800">
                            {selectedGalleryFile
                              ? selectedGalleryFile.name
                              : 'Pilih Foto dari HP atau Drive'}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            JPG, PNG, WEBP (Maks. 5 MB) · Unggah ke Storage &lsquo;gallery&rsquo;
                          </span>
                          <input
                            id="gal_file"
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleGalleryFileChange(e.target.files?.[0] ?? null)
                            }
                            className="sr-only"
                          />
                        </label>

                        {galleryFilePreviewUrl && (
                          <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
                            <img
                              src={galleryFilePreviewUrl}
                              alt="Pratinjau foto unggahan"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        {galleryErrors.media_url && (
                          <p className="text-xs text-rose-600 mt-1.5">{galleryErrors.media_url}</p>
                        )}
                      </div>
                    ) : (
                      <div>
                        <label
                          htmlFor="gal_url"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          URL Gambar / Path Aset *
                        </label>
                        <input
                          id="gal_url"
                          type="text"
                          value={galleryForm.media_url}
                          onChange={(e) =>
                            setGalleryForm({ ...galleryForm, media_url: e.target.value })
                          }
                          placeholder="https://... atau /src/assets/images/..."
                          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#9F4A54]/30 focus:border-[#9F4A54]"
                        />
                        {galleryErrors.media_url && (
                          <p className="text-xs text-rose-600 mt-1">{galleryErrors.media_url}</p>
                        )}

                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {[
                            { label: 'Contoh Taman', item: SEED_GALLERY_MEDIA[0] },
                            { label: 'Contoh Ballroom', item: SEED_GALLERY_MEDIA[1] },
                            { label: 'Contoh Lamaran', item: SEED_GALLERY_MEDIA[2] },
                          ].map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() =>
                                setGalleryForm((prev) => ({
                                  ...prev,
                                  media_url: preset.item.media_url,
                                }))
                              }
                              className="text-[11px] px-2 py-1 rounded border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900"
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={addingGallery}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#9F4A54] text-white text-sm font-semibold hover:bg-[#873B44] disabled:opacity-60 transition-colors"
                  >
                    <ImagePlus className="w-4 h-4" aria-hidden="true" />
                    <span>{addingGallery ? 'Mengunggah & Menyimpan...' : 'Tambahkan ke Galeri'}</span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Daftar Media Portofolio ({gallery.length})
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Kelola foto Dekorasi A, Dekorasi B, Dekorasi C, &amp; Dekorasi Tasyakur yang
                      tampil di website publik.
                    </p>
                  </div>
                </div>

                {gallery.length === 0 ? (
                  <div className="py-12 text-center text-sm text-slate-500">
                    Galeri masih kosong. Tambahkan foto pertama melalui formulir di samping.
                  </div>
                ) : (
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {gallery.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 overflow-hidden flex flex-col bg-white"
                      >
                        <div className="aspect-[4/3] bg-slate-100">
                          <ResilientImage
                            src={item.media_url}
                            alt={item.title}
                            fallbackTitle={item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-3.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">{item.category}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteGallery(item)}
                            aria-label={`Hapus foto '${item.title}'`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-50 transition-colors shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Validasi & Moderasi Testimoni Pelanggan */}
          {activeSection === 'testimonials' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Moderasi Ulasan Pelanggan ({filteredTestimonials.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Hanya testimoni berstatus &ldquo;Testimoni Disetujui (Tampil di Web)&rdquo;
                    yang tampil di Website Portofolio Publik.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="tablist"
                    aria-label="Filter status testimoni"
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
                  >
                    {(['Semua', ...TESTIMONIAL_STATUS_OPTIONS] as const).map((status) => {
                      const active = testimonialFilter === status;
                      const shortLabel =
                        status === 'Semua'
                          ? 'Semua'
                          : status === 'Menunggu Validasi'
                            ? 'Menunggu Validasi'
                            : status === 'Testimoni Disetujui (Tampil di Web)'
                              ? 'Disetujui'
                              : 'Simpan Internal';
                      return (
                        <button
                          key={status}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setTestimonialFilter(status)}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate(`/testimoni?id=${orders[0]?.id ?? 'ORDER-104'}`)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pratinjau Form Pelanggan</span>
                  </button>
                </div>
              </div>

              {filteredTestimonials.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
                  <p className="text-sm text-slate-600">
                    Tidak ada testimoni pada status filter ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTestimonialFilter('Semua')}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Tampilkan Semua Testimoni
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredTestimonials.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-semibold text-slate-900">
                                {item.customer_name}
                              </h3>
                              <span className="text-xs font-mono-tabular text-slate-400">
                                {item.order_id}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">{item.event_label}</p>
                          </div>

                          <span
                            className={`px-2.5 py-1 rounded border text-xs font-medium ${getTestimonialStatusBadge(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                        </div>

                        <div
                          className="flex items-center gap-1 text-amber-500"
                          aria-label={`Rating ${item.rating} dari 5`}
                        >
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className="w-4 h-4"
                              fill={idx < item.rating ? 'currentColor' : 'none'}
                              aria-hidden="true"
                            />
                          ))}
                          <span className="text-xs font-mono-tabular text-slate-600 ml-1">
                            {item.rating}.0 / 5.0
                          </span>
                        </div>

                        <p className="text-sm text-slate-700 leading-relaxed break-words">
                          “{item.review_text}”
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleModerateTestimonial(
                              item,
                              'Testimoni Disetujui (Tampil di Web)'
                            )
                          }
                          disabled={item.status === 'Testimoni Disetujui (Tampil di Web)'}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Disetujui (Tampil di Web)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleModerateTestimonial(
                              item,
                              'Testimoni Ditolak / Simpan Internal'
                            )
                          }
                          disabled={item.status === 'Testimoni Ditolak / Simpan Internal'}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-orange-300 bg-orange-50 text-orange-900 text-xs font-semibold hover:bg-orange-100 disabled:opacity-50 transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Simpan Internal</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Manajemen Komplain Pelanggan (/admin/complaints) */}
          {activeSection === 'complaints' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Antrean Pengaduan &amp; Komplain Pelanggan ({filteredComplaints.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pantau laporan masuk dari halaman komplain publik, hubungi pelanggan via
                    WhatsApp, dan catat penyelesaiannya.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div
                    role="tablist"
                    aria-label="Filter status komplain"
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
                  >
                    {(['Semua', ...COMPLAINT_STATUS_OPTIONS] as const).map((status) => {
                      const active = complaintFilter === status;
                      const label = status === 'Sedang Diproses' ? 'Diproses' : status;
                      return (
                        <button
                          key={status}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setComplaintFilter(status)}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('/komplain')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pratinjau Form Komplain</span>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {loadingData ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    Memuat antrean komplain...
                  </div>
                ) : filteredComplaints.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm text-slate-600">
                      Tidak ada laporan komplain pada status filter ini.
                    </p>
                    <button
                      type="button"
                      onClick={() => setComplaintFilter('Semua')}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Tampilkan Semua Komplain
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table
                      className="w-full text-left border-collapse"
                      data-testid="complaints-table"
                    >
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                          <th className="py-3 px-4">Pelanggan &amp; Order</th>
                          <th className="py-3 px-4">Kategori</th>
                          <th className="py-3 px-4">Detail Keluhan &amp; Bukti</th>
                          <th className="py-3 px-4">Status &amp; Catatan Solusi</th>
                          <th className="py-3 px-4 text-right">Aksi Admin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-sm align-top">
                        {filteredComplaints.map((item) => {
                          const statusBadgeClass =
                            item.status === 'Baru'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : item.status === 'Sedang Diproses'
                                ? 'bg-amber-50 text-amber-900 border-amber-300'
                                : 'bg-emerald-50 text-emerald-900 border-emerald-200';
                          return (
                            <tr key={item.id} className="hover:bg-slate-50/70">
                              <td className="py-3.5 px-4 min-w-[175px]">
                                <p className="font-semibold text-slate-900">
                                  {item.customer_name}
                                </p>
                                <p className="text-xs font-mono-tabular text-slate-600 mt-0.5">
                                  {item.whatsapp_number || '-'}
                                </p>
                                {item.order_id && (
                                  <span className="inline-block mt-1.5 px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono-tabular text-[11px] text-slate-700">
                                    {item.order_id}
                                  </span>
                                )}
                              </td>

                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="inline-block px-2.5 py-1 rounded border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800">
                                  {item.complaint_category}
                                </span>
                              </td>

                              <td className="py-3.5 px-4 min-w-[240px] max-w-md space-y-2">
                                <p className="text-xs text-slate-700 leading-relaxed break-words">
                                  {item.description}
                                </p>
                                {item.evidence_image_url && (
                                  <button
                                    type="button"
                                    onClick={() => setEvidencePreviewUrl(item.evidence_image_url)}
                                    className="inline-flex items-center gap-2 p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-[#9F4A54] transition-colors"
                                  >
                                    <img
                                      src={item.evidence_image_url}
                                      alt={`Bukti komplain ${item.customer_name}`}
                                      className="w-12 h-9 rounded object-cover"
                                    />
                                    <span className="text-[11px] font-medium text-[#9F4A54] pr-1">
                                      Lihat Foto Bukti
                                    </span>
                                  </button>
                                )}
                              </td>

                              <td className="py-3.5 px-4 min-w-[200px] max-w-xs space-y-2">
                                <span
                                  className={`inline-block px-2.5 py-1 rounded border text-xs font-semibold ${statusBadgeClass}`}
                                >
                                  {item.status}
                                </span>
                                {item.admin_notes ? (
                                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-2">
                                    <span className="font-semibold text-slate-800">Solusi: </span>
                                    {item.admin_notes}
                                  </p>
                                ) : (
                                  <p className="text-[11px] text-slate-400">
                                    Belum ada catatan solusi.
                                  </p>
                                )}
                              </td>

                              <td className="py-3.5 px-4 text-right min-w-[180px]">
                                <div className="flex flex-col items-end gap-1.5">
                                  <a
                                    href={buildComplaintWhatsAppUrl(item)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 whitespace-nowrap"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Hubungi WA</span>
                                  </a>

                                  <button
                                    type="button"
                                    onClick={() => setEditingComplaint(item)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Ubah Status &amp; Catatan Solusi</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <CustomerFormModal
        isOpen={modalOpen}
        editingOrder={editingOrder}
        onClose={() => {
          setModalOpen(false);
          setEditingOrder(null);
        }}
        onSubmit={handleSaveCustomer}
      />

      <ComplaintUpdateModal
        complaint={editingComplaint}
        onClose={() => setEditingComplaint(null)}
        onSave={handleSaveComplaintStatus}
      />

      {evidencePreviewUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto bukti komplain"
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
          onClick={() => setEvidencePreviewUrl(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setEvidencePreviewUrl(null)}
              aria-label="Tutup foto bukti"
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-900/80 text-white flex items-center justify-center hover:bg-slate-900"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <img
              src={evidencePreviewUrl}
              alt="Foto bukti keluhan pelanggan"
              className="w-full max-h-[80vh] object-contain bg-slate-950"
            />
          </div>
        </div>
      )}
    </div>
  );
}
