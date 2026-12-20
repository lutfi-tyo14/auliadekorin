export type GalleryCategory =
  | 'Semua'
  | 'Dekorasi A'
  | 'Dekorasi B'
  | 'Dekorasi C'
  | 'Dekorasi Tasyakur';
export type GalleryMediaCategory = Exclude<GalleryCategory, 'Semua'>;

export type OrderStatus = 'Leads' | 'Confirmed Order' | 'Selesai';
export type PaymentStatus = 'Belum DP' | 'DP 50%' | 'Lunas';

export type TestimonialStatus =
  | 'Menunggu Validasi'
  | 'Testimoni Disetujui (Tampil di Web)'
  | 'Testimoni Ditolak / Simpan Internal';

export interface GalleryMediaItem {
  id: string;
  title: string;
  category: GalleryMediaCategory;
  media_url: string;
  media_type: 'image' | 'video';
  created_at?: string;
}

export interface LeadOrderItem {
  id: string;
  customer_name: string;
  customer_phone: string;
  event_date: string; // YYYY-MM-DD
  event_time?: string; // HH:mm WITA
  setup_date?: string; // YYYY-MM-DD
  setup_time?: string; // HH:mm WITA
  event_location: string;
  package_name: string;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  payment_notes: string;
  custom_request_notes: string;
  order_count?: string;
  previous_order_history?: string;
  rating?: number | null;
  testimonial_text?: string | null;
  testimonial_status?: string | null;
  created_at?: string;
}

export interface TestimonialItem {
  id: string;
  order_id: string;
  customer_name: string;
  event_label: string;
  rating: number; // 1 - 5
  review_text: string;
  status: TestimonialStatus;
  created_at: string;
}

export interface PackageTier {
  id: string;
  name: string;
  audience: string;
  priceLabel: string;
  priceEstimateNumeric: number;
  highlight?: boolean;
  summary: string;
  features: string[];
}

export const BUSINESS_WHATSAPP_NUMBER = '6281237042471';
export const PUBLIC_TESTIMONIAL_BASE_URL = 'https://auliadekorin.id/testimoni';
export const SETUP_TARGET_LABEL = 'Selesai H-3 Jam Sebelum Acara';

export const DECORATION_PACKAGES: PackageTier[] = [
  {
    id: 'dekorasi-a',
    name: 'Dekorasi A',
    audience: 'Dekorasi A',
    priceLabel: 'IDR 900.000',
    priceEstimateNumeric: 900000,
    summary:
      'Dekorasi ± 3m dengan 2 kursi tiffany, karpet permadani, lighting & standing flowers, serta free request warna bunga.',
    features: [
      'Dekorasi ± 3m (artificial flowers)',
      '2 kursi tiffany',
      'Karpet permadani',
      'Lighting & standing flowers',
      'Free request warna bunga (selama persediaan ada)',
    ],
  },
  {
    id: 'dekorasi-b',
    name: 'Dekorasi B',
    audience: 'Dekorasi B',
    priceLabel: 'IDR 1.750.000',
    priceEstimateNumeric: 1750000,
    summary:
      'Dekorasi ± 3m dengan pilihan 2 kursi tiffany / sofa pelaminan, karpet & lighting, serta standing flowers.',
    features: [
      'Dekorasi ± 3m (artificial flowers)',
      '2 kursi tiffany / sofa pelaminan',
      'Karpet & lighting',
      'Standing flowers',
      'Free request warna bunga (selama persediaan ada)',
    ],
  },
  {
    id: 'dekorasi-c',
    name: 'Dekorasi C',
    audience: 'Populer',
    priceLabel: 'IDR 2.500.000',
    priceEstimateNumeric: 2500000,
    highlight: true,
    summary:
      'Dekorasi ± 3m dengan 2 kursi tiffany, karpet permadani & lighting, serta standing seserahan 4 pcs.',
    features: [
      'Dekorasi ± 3m (artificial flowers)',
      '2 kursi tiffany',
      'Karpet permadani & lighting',
      'Standing seserahan 4 pcs',
      'Free request warna bunga (selama persediaan ada)',
    ],
  },
  {
    id: 'dekorasi-tasyakur',
    name: 'Dekorasi Tasyakur',
    audience: 'Dekorasi Tasyakur',
    priceLabel: 'IDR 2.800.000',
    priceEstimateNumeric: 2800000,
    summary:
      'Dekorasi ± 3m dengan welcome sign mirror & board, pilihan karpet permadani/rumput sintetis, dan free ongkir radius 4 km.',
    features: [
      'Dekorasi ± 3m (artificial flowers)',
      '2 kursi tiffany',
      'Karpet permadani / rumput sintetis & lighting',
      'Welcome sign mirror & board',
      'Free request warna bunga (selama persediaan ada)',
      'Free ongkir (radius 4 km)',
    ],
  },
];

export const ORDER_STATUS_OPTIONS: OrderStatus[] = ['Leads', 'Confirmed Order', 'Selesai'];
export const PAYMENT_STATUS_OPTIONS: PaymentStatus[] = ['Belum DP', 'DP 50%', 'Lunas'];
export const GALLERY_CATEGORY_OPTIONS: GalleryMediaCategory[] = [
  'Dekorasi A',
  'Dekorasi B',
  'Dekorasi C',
  'Dekorasi Tasyakur',
];

export function normalizeGalleryCategory(raw?: string | null): GalleryMediaCategory {
  const value = (raw ?? '').trim();
  if (value === 'Dekorasi A' || value === 'Paket Silver Engagement' || value === 'Lamaran') {
    return 'Dekorasi A';
  }
  if (value === 'Dekorasi B' || value === 'Paket Gold Marriage' || value === 'Pernikahan') {
    return 'Dekorasi B';
  }
  if (value === 'Dekorasi C' || value === 'Paket Platinum Luxury') {
    return 'Dekorasi C';
  }
  if (value === 'Dekorasi Tasyakur') {
    return 'Dekorasi Tasyakur';
  }
  return 'Dekorasi A';
}
export const TESTIMONIAL_STATUS_OPTIONS: TestimonialStatus[] = [
  'Menunggu Validasi',
  'Testimoni Disetujui (Tampil di Web)',
  'Testimoni Ditolak / Simpan Internal',
];
export const MONTH_FILTER_OPTIONS = [
  'Semua Bulan',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;
export const YEAR_FILTER_OPTIONS = ['Semua Tahun', '2025', '2026', '2027'] as const;

export function getOrderStatusDisplayLabel(status: OrderStatus): string {
  if (status === 'Leads') return 'Calon Pelanggan';
  if (status === 'Confirmed Order') return 'Jadwal Terkunci';
  return 'Acara Selesai';
}

export type DbOrderStatus =
  | 'Leads / Tanya-tanya'
  | 'Confirmed Order / Jadwal Terkunci'
  | 'Acara Selesai';

export type DbTestimonialStatus = 'Menunggu Validasi' | 'Disetujui' | 'Simpan Internal';

export function toDbOrderStatus(status: OrderStatus): DbOrderStatus {
  if (status === 'Leads') return 'Leads / Tanya-tanya';
  if (status === 'Confirmed Order') return 'Confirmed Order / Jadwal Terkunci';
  return 'Acara Selesai';
}

export function fromDbOrderStatus(rawStatus: string | null | undefined): OrderStatus {
  const s = (rawStatus ?? '').toLowerCase();
  if (s.includes('confirmed') || s.includes('terkunci')) return 'Confirmed Order';
  if (s.includes('selesai')) return 'Selesai';
  return 'Leads';
}

export function toDbTestimonialStatus(status: TestimonialStatus): DbTestimonialStatus {
  if (status === 'Testimoni Disetujui (Tampil di Web)') return 'Disetujui';
  if (status === 'Testimoni Ditolak / Simpan Internal') return 'Simpan Internal';
  return 'Menunggu Validasi';
}

export function fromDbTestimonialStatus(
  rawStatus: string | null | undefined
): TestimonialStatus {
  const s = (rawStatus ?? '').toLowerCase();
  if (s.includes('disetujui')) return 'Testimoni Disetujui (Tampil di Web)';
  if (s.includes('internal') || s.includes('ditolak')) {
    return 'Testimoni Ditolak / Simpan Internal';
  }
  return 'Menunggu Validasi';
}

export function filterGalleryItems(
  items: GalleryMediaItem[],
  category: GalleryCategory
): GalleryMediaItem[] {
  if (category === 'Semua') {
    return items;
  }
  return items.filter((item) => item.category === category);
}

export function resolvePackagePreviewImage(
  items: GalleryMediaItem[],
  category: GalleryMediaCategory,
  fallbackUrl: string
): string {
  const match = items.find(
    (item) => item.category === category && Boolean(item.media_url?.trim())
  );
  return match?.media_url.trim() || fallbackUrl;
}

export const GALLERY_PAGE_SIZE = 6;

export interface GalleryPaginationState {
  visibleCount: number;
  hasMore: boolean;
  canCollapse: boolean;
  remainingCount: number;
}

export function computeGalleryPagination(
  totalCount: number,
  visibleCount: number,
  pageSize: number = GALLERY_PAGE_SIZE
): GalleryPaginationState {
  const safeTotal = Math.max(0, totalCount);
  const safeVisible = Math.min(safeTotal, Math.max(pageSize, visibleCount));
  const hasMore = safeTotal > safeVisible;
  const canCollapse = safeTotal > pageSize && !hasMore;
  return {
    visibleCount: safeVisible,
    hasMore,
    canCollapse,
    remainingCount: Math.max(0, safeTotal - safeVisible),
  };
}

export interface CrmMetricsSummary {
  totalLeads: number;
  totalConfirmed: number;
  totalCompleted: number;
  totalPendingTestimonials: number;
  totalAll: number;
}

export function computeCrmMetrics(
  orders: LeadOrderItem[],
  testimonials: TestimonialItem[] = []
): CrmMetricsSummary {
  let totalLeads = 0;
  let totalConfirmed = 0;
  let totalCompleted = 0;

  for (const order of orders) {
    if (order.order_status === 'Leads') {
      totalLeads += 1;
    } else if (order.order_status === 'Confirmed Order') {
      totalConfirmed += 1;
    } else if (order.order_status === 'Selesai') {
      totalCompleted += 1;
    }
  }

  const totalPendingTestimonials = testimonials.filter(
    (item) => item.status === 'Menunggu Validasi'
  ).length;

  return {
    totalLeads,
    totalConfirmed,
    totalCompleted,
    totalPendingTestimonials,
    totalAll: orders.length,
  };
}

export function normalizeWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) {
    return BUSINESS_WHATSAPP_NUMBER;
  }
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function buildPackageWhatsAppUrl(
  packageName: string,
  businessPhone: string = BUSINESS_WHATSAPP_NUMBER
): string {
  const message = `Halo Aulia Dekorin, saya tertarik dengan ${packageName}`;
  return `https://wa.me/${normalizeWhatsAppNumber(businessPhone)}?text=${encodeURIComponent(message)}`;
}

export function buildConsultationWhatsAppUrl(
  businessPhone: string = BUSINESS_WHATSAPP_NUMBER
): string {
  const message =
    'Halo Aulia Dekorin, saya ingin konsultasi jadwal dan konsep dekorasi acara saya.';
  return `https://wa.me/${normalizeWhatsAppNumber(businessPhone)}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerDirectWhatsAppUrl(customerPhone: string): string {
  return `https://wa.me/${normalizeWhatsAppNumber(customerPhone)}`;
}

export function buildTestimonialLink(orderId: string, baseUrl?: string): string {
  const resolvedBase =
    baseUrl?.trim() ||
    (typeof window !== 'undefined' && window.location?.origin
      ? `${window.location.origin}/testimoni`
      : PUBLIC_TESTIMONIAL_BASE_URL);
  const normalizedBase = resolvedBase.replace(/\/+$/, '');
  return `${normalizedBase}?id=${encodeURIComponent(orderId)}`;
}

export function buildTestimonialWhatsAppUrl(
  customerName: string,
  customerPhone: string,
  orderId: string = 'ORDER-123',
  baseUrl?: string
): string {
  const cleanName = customerName.trim() || 'Pelanggan';
  const normalizedPhone = normalizeWhatsAppNumber(customerPhone);
  const testimonialUrl = buildTestimonialLink(orderId, baseUrl);
  const message = `Halo Kak ${cleanName}, terima kasih telah mempercayakan dekorasi acara sakral kepada Aulia Dekorin. Tanpa perlu login, boleh bantu berikan ulasan bintang 1-5 serta ucapan kesan acara melalui tautan berikut: ${testimonialUrl}`;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

export interface CustomerFormInput {
  customer_name: string;
  customer_phone: string;
  event_date: string;
  event_time?: string;
  setup_date?: string;
  setup_time?: string;
  event_location: string;
  package_name: string;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  payment_notes: string;
  custom_request_notes: string;
}

export type ValidationErrors<T> = Partial<Record<keyof T, string>>;

export function validateCustomerForm(
  input: CustomerFormInput
): ValidationErrors<CustomerFormInput> {
  const errors: ValidationErrors<CustomerFormInput> = {};

  if (!input.customer_name.trim()) {
    errors.customer_name = 'Nama pelanggan wajib diisi.';
  }
  const phoneDigits = input.customer_phone.replace(/\D/g, '');
  if (!phoneDigits || phoneDigits.length < 9) {
    errors.customer_phone = 'Nomor WhatsApp minimal 9 digit angka.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.event_date)) {
    errors.event_date = 'Tanggal acara wajib diisi dengan format YYYY-MM-DD.';
  }
  if (input.setup_date && !/^\d{4}-\d{2}-\d{2}$/.test(input.setup_date)) {
    errors.setup_date = 'Tanggal pemasangan harus berformat YYYY-MM-DD.';
  }
  if (
    /^\d{4}-\d{2}-\d{2}$/.test(input.event_date) &&
    input.setup_date &&
    /^\d{4}-\d{2}-\d{2}$/.test(input.setup_date)
  ) {
    const evTime = normalizeClockTime(input.event_time, '15:00');
    const suTime = normalizeClockTime(input.setup_time, '08:00');
    const evMs = toUtcDateTimeMs(input.event_date, evTime);
    const suMs = toUtcDateTimeMs(input.setup_date, suTime);
    if (suMs > evMs) {
      errors.setup_date = 'Waktu pemasangan tidak boleh lebih lambat dari waktu acara.';
    }
  }
  if (!input.event_location.trim()) {
    errors.event_location = 'Lokasi acara wajib diisi.';
  }
  if (!input.package_name.trim()) {
    errors.package_name = 'Paket dekorasi wajib dipilih.';
  }

  return errors;
}

export interface GalleryFormInput {
  title: string;
  category: GalleryMediaCategory;
  media_url: string;
}

export function validateGalleryForm(
  input: GalleryFormInput
): ValidationErrors<GalleryFormInput> {
  const errors: ValidationErrors<GalleryFormInput> = {};

  if (!input.title.trim()) {
    errors.title = 'Judul karya wajib diisi.';
  }
  if (!GALLERY_CATEGORY_OPTIONS.includes(input.category)) {
    errors.category = 'Pilih kategori yang valid.';
  }
  const trimmedUrl = input.media_url.trim();
  const isValidPathOrUrl =
    trimmedUrl.startsWith('/') ||
    trimmedUrl.startsWith('https://') ||
    trimmedUrl.startsWith('http://');
  if (!trimmedUrl || !isValidPathOrUrl) {
    errors.media_url =
      'Masukkan URL gambar atau path lokal yang valid (diawali https:// atau /).';
  }

  return errors;
}

export interface PublicTestimonialFormInput {
  customer_name: string;
  event_label: string;
  rating: number;
  review_text: string;
}

export function validatePublicTestimonialForm(
  input: PublicTestimonialFormInput
): ValidationErrors<PublicTestimonialFormInput> {
  const errors: ValidationErrors<PublicTestimonialFormInput> = {};
  if (!input.customer_name.trim()) {
    errors.customer_name = 'Nama pasangan/pelanggan wajib diisi.';
  }
  if (input.rating < 1 || input.rating > 5) {
    errors.rating = 'Pilih rating bintang 1 sampai 5.';
  }
  if (input.review_text.trim().length < 10) {
    errors.review_text = 'Tuliskan ulasan minimal 10 karakter.';
  }
  return errors;
}

export function filterAndSearchOrders(
  orders: LeadOrderItem[],
  searchQuery: string,
  statusFilter: OrderStatus | 'Semua'
): LeadOrderItem[] {
  const query = searchQuery.trim().toLowerCase();
  return orders.filter((order) => {
    const matchesStatus = statusFilter === 'Semua' || order.order_status === statusFilter;
    if (!matchesStatus) {
      return false;
    }
    if (!query) {
      return true;
    }
    return (
      order.customer_name.toLowerCase().includes(query) ||
      order.customer_phone.toLowerCase().includes(query) ||
      order.event_location.toLowerCase().includes(query) ||
      order.package_name.toLowerCase().includes(query) ||
      order.custom_request_notes.toLowerCase().includes(query)
    );
  });
}

export function filterTestimonialsByStatus(
  testimonials: TestimonialItem[],
  statusFilter: TestimonialStatus | 'Semua'
): TestimonialItem[] {
  if (statusFilter === 'Semua') {
    return testimonials;
  }
  return testimonials.filter((item) => item.status === statusFilter);
}

export function getPublicApprovedTestimonials(
  testimonials: TestimonialItem[]
): TestimonialItem[] {
  return testimonials.filter(
    (item) => item.status === 'Testimoni Disetujui (Tampil di Web)'
  );
}

export interface CalendarDayCell {
  isoDate: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  orders: LeadOrderItem[];
  hasScheduleConflict: boolean;
}

function padTwo(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

export function buildCalendarMonthGrid(
  year: number,
  monthZeroIndexed: number,
  orders: LeadOrderItem[]
): CalendarDayCell[] {
  const ordersByDate = new Map<string, LeadOrderItem[]>();
  for (const order of orders) {
    const existing = ordersByDate.get(order.event_date) ?? [];
    existing.push(order);
    ordersByDate.set(order.event_date, existing);
  }

  const firstDayOfMonth = new Date(year, monthZeroIndexed, 1);
  const jsWeekday = firstDayOfMonth.getDay();
  const mondayOffset = (jsWeekday + 6) % 7;
  const daysInMonth = new Date(year, monthZeroIndexed + 1, 0).getDate();
  const totalCells = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const cellDate = new Date(year, monthZeroIndexed, 1 - mondayOffset + i);
    const cellYear = cellDate.getFullYear();
    const cellMonth = cellDate.getMonth();
    const cellDay = cellDate.getDate();
    const isoDate = `${cellYear}-${padTwo(cellMonth + 1)}-${padTwo(cellDay)}`;
    const dayOrders = ordersByDate.get(isoDate) ?? [];

    cells.push({
      isoDate,
      dayNumber: cellDay,
      isCurrentMonth: cellYear === year && cellMonth === monthZeroIndexed,
      orders: dayOrders,
      hasScheduleConflict: dayOrders.length > 1,
    });
  }

  return cells;
}

export function formatIndonesianDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate;
  }
  const [y, m, d] = isoDate.split('-').map(Number);
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  return `${d} ${months[m - 1] ?? m} ${y}`;
}

export function formatTodayWita(date: Date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Makassar',
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
    return `${formatted} · WITA`;
  } catch {
    return 'Hari Ini · WITA';
  }
}

export function normalizeSupabaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) {
    return '';
  }
  return trimmed.replace(/\/(rest|auth|storage|functions)\/v1.*$/i, '').replace(/\/+$/, '');
}

export function formatIndonesianDayDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate;
  }
  const [y, m, d] = isoDate.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  const weekdays = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const dayName = weekdays[utcDate.getUTCDay()] ?? '';
  return `${dayName}, ${formatIndonesianDate(isoDate)}`;
}

export function normalizeClockTime(rawTime: string | undefined, fallback: string): string {
  const cleaned = rawTime?.trim() ?? '';
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(cleaned) ? cleaned : fallback;
}

function toUtcDateTimeMs(isoDate: string, hhmm: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  const [hh, mm] = hhmm.split(':').map(Number);
  return Date.UTC(y, m - 1, d, hh, mm);
}

function toUtcDayMs(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function formatIndonesianShortDayMonth(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate;
  }
  const [, m, d] = isoDate.split('-').map(Number);
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  return `${d} ${months[m - 1] ?? m}`;
}

export interface SetupScheduleBadgeInfo {
  mode: 'H-1' | 'H-0' | 'invalid';
  dayDiff: number;
  hoursBeforeEvent: number;
  badgeLabel: string;
  eventDateTimeLabel: string;
  setupDateTimeLabel: string;
  setupShortLabel: string;
}

export function computeSetupScheduleBadge(input: {
  event_date: string;
  event_time?: string;
  setup_date?: string;
  setup_time?: string;
}): SetupScheduleBadgeInfo {
  const eventDate = /^\d{4}-\d{2}-\d{2}$/.test(input.event_date)
    ? input.event_date
    : '2026-12-15';
  const eventTime = normalizeClockTime(input.event_time, '15:00');
  const setupDate =
    input.setup_date && /^\d{4}-\d{2}-\d{2}$/.test(input.setup_date)
      ? input.setup_date
      : eventDate;
  const setupTime = normalizeClockTime(input.setup_time, '08:00');

  const dayDiff = Math.round((toUtcDayMs(eventDate) - toUtcDayMs(setupDate)) / 86_400_000);
  const hoursBeforeEvent =
    (toUtcDateTimeMs(eventDate, eventTime) - toUtcDateTimeMs(setupDate, setupTime)) / 3_600_000;

  const eventDateTimeLabel = `${formatIndonesianDate(eventDate)}, ${eventTime} WITA`;
  const setupDateTimeLabel = `${formatIndonesianDate(setupDate)}, ${setupTime} WITA`;
  const setupShortLabel = `${formatIndonesianShortDayMonth(setupDate)}, ${setupTime} WITA`;

  if (dayDiff >= 1) {
    const [setupHour] = setupTime.split(':').map(Number);
    let badgeLabel: string;
    if (dayDiff === 1) {
      if (setupHour >= 17) {
        badgeLabel = `Pemasangan H-1 Malam (${setupShortLabel})`;
      } else if (setupHour >= 12) {
        badgeLabel = `Pemasangan H-1 Sore (${setupShortLabel})`;
      } else {
        badgeLabel = `Pemasangan H-1 (${setupShortLabel})`;
      }
    } else {
      badgeLabel = `Pemasangan H-${dayDiff} (${setupShortLabel})`;
    }

    return {
      mode: 'H-1',
      dayDiff,
      hoursBeforeEvent,
      badgeLabel,
      eventDateTimeLabel,
      setupDateTimeLabel,
      setupShortLabel,
    };
  }

  if (dayDiff === 0 && hoursBeforeEvent > 0) {
    const isWholeHour = Math.abs(hoursBeforeEvent - Math.round(hoursBeforeEvent)) < 0.01;
    const hourText = isWholeHour
      ? `${Math.round(hoursBeforeEvent)} Jam`
      : `${Number(hoursBeforeEvent.toFixed(1)).toString().replace('.', ',')} Jam`;
    return {
      mode: 'H-0',
      dayDiff: 0,
      hoursBeforeEvent,
      badgeLabel: `Pemasangan H-0 (${hourText} Sebelum Acara)`,
      eventDateTimeLabel,
      setupDateTimeLabel,
      setupShortLabel,
    };
  }

  return {
    mode: 'invalid',
    dayDiff,
    hoursBeforeEvent,
    badgeLabel:
      dayDiff < 0
        ? 'Tanggal Pemasangan Setelah Acara'
        : 'Jam Pemasangan Melewati Jam Acara',
    eventDateTimeLabel,
    setupDateTimeLabel,
    setupShortLabel,
  };
}

export function formatSetupTimeWita(setupTime?: string): string {
  const cleaned = setupTime?.trim() ?? '';
  const validTime = /^\d{2}:\d{2}$/.test(cleaned) ? cleaned : '09:00';
  return `Pemasangan: ${validTime} WITA`;
}

export interface FieldTargetEstimate {
  setupTime: string;
  setupTimeLabel: string;
  prepHours: number;
  estimatedFinishWita: string;
  targetRuleLabel: string;
  shortTargetLabel: string;
}

export function computeFieldTargetEstimate(
  setupTime?: string,
  packageName?: string
): FieldTargetEstimate {
  const cleaned = setupTime?.trim() ?? '';
  const validTime = /^([01]\d|2[0-3]):([0-5]\d)$/.test(cleaned) ? cleaned : '09:00';
  const [hoursStr, minutesStr] = validTime.split(':');
  const startHours = Number(hoursStr);
  const startMinutes = Number(minutesStr);

  const lowerPkg = (packageName ?? '').toLowerCase();
  const prepHours =
    lowerPkg.includes('tasyakur') || lowerPkg.includes('dekorasi c') || lowerPkg.includes('platinum')
      ? 3
      : lowerPkg.includes('dekorasi a') || lowerPkg.includes('silver')
        ? 2
        : 3;

  const totalEndMinutes = (startHours * 60 + startMinutes + prepHours * 60) % (24 * 60);
  const endHour = Math.floor(totalEndMinutes / 60);
  const endMinute = totalEndMinutes % 60;
  const estimatedFinishWita = `${padTwo(endHour)}:${padTwo(endMinute)} WITA`;

  return {
    setupTime: validTime,
    setupTimeLabel: `${validTime} WITA`,
    prepHours,
    estimatedFinishWita,
    targetRuleLabel: SETUP_TARGET_LABEL,
    shortTargetLabel: 'Selesai H-3 Jam',
  };
}

export function buildSafeStorageFileName(originalName: string, timestamp: number = Date.now()): string {
  const trimmed = originalName.trim().toLowerCase();
  const dotIdx = trimmed.lastIndexOf('.');
  const rawExt = dotIdx > -1 ? trimmed.slice(dotIdx + 1).replace(/[^a-z0-9]/g, '') : '';
  const ext = rawExt || 'jpg';
  const rawBase = dotIdx > -1 ? trimmed.slice(0, dotIdx) : trimmed;
  const safeBase = rawBase.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'dekorasi';
  return `gallery-${timestamp}-${safeBase}.${ext}`;
}

export function filterOrdersByPeriod(
  orders: LeadOrderItem[],
  monthFilter: string,
  yearFilter: string
): LeadOrderItem[] {
  const monthIdx = (MONTH_FILTER_OPTIONS as readonly string[]).indexOf(monthFilter);
  const filterByMonth = monthFilter !== 'Semua Bulan' && monthIdx >= 1;
  const filterByYear = yearFilter !== 'Semua Tahun';

  if (!filterByMonth && !filterByYear) {
    return orders;
  }

  return orders.filter((order) => {
    const match = /^(\d{4})-(\d{2})-\d{2}$/.exec(order.event_date);
    if (!match) {
      return false;
    }
    const [, year, month] = match;
    if (filterByYear && year !== yearFilter) {
      return false;
    }
    if (filterByMonth && Number(month) !== monthIdx) {
      return false;
    }
    return true;
  });
}

export function filterTestimonialsByPeriod(
  testimonials: TestimonialItem[],
  allOrders: LeadOrderItem[],
  monthFilter: string,
  yearFilter: string
): TestimonialItem[] {
  const monthIdx = (MONTH_FILTER_OPTIONS as readonly string[]).indexOf(monthFilter);
  const filterByMonth = monthFilter !== 'Semua Bulan' && monthIdx >= 1;
  const filterByYear = yearFilter !== 'Semua Tahun';

  if (!filterByMonth && !filterByYear) {
    return testimonials;
  }

  const periodOrderIds = new Set(
    filterOrdersByPeriod(allOrders, monthFilter, yearFilter).map((o) => o.id)
  );

  return testimonials.filter((item) => {
    if (item.order_id && periodOrderIds.has(item.order_id)) {
      return true;
    }
    const createdMatch = /^(\d{4})-(\d{2})-\d{2}/.exec(item.created_at);
    if (!createdMatch) {
      return false;
    }
    const [, year, month] = createdMatch;
    if (filterByYear && year !== yearFilter) {
      return false;
    }
    if (filterByMonth && Number(month) !== monthIdx) {
      return false;
    }
    return true;
  });
}

export interface RepeatOrderInfo {
  orderNumber: number;
  isRepeat: boolean;
  badgeLabel: string;
  historyText: string;
}

function inferEventSummaryType(packageName: string): string {
  const trimmed = packageName.trim();
  return trimmed || 'Dekorasi A';
}

export function formatIndonesianMonthYear(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate;
  }
  const [y, m] = isoDate.split('-').map(Number);
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  return `${months[m - 1] ?? m} ${y}`;
}

export function computeRepeatOrderMap(
  orders: LeadOrderItem[]
): Record<string, RepeatOrderInfo> {
  const grouped = new Map<string, LeadOrderItem[]>();

  for (const order of orders) {
    const digits = order.customer_phone.replace(/\D/g, '');
    const key = digits
      ? normalizeWhatsAppNumber(order.customer_phone)
      : order.customer_name.trim().toLowerCase();
    const list = grouped.get(key) ?? [];
    list.push(order);
    grouped.set(key, list);
  }

  const result: Record<string, RepeatOrderInfo> = {};

  for (const group of grouped.values()) {
    const sorted = [...group].sort((a, b) => {
      const dateCmp = a.event_date.localeCompare(b.event_date);
      return dateCmp !== 0 ? dateCmp : a.id.localeCompare(b.id);
    });

    sorted.forEach((order, idx) => {
      const orderNumber = idx + 1;
      if (orderNumber === 1) {
        result[order.id] = {
          orderNumber: 1,
          isRepeat: false,
          badgeLabel: 'Pemesanan ke-1 (Baru)',
          historyText: '',
        };
      } else {
        const previousSummaries = sorted
          .slice(0, idx)
          .map(
            (prev) =>
              `${inferEventSummaryType(prev.package_name)} (${formatIndonesianMonthYear(
                prev.event_date
              )})`
          )
          .join(', ');
        result[order.id] = {
          orderNumber,
          isRepeat: true,
          badgeLabel: `Pemesanan ke-${orderNumber} (Repeat Order / Pelanggan Setia)`,
          historyText: `Riwayat: ${previousSummaries}`,
        };
      }
    });
  }

  return result;
}

export type ComplaintCategory =
  | 'Warna/Konsep'
  | 'Bunga/Properti'
  | 'Keterlambatan'
  | 'Pelayanan Tim';

export type ComplaintStatus = 'Baru' | 'Sedang Diproses' | 'Selesai';

export interface CustomerComplaintItem {
  id: string;
  order_id: string;
  customer_name: string;
  whatsapp_number: string;
  complaint_category: ComplaintCategory;
  description: string;
  evidence_image_url: string;
  status: ComplaintStatus;
  admin_notes: string;
  created_at: string;
}

export interface PublicComplaintFormInput {
  contact_or_order: string;
  customer_name: string;
  whatsapp_number: string;
  order_id: string;
  complaint_category: ComplaintCategory;
  description: string;
  evidence_image_url: string;
}

export const COMPLAINT_CATEGORY_OPTIONS: ComplaintCategory[] = [
  'Warna/Konsep',
  'Bunga/Properti',
  'Keterlambatan',
  'Pelayanan Tim',
];

export const COMPLAINT_STATUS_OPTIONS: ComplaintStatus[] = [
  'Baru',
  'Sedang Diproses',
  'Selesai',
];

export function normalizeComplaintCategory(raw?: string | null): ComplaintCategory {
  const val = (raw ?? '').trim();
  if (COMPLAINT_CATEGORY_OPTIONS.includes(val as ComplaintCategory)) {
    return val as ComplaintCategory;
  }
  return 'Pelayanan Tim';
}

export function normalizeComplaintStatus(raw?: string | null): ComplaintStatus {
  const val = (raw ?? '').trim();
  if (val === 'Sedang Diproses' || val === 'Diproses') {
    return 'Sedang Diproses';
  }
  if (val === 'Selesai') {
    return 'Selesai';
  }
  return 'Baru';
}

export function validatePublicComplaintForm(
  input: PublicComplaintFormInput
): ValidationErrors<PublicComplaintFormInput> {
  const errors: ValidationErrors<PublicComplaintFormInput> = {};
  const waDigits = input.whatsapp_number.replace(/\D/g, '');
  const hasOrderOrWaInput =
    input.contact_or_order.trim().length > 0 ||
    waDigits.length >= 9 ||
    input.order_id.trim().length > 0;

  if (!hasOrderOrWaInput) {
    errors.contact_or_order = 'Masukkan Nomor WhatsApp atau ID Pesanan Anda.';
  }
  if (!waDigits || waDigits.length < 9) {
    errors.whatsapp_number = 'Nomor WhatsApp aktif wajib diisi (minimal 9 digit) agar tim kami dapat menghubungi Anda.';
  }
  if (!input.customer_name.trim()) {
    errors.customer_name = 'Nama pelanggan atau pasangan wajib diisi.';
  }
  if (!COMPLAINT_CATEGORY_OPTIONS.includes(input.complaint_category)) {
    errors.complaint_category = 'Pilih kategori komplain yang sesuai.';
  }
  if (input.description.trim().length < 10) {
    errors.description = 'Jelaskan detail keluhan minimal 10 karakter agar tim kami dapat menindaklanjuti.';
  }
  return errors;
}

export function filterComplaintsByStatus(
  complaints: CustomerComplaintItem[],
  statusFilter: ComplaintStatus | 'Semua'
): CustomerComplaintItem[] {
  if (statusFilter === 'Semua') {
    return complaints;
  }
  return complaints.filter((item) => item.status === statusFilter);
}

export function buildComplaintWhatsAppUrl(
  complaint: Pick<
    CustomerComplaintItem,
    'customer_name' | 'whatsapp_number' | 'order_id' | 'complaint_category'
  >
): string {
  const phone = normalizeWhatsAppNumber(complaint.whatsapp_number || BUSINESS_WHATSAPP_NUMBER);
  const name = complaint.customer_name.trim() || 'Kak';
  const orderRef = complaint.order_id.trim()
    ? ` untuk pesanan ${complaint.order_id.trim()}`
    : '';
  const text = `Halo Kak ${name}, kami dari Tim Layanan Pelanggan Aulia Dekorin menindaklanjuti pengaduan terkait "${complaint.complaint_category}"${orderRef}. Mohon info detail tambahannya agar dapat segera kami bantu selesaikan ya.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}




