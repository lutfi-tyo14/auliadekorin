import type { Session } from '@supabase/supabase-js';
import {
  buildSafeStorageFileName,
  computeRepeatOrderMap,
  fromDbOrderStatus,
  fromDbTestimonialStatus,
  normalizeComplaintCategory,
  normalizeComplaintStatus,
  normalizeGalleryCategory,
  normalizeWhatsAppNumber,
  toDbOrderStatus,
  toDbTestimonialStatus,
  type ComplaintStatus,
  type CustomerComplaintItem,
  type CustomerFormInput,
  type GalleryFormInput,
  type GalleryMediaItem,
  type LeadOrderItem,
  type PaymentStatus,
  type PublicComplaintFormInput,
  type PublicTestimonialFormInput,
  type TestimonialItem,
  type TestimonialStatus,
} from '../utils/crmLogic';
import { isSupabaseConfigured, supabase } from './supabaseClient';

export { isSupabaseConfigured, supabase };

const GALLERY_STORAGE_KEY = 'aulia_dekorin_gallery_v3';
const ORDERS_STORAGE_KEY = 'aulia_dekorin_orders_v6';
const TESTIMONIALS_STORAGE_KEY = 'aulia_dekorin_testimonials_v2';
const COMPLAINTS_STORAGE_KEY = 'aulia_dekorin_complaints_v1';
const DEMO_AUTH_STORAGE_KEY = 'aulia_dekorin_demo_auth_v1';
const SCHEDULE_META_STORAGE_KEY = 'aulia_dekorin_schedule_meta_v2';

export const SEED_COMPLAINTS: CustomerComplaintItem[] = [
  {
    id: 'comp-101',
    order_id: 'ORDER-102',
    customer_name: 'Aisyah & Farhan',
    whatsapp_number: '081345678912',
    complaint_category: 'Warna/Konsep',
    description:
      'Nuansa tirai sisi kanan tampak sedikit lebih krem dibanding contoh katalog warm rose. Mohon dicek kembali sebelum acara sore dimulai.',
    evidence_image_url: '/src/assets/images/gallery_pernikahan_garden_1795440440531.jpg',
    status: 'Baru',
    admin_notes: '',
    created_at: '2026-11-29T09:30:00Z',
  },
  {
    id: 'comp-102',
    order_id: 'ORDER-104',
    customer_name: 'Melati & Dimas',
    whatsapp_number: '081234567801',
    complaint_category: 'Bunga/Properti',
    description:
      'Salah satu standing flower di sisi kiri jalan masuk agak layu karena panas matahari siang, mohon penggantian bunga segar sebelum resepsi.',
    evidence_image_url: '',
    status: 'Selesai',
    admin_notes: 'Tim lapangan sudah mengganti seluruh rangkaian bunga segar pada jam 13.30 WITA sebelum acara dimulai.',
    created_at: '2026-11-15T06:15:00Z',
  },
];

export const SEED_GALLERY_MEDIA: GalleryMediaItem[] = [
  {
    id: 'gal-1',
    title: 'Pelaminan Taman Senja Renon',
    category: 'Dekorasi B',
    media_url: '/src/assets/images/gallery_pernikahan_garden_1795440440531.jpg',
    media_type: 'image',
    created_at: '2026-10-14T08:00:00Z',
  },
  {
    id: 'gal-2',
    title: 'Pelaminan Anggrek & Standing Seserahan Sanur',
    category: 'Dekorasi C',
    media_url: '/src/assets/images/gallery_pernikahan_ballroom_1795440440726.jpg',
    media_type: 'image',
    created_at: '2026-10-28T09:00:00Z',
  },
  {
    id: 'gal-3',
    title: 'Lamaran Intimate Rizky & Dira',
    category: 'Dekorasi A',
    media_url: '/src/assets/images/gallery_lamaran_intimate_1795440440604.jpg',
    media_type: 'image',
    created_at: '2026-11-02T10:30:00Z',
  },
  {
    id: 'gal-4',
    title: 'Dekorasi Tasyakur Sutra Gading & Welcome Sign Mirror',
    category: 'Dekorasi Tasyakur',
    media_url: '/src/assets/images/hero_wedding_backdrop_1795440440363.jpg',
    media_type: 'image',
    created_at: '2026-11-12T11:00:00Z',
  },
];

export const SEED_LEADS_ORDERS: LeadOrderItem[] = [
  {
    id: 'ORDER-101',
    customer_name: 'Nadia Putri & Pratama',
    customer_phone: '081287654321',
    event_date: '2026-11-28',
    event_time: '18:00',
    setup_date: '2026-11-27',
    setup_time: '20:00',
    event_location: 'Prime Plaza Hotel Sanur, Denpasar',
    package_name: 'Dekorasi Tasyakur',
    order_status: 'Confirmed Order',
    payment_status: 'DP 50%',
    payment_notes: 'Sudah DP Rp 1.400.000 via BCA Tgl 1 Nov. Sisa Rp 1.400.000 pelunasan H-3.',
    custom_request_notes: 'Fokus bunga anggrek putih & mawar dusty rose, siapkan welcome sign mirror & board.',
    rating: 5,
    testimonial_text:
      'Dari survei venue sampai hari-H komunikasi sangat rapi dan responsif. Welcome sign mirror, backdrop 3m dengan anggrek putih, serta karpet rumput sintetis menjadi titik favorit para tamu undangan sepanjang acara malam di Sanur.',
    testimonial_status: 'Disetujui',
    created_at: '2026-11-01T09:00:00Z',
  },
  {
    id: 'ORDER-102',
    customer_name: 'Aisyah & Farhan',
    customer_phone: '081345678912',
    event_date: '2026-12-20',
    event_time: '15:00',
    setup_date: '2026-12-20',
    setup_time: '08:00',
    event_location: 'Taman Bagenda, Renon Denpasar',
    package_name: 'Dekorasi B',
    order_status: 'Confirmed Order',
    payment_status: 'Lunas',
    payment_notes: 'Lunas Rp 1.750.000 via Mandiri Tgl 10 Nov. Tidak ada sisa tagihan H-3.',
    custom_request_notes: 'Tema warm cream dengan tirai sutra lembut, pilih sofa pelaminan.',
    created_at: '2026-11-05T11:20:00Z',
  },
  {
    id: 'ORDER-103',
    customer_name: 'Clarissa & Kevin',
    customer_phone: '085723456789',
    event_date: '2026-12-13',
    event_time: '15:00',
    setup_date: '2026-12-13',
    setup_time: '10:00',
    event_location: 'Jimbaran, Badung',
    package_name: 'Dekorasi A',
    order_status: 'Leads',
    payment_status: 'Belum DP',
    payment_notes: 'Menunggu konfirmasi orang tua untuk jadwal survei ruangan dan transfer DP BCA.',
    custom_request_notes: 'Minta warna bunga warm dusty rose dan 2 kursi tiffany.',
    created_at: '2026-11-15T15:00:00Z',
  },
  {
    id: 'ORDER-104',
    customer_name: 'Melati & Dimas',
    customer_phone: '081234567801',
    event_date: '2026-11-15',
    event_time: '15:30',
    setup_date: '2026-11-15',
    setup_time: '08:30',
    event_location: 'Villa Taman Ubud, Gianyar',
    package_name: 'Dekorasi C',
    order_status: 'Selesai',
    payment_status: 'Lunas',
    payment_notes: 'Lunas Rp 2.500.000 via BCA sebelum hari-H. Sisa tagihan Rp 0.',
    custom_request_notes: 'Garden party sore hari dengan standing seserahan 4 pcs dan karpet permadani.',
    rating: 5,
    testimonial_text:
      'Tim Aulia Dekorin menata rangkaian bunga dan 4 standing seserahan persis seperti moodboard yang kami diskusikan sejak survei venue di Ubud. Pemasangan selesai lebih awal tiga jam sebelum acara dimulai, jadi kami dan keluarga bisa langsung berfoto dengan tenang tanpa terburu-buru.',
    testimonial_status: 'Disetujui',
    created_at: '2026-10-18T13:10:00Z',
  },
  {
    id: 'ORDER-105',
    customer_name: 'Rizky & Dira',
    customer_phone: '081987654320',
    event_date: '2025-11-08',
    event_time: '13:30',
    setup_date: '2025-11-08',
    setup_time: '09:30',
    event_location: 'Kediaman Keluarga, Denpasar Barat',
    package_name: 'Dekorasi A',
    order_status: 'Selesai',
    payment_status: 'Lunas',
    payment_notes: 'DP Rp 450.000 tgl 15 Okt 2025 via Mandiri, Pelunasan Rp 450.000 tgl 5 Nov 2025 (H-3).',
    custom_request_notes: 'Request warna bunga rose & pampas dengan karpet permadani.',
    rating: 5,
    testimonial_text:
      'Ruang tamu kami disulap menjadi backdrop lamaran bernuansa krem dan dusty rose yang hangat sekali di foto keluarga.',
    testimonial_status: 'Disetujui',
    created_at: '2025-10-15T08:40:00Z',
  },
  {
    id: 'ORDER-106',
    customer_name: 'Tania & Gilang',
    customer_phone: '082112233445',
    event_date: '2026-12-20',
    event_time: '10:00',
    setup_date: '2026-12-19',
    setup_time: '19:30',
    event_location: 'Seminyak, Badung',
    package_name: 'Dekorasi A',
    order_status: 'Leads',
    payment_status: 'Belum DP',
    payment_notes: 'Belum DP. Tagihan DP 50% Rp 450.000 jika jadwal dikonfirmasi.',
    custom_request_notes: 'Tanggal sama dengan acara Aisyah & Farhan (20 Des 2026) — perlu tim cadangan.',
    created_at: '2026-11-19T16:45:00Z',
  },
  {
    id: 'ORDER-107',
    customer_name: 'Rizky & Dira',
    customer_phone: '081987654320',
    event_date: '2026-12-06',
    event_time: '16:00',
    setup_date: '2026-12-06',
    setup_time: '09:00',
    event_location: 'Hotel Aston Denpasar',
    package_name: 'Dekorasi C',
    order_status: 'Confirmed Order',
    payment_status: 'DP 50%',
    payment_notes: 'Sudah DP Rp 1.250.000 via BCA Tgl 20 Nov. Sisa Rp 1.250.000 pelunasan H-3.',
    custom_request_notes: 'Melanjutkan konsep lamaran sebelumnya dengan nuansa Warm Rose & Cream.',
    created_at: '2026-11-20T10:15:00Z',
  },
];

export const SEED_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'testi-1',
    order_id: 'ORDER-104',
    customer_name: 'Melati & Dimas',
    event_label: 'Resepsi Garden Party · Ubud, Gianyar',
    rating: 5,
    review_text:
      'Tim Aulia Dekorin menata rangkaian mawar segar dan lentera kuningan persis seperti moodboard yang kami diskusikan sejak survei venue di Ubud. Pemasangan selesai lebih awal tiga jam sebelum akad dimulai, jadi kami dan keluarga bisa langsung berfoto dengan tenang tanpa terburu-buru.',
    status: 'Testimoni Disetujui (Tampil di Web)',
    created_at: '2026-11-16T10:00:00Z',
  },
  {
    id: 'testi-2',
    order_id: 'ORDER-105',
    customer_name: 'Rizky & Dira',
    event_label: 'Acara Lamaran · Denpasar Barat',
    rating: 5,
    review_text:
      'Ruang tamu kami disulap menjadi backdrop lamaran bernuansa krem dan dusty rose yang hangat sekali di foto keluarga.',
    status: 'Testimoni Disetujui (Tampil di Web)',
    created_at: '2026-11-10T14:30:00Z',
  },
  {
    id: 'testi-3',
    order_id: 'ORDER-101',
    customer_name: 'Nadia Putri & Pratama',
    event_label: 'Grand Ballroom · Sanur, Denpasar',
    rating: 5,
    review_text:
      'Dari survei venue sampai hari-H komunikasi sangat rapi dan responsif. Lorong entrance gate, pelaminan custom 3D dengan anggrek putih, serta foyer galeri foto pre-wedding menjadi titik favorit para tamu undangan sepanjang resepsi malam di Sanur.',
    status: 'Testimoni Disetujui (Tampil di Web)',
    created_at: '2026-11-18T09:15:00Z',
  },
  {
    id: 'testi-4',
    order_id: 'ORDER-107',
    customer_name: 'Wulan & Arya',
    event_label: 'Resepsi Intimate · Canggu, Badung',
    rating: 5,
    review_text:
      'Pelaminan arch dan rangkaian bunga terlihat sangat mewah saat malam hari, pencahayaannya juga hangat sampai akhir acara!',
    status: 'Menunggu Validasi',
    created_at: '2026-11-23T11:45:00Z',
  },
  {
    id: 'testi-5',
    order_id: 'ORDER-108',
    customer_name: 'Sinta & Yoga',
    event_label: 'Lamaran Keluarga · Renon, Denpasar',
    rating: 5,
    review_text:
      'Terima kasih tim Aulia Dekorin sudah membantu menata meja cincin dan backdrop cream tepat waktu walaupun hujan sempat turun.',
    status: 'Menunggu Validasi',
    created_at: '2026-11-24T16:20:00Z',
  },
  {
    id: 'testi-6',
    order_id: 'ORDER-109',
    customer_name: 'Putri & Reza',
    event_label: 'Akad Nikah · Gianyar',
    rating: 4,
    review_text:
      'Secara keseluruhan dekorasi cantik, hanya lampu spotlight kanan perlu sedikit digeser agar tidak silau ke fotografer.',
    status: 'Testimoni Ditolak / Simpan Internal',
    created_at: '2026-11-14T08:00:00Z',
  },
];

function readLocalStore<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalStore<T>(key: string, items: T[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

interface ScheduleMetaEntry {
  event_time: string;
  setup_date: string;
  setup_time: string;
}

function readScheduleMetaMap(): Record<string, ScheduleMetaEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SCHEDULE_META_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ScheduleMetaEntry>) : {};
  } catch {
    return {};
  }
}

function saveScheduleMetaForOrder(id: string, meta: ScheduleMetaEntry): void {
  if (typeof window === 'undefined') return;
  try {
    const map = readScheduleMetaMap();
    map[id] = meta;
    window.localStorage.setItem(SCHEDULE_META_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function mapGalleryRow(row: Record<string, unknown>): GalleryMediaItem {
  const category = normalizeGalleryCategory(
    row.category ? String(row.category) : 'Dekorasi A'
  );
  return {
    id: String(row.id ?? ''),
    title: String(row.title ?? 'Dekorasi Aulia Dekorin'),
    category,
    media_url: String(row.image_url ?? row.media_url ?? ''),
    media_type: row.media_type === 'video' ? 'video' : 'image',
    created_at: row.created_at ? String(row.created_at) : undefined,
  };
}

function mapLeadOrderRow(
  row: Record<string, unknown>,
  localMeta: Record<string, ScheduleMetaEntry>
): LeadOrderItem {
  const id = String(row.id ?? '');
  const meta = localMeta[id];
  const eventDate = String(row.event_date ?? '2026-12-15');
  const rawPaymentStatus = String(row.payment_status ?? 'Belum DP');
  const paymentStatus: PaymentStatus =
    rawPaymentStatus === 'DP 50%' || rawPaymentStatus === 'Lunas'
      ? rawPaymentStatus
      : 'Belum DP';

  return {
    id,
    customer_name: String(row.customer_name ?? ''),
    customer_phone: String(row.whatsapp_number ?? row.customer_phone ?? ''),
    event_date: eventDate,
    event_time: String(row.event_time ?? meta?.event_time ?? '15:00'),
    setup_date: String(row.setup_date ?? meta?.setup_date ?? eventDate),
    setup_time: String(row.setup_time ?? meta?.setup_time ?? '08:00'),
    event_location: String(row.venue_location ?? row.event_location ?? ''),
    package_name: String(row.package_name ?? 'Dekorasi A'),
    order_status: fromDbOrderStatus(
      row.order_status ? String(row.order_status) : undefined
    ),
    payment_status: paymentStatus,
    payment_notes: String(row.payment_notes ?? ''),
    custom_request_notes: String(row.custom_request_notes ?? ''),
    order_count: row.order_count ? String(row.order_count) : undefined,
    previous_order_history: row.previous_order_history
      ? String(row.previous_order_history)
      : undefined,
    rating: typeof row.rating === 'number' ? row.rating : null,
    testimonial_text: row.testimonial_text ? String(row.testimonial_text) : null,
    testimonial_status: row.testimonial_status ? String(row.testimonial_status) : null,
    created_at: row.created_at ? String(row.created_at) : undefined,
  };
}

function mapOrderRowToTestimonial(row: Record<string, unknown>): TestimonialItem | null {
  const reviewText = row.testimonial_text ? String(row.testimonial_text).trim() : '';
  if (!reviewText) return null;

  const orderId = String(row.id ?? '');
  const pkg = String(row.package_name ?? 'Dekorasi Pernikahan');
  const venue = String(row.venue_location ?? row.event_location ?? 'Denpasar, Bali');

  return {
    id: orderId,
    order_id: orderId,
    customer_name: String(row.customer_name ?? 'Pasangan Aulia Dekorin'),
    event_label: `${pkg} · ${venue}`,
    rating: typeof row.rating === 'number' ? Math.min(5, Math.max(1, row.rating)) : 5,
    review_text: reviewText,
    status: fromDbTestimonialStatus(
      row.testimonial_status ? String(row.testimonial_status) : undefined
    ),
    created_at: row.created_at ? String(row.created_at) : new Date().toISOString(),
  };
}

export async function fetchGalleryMedia(): Promise<{
  items: GalleryMediaItem[];
  source: 'supabase' | 'local';
}> {
  if (supabase) {
    const { data, error } = await supabase
      .from('gallery_media')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      return {
        items: (data as Record<string, unknown>[]).map(mapGalleryRow),
        source: 'supabase',
      };
    }
  }
  return {
    items: readLocalStore<GalleryMediaItem>(GALLERY_STORAGE_KEY, SEED_GALLERY_MEDIA),
    source: 'local',
  };
}

export async function addGalleryMedia(input: GalleryFormInput): Promise<GalleryMediaItem> {
  const cleanTitle = input.title.trim();
  const cleanUrl = input.media_url.trim();

  if (supabase) {
    // Skema SQL terbaru memakai kolom image_url dan kategori nama paket
    const primaryRes = await supabase
      .from('gallery_media')
      .insert([{ title: cleanTitle, category: input.category, image_url: cleanUrl }])
      .select('*')
      .single();

    if (!primaryRes.error && primaryRes.data) {
      return mapGalleryRow(primaryRes.data as Record<string, unknown>);
    }

    // Fallback ke skema lama (Lamaran/Pernikahan & media_url) jika DB belum dimigrasi
    const legacyCategory =
      input.category === 'Dekorasi A' ? 'Lamaran' : 'Pernikahan';
    const legacyRes = await supabase
      .from('gallery_media')
      .insert([
        {
          title: cleanTitle,
          category: legacyCategory,
          image_url: cleanUrl,
        },
      ])
      .select('*')
      .single();

    if (!legacyRes.error && legacyRes.data) {
      return mapGalleryRow(legacyRes.data as Record<string, unknown>);
    }

    const olderRes = await supabase
      .from('gallery_media')
      .insert([
        {
          title: cleanTitle,
          category: legacyCategory,
          media_url: cleanUrl,
          media_type: 'image',
        },
      ])
      .select('*')
      .single();

    if (!olderRes.error && olderRes.data) {
      return mapGalleryRow(olderRes.data as Record<string, unknown>);
    }
  }

  const current = readLocalStore<GalleryMediaItem>(GALLERY_STORAGE_KEY, SEED_GALLERY_MEDIA);
  const created: GalleryMediaItem = {
    id: `gal-${Date.now()}`,
    title: cleanTitle,
    category: input.category,
    media_url: cleanUrl,
    media_type: 'image',
    created_at: new Date().toISOString(),
  };
  writeLocalStore(GALLERY_STORAGE_KEY, [created, ...current]);
  return created;
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('File gambar tidak dapat dibaca.'));
        return;
      }
      if (typeof Image === 'undefined') {
        resolve(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxSide = 1280;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadGalleryImageFile(file: File): Promise<{
  publicUrl: string;
  storage: 'supabase' | 'local';
  warning?: string;
}> {
  const filePath = buildSafeStorageFileName(file.name);

  if (supabase) {
    try {
      const { data, error } = await supabase.storage
        .from('gallery')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (!error && data?.path) {
        const { data: publicUrlData } = supabase.storage
          .from('gallery')
          .getPublicUrl(data.path);
        if (publicUrlData?.publicUrl) {
          return { publicUrl: publicUrlData.publicUrl, storage: 'supabase' };
        }
      }

      const fallbackUrl = await compressImageToDataUrl(file);
      return {
        publicUrl: fallbackUrl,
        storage: 'local',
        warning: error?.message
          ? `Supabase Storage bucket 'gallery' belum siap (${error.message}). Foto tetap disimpan di pratinjau lokal.`
          : 'Foto disimpan di pratinjau lokal.',
      };
    } catch {
      const fallbackUrl = await compressImageToDataUrl(file);
      return {
        publicUrl: fallbackUrl,
        storage: 'local',
        warning: "Gagal mengunggah ke bucket 'gallery'. Foto disimpan di pratinjau lokal.",
      };
    }
  }

  const localUrl = await compressImageToDataUrl(file);
  return { publicUrl: localUrl, storage: 'local' };
}

export async function deleteGalleryMedia(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('gallery_media').delete().eq('id', id);
    if (!error) {
      return;
    }
  }

  const current = readLocalStore<GalleryMediaItem>(GALLERY_STORAGE_KEY, SEED_GALLERY_MEDIA);
  writeLocalStore(
    GALLERY_STORAGE_KEY,
    current.filter((item) => item.id !== id)
  );
}

export async function fetchLeadsOrders(): Promise<LeadOrderItem[]> {
  const localMeta = readScheduleMetaMap();
  if (supabase) {
    const { data, error } = await supabase
      .from('leads_orders')
      .select('*')
      .order('event_date', { ascending: true });

    if (!error && data) {
      return (data as Record<string, unknown>[]).map((row) =>
        mapLeadOrderRow(row, localMeta)
      );
    }
  }
  return readLocalStore<LeadOrderItem>(ORDERS_STORAGE_KEY, SEED_LEADS_ORDERS).map((item) => {
    const meta = localMeta[item.id];
    return {
      ...item,
      event_time: item.event_time || meta?.event_time || '15:00',
      setup_date: item.setup_date || meta?.setup_date || item.event_date,
      setup_time: item.setup_time || meta?.setup_time || '08:00',
    };
  });
}

export async function findOrderByTokenId(orderId: string): Promise<LeadOrderItem | null> {
  if (!orderId.trim()) return null;

  if (supabase) {
    const localMeta = readScheduleMetaMap();
    const { data, error } = await supabase
      .from('leads_orders')
      .select('*')
      .eq('id', orderId.trim())
      .maybeSingle();

    if (!error && data) {
      return mapLeadOrderRow(data as Record<string, unknown>, localMeta);
    }
  }

  const orders = await fetchLeadsOrders();
  return orders.find((o) => o.id === orderId.trim()) ?? null;
}

function buildRepeatSummaryForInput(
  existingOrders: LeadOrderItem[],
  candidate: { id: string; customer_phone: string; customer_name: string; event_date: string; package_name: string }
): { order_count: string; previous_order_history: string } {
  const tempList: LeadOrderItem[] = [
    ...existingOrders.filter((o) => o.id !== candidate.id),
    {
      id: candidate.id,
      customer_name: candidate.customer_name,
      customer_phone: candidate.customer_phone,
      event_date: candidate.event_date,
      event_location: '',
      package_name: candidate.package_name,
      order_status: 'Leads',
      payment_status: 'Belum DP',
      payment_notes: '',
      custom_request_notes: '',
    },
  ];
  const map = computeRepeatOrderMap(tempList);
  const info = map[candidate.id];
  return {
    order_count: info?.badgeLabel ?? 'Pemesanan ke-1 (Baru)',
    previous_order_history: info?.historyText ?? '',
  };
}

export async function createLeadOrder(
  input: CustomerFormInput,
  existingOrders: LeadOrderItem[] = []
): Promise<LeadOrderItem> {
  const cleanEventTime = input.event_time?.trim() || '15:00';
  const cleanSetupDate = input.setup_date?.trim() || input.event_date;
  const cleanSetupTime = input.setup_time?.trim() || '08:00';
  const generatedId = `ORDER-${Math.floor(110 + (Date.now() % 890))}`;

  const scheduleMeta: ScheduleMetaEntry = {
    event_time: cleanEventTime,
    setup_date: cleanSetupDate,
    setup_time: cleanSetupTime,
  };

  const repeatMeta = buildRepeatSummaryForInput(existingOrders, {
    id: generatedId,
    customer_name: input.customer_name.trim(),
    customer_phone: input.customer_phone.trim(),
    event_date: input.event_date,
    package_name: input.package_name,
  });

  // Skema SQL terbaru (whatsapp_number, venue_location, H-1/H-0 setup, order_count)
  const canonicalPayload = {
    id: generatedId,
    customer_name: input.customer_name.trim(),
    whatsapp_number: input.customer_phone.trim(),
    event_date: input.event_date,
    event_time: cleanEventTime,
    setup_date: cleanSetupDate,
    setup_time: cleanSetupTime,
    venue_location: input.event_location.trim(),
    package_name: input.package_name,
    order_status: toDbOrderStatus(input.order_status),
    payment_status: input.payment_status,
    payment_notes: input.payment_notes.trim(),
    custom_request_notes: input.custom_request_notes.trim(),
    order_count: repeatMeta.order_count,
    previous_order_history: repeatMeta.previous_order_history,
  };

  // Payload kompatibilitas skema lama
  const legacyPayload = {
    customer_name: input.customer_name.trim(),
    customer_phone: input.customer_phone.trim(),
    event_date: input.event_date,
    event_location: input.event_location.trim(),
    package_name: input.package_name,
    order_status: input.order_status,
    payment_status: input.payment_status,
    payment_notes: input.payment_notes.trim(),
    custom_request_notes: input.custom_request_notes.trim(),
  };

  if (supabase) {
    const primaryRes = await supabase
      .from('leads_orders')
      .insert([canonicalPayload])
      .select('*')
      .single();

    if (!primaryRes.error && primaryRes.data) {
      const mapped = mapLeadOrderRow(primaryRes.data as Record<string, unknown>, {
        [generatedId]: scheduleMeta,
      });
      saveScheduleMetaForOrder(mapped.id, scheduleMeta);
      return mapped;
    }

    const legacyRes = await supabase
      .from('leads_orders')
      .insert([legacyPayload])
      .select('*')
      .single();

    if (!legacyRes.error && legacyRes.data) {
      const row = legacyRes.data as Record<string, unknown>;
      const savedId = String(row.id ?? generatedId);
      saveScheduleMetaForOrder(savedId, scheduleMeta);
      return mapLeadOrderRow(row, { [savedId]: scheduleMeta });
    }
  }

  const current = readLocalStore<LeadOrderItem>(ORDERS_STORAGE_KEY, SEED_LEADS_ORDERS);
  const created: LeadOrderItem = {
    id: generatedId,
    customer_name: input.customer_name.trim(),
    customer_phone: input.customer_phone.trim(),
    event_date: input.event_date,
    ...scheduleMeta,
    event_location: input.event_location.trim(),
    package_name: input.package_name,
    order_status: input.order_status,
    payment_status: input.payment_status,
    payment_notes: input.payment_notes.trim(),
    custom_request_notes: input.custom_request_notes.trim(),
    order_count: repeatMeta.order_count,
    previous_order_history: repeatMeta.previous_order_history,
    created_at: new Date().toISOString(),
  };
  saveScheduleMetaForOrder(created.id, scheduleMeta);
  writeLocalStore(ORDERS_STORAGE_KEY, [created, ...current]);
  return created;
}

export async function updateLeadOrder(
  id: string,
  input: CustomerFormInput,
  existingOrders: LeadOrderItem[] = []
): Promise<LeadOrderItem> {
  const cleanEventTime = input.event_time?.trim() || '15:00';
  const cleanSetupDate = input.setup_date?.trim() || input.event_date;
  const cleanSetupTime = input.setup_time?.trim() || '08:00';
  const scheduleMeta: ScheduleMetaEntry = {
    event_time: cleanEventTime,
    setup_date: cleanSetupDate,
    setup_time: cleanSetupTime,
  };

  const repeatMeta = buildRepeatSummaryForInput(existingOrders, {
    id,
    customer_name: input.customer_name.trim(),
    customer_phone: input.customer_phone.trim(),
    event_date: input.event_date,
    package_name: input.package_name,
  });

  const canonicalPayload = {
    customer_name: input.customer_name.trim(),
    whatsapp_number: input.customer_phone.trim(),
    event_date: input.event_date,
    event_time: cleanEventTime,
    setup_date: cleanSetupDate,
    setup_time: cleanSetupTime,
    venue_location: input.event_location.trim(),
    package_name: input.package_name,
    order_status: toDbOrderStatus(input.order_status),
    payment_status: input.payment_status,
    payment_notes: input.payment_notes.trim(),
    custom_request_notes: input.custom_request_notes.trim(),
    order_count: repeatMeta.order_count,
    previous_order_history: repeatMeta.previous_order_history,
  };

  const legacyPayload = {
    customer_name: input.customer_name.trim(),
    customer_phone: input.customer_phone.trim(),
    event_date: input.event_date,
    event_location: input.event_location.trim(),
    package_name: input.package_name,
    order_status: input.order_status,
    payment_status: input.payment_status,
    payment_notes: input.payment_notes.trim(),
    custom_request_notes: input.custom_request_notes.trim(),
  };

  saveScheduleMetaForOrder(id, scheduleMeta);

  if (supabase) {
    const primaryRes = await supabase
      .from('leads_orders')
      .update(canonicalPayload)
      .eq('id', id)
      .select('*')
      .single();

    if (!primaryRes.error && primaryRes.data) {
      return mapLeadOrderRow(primaryRes.data as Record<string, unknown>, {
        [id]: scheduleMeta,
      });
    }

    const legacyRes = await supabase
      .from('leads_orders')
      .update(legacyPayload)
      .eq('id', id)
      .select('*')
      .single();

    if (!legacyRes.error && legacyRes.data) {
      return mapLeadOrderRow(legacyRes.data as Record<string, unknown>, {
        [id]: scheduleMeta,
      });
    }
  }

  const current = readLocalStore<LeadOrderItem>(ORDERS_STORAGE_KEY, SEED_LEADS_ORDERS);
  const updatedList = current.map((item) =>
    item.id === id
      ? {
          ...item,
          customer_name: input.customer_name.trim(),
          customer_phone: input.customer_phone.trim(),
          event_date: input.event_date,
          ...scheduleMeta,
          event_location: input.event_location.trim(),
          package_name: input.package_name,
          order_status: input.order_status,
          payment_status: input.payment_status,
          payment_notes: input.payment_notes.trim(),
          custom_request_notes: input.custom_request_notes.trim(),
          order_count: repeatMeta.order_count,
          previous_order_history: repeatMeta.previous_order_history,
        }
      : item
  );
  writeLocalStore(ORDERS_STORAGE_KEY, updatedList);
  const updated = updatedList.find((item) => item.id === id);
  return (
    updated ?? {
      id,
      customer_name: input.customer_name.trim(),
      customer_phone: input.customer_phone.trim(),
      event_date: input.event_date,
      ...scheduleMeta,
      event_location: input.event_location.trim(),
      package_name: input.package_name,
      order_status: input.order_status,
      payment_status: input.payment_status,
      payment_notes: input.payment_notes.trim(),
      custom_request_notes: input.custom_request_notes.trim(),
      order_count: repeatMeta.order_count,
      previous_order_history: repeatMeta.previous_order_history,
    }
  );
}

export async function deleteLeadOrder(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('leads_orders').delete().eq('id', id);
    if (!error) {
      return;
    }
  }

  const current = readLocalStore<LeadOrderItem>(ORDERS_STORAGE_KEY, SEED_LEADS_ORDERS);
  writeLocalStore(
    ORDERS_STORAGE_KEY,
    current.filter((item) => item.id !== id)
  );
}

export async function fetchTestimonials(): Promise<TestimonialItem[]> {
  if (supabase) {
    // Prioritaskan query dari kolom testimoni di tabel terpadu leads_orders
    const ordersRes = await supabase
      .from('leads_orders')
      .select('*')
      .not('testimonial_text', 'is', null)
      .order('created_at', { ascending: false });

    if (!ordersRes.error && ordersRes.data) {
      return (ordersRes.data as Record<string, unknown>[])
        .map(mapOrderRowToTestimonial)
        .filter((item): item is TestimonialItem => item !== null);
    }

    // Fallback ke tabel terpisah testimonials hanya jika query leads_orders gagal skema
    const legacyRes = await supabase
      .from('testimonials')
      .select('*')
      .order('created_at', { ascending: false });

    if (!legacyRes.error && legacyRes.data) {
      return legacyRes.data as TestimonialItem[];
    }
  }
  return readLocalStore<TestimonialItem>(TESTIMONIALS_STORAGE_KEY, SEED_TESTIMONIALS);
}

export async function fetchApprovedPublicTestimonials(): Promise<TestimonialItem[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('leads_orders')
      .select('*')
      .eq('testimonial_status', 'Disetujui')
      .not('testimonial_text', 'is', null)
      .order('created_at', { ascending: false });

    if (!error && data) {
      return (data as Record<string, unknown>[])
        .map(mapOrderRowToTestimonial)
        .filter((item): item is TestimonialItem => item !== null);
    }

    if (error) {
      const legacyRes = await supabase
        .from('testimonials')
        .select('*')
        .eq('status', 'Testimoni Disetujui (Tampil di Web)')
        .order('created_at', { ascending: false });

      if (!legacyRes.error && legacyRes.data) {
        return legacyRes.data as TestimonialItem[];
      }
    }
  }

  const localItems = readLocalStore<TestimonialItem>(TESTIMONIALS_STORAGE_KEY, SEED_TESTIMONIALS);
  return localItems.filter((item) => item.status === 'Testimoni Disetujui (Tampil di Web)');
}

export async function submitPublicTestimonial(
  orderId: string,
  input: PublicTestimonialFormInput
): Promise<TestimonialItem> {
  const providedOrderId = orderId.trim();
  const cleanOrderId =
    providedOrderId || `TESTI-${Date.now().toString().slice(-6)}`;
  const cleanName = input.customer_name.trim();
  const cleanEventLabel = input.event_label.trim() || 'Acara Dekorasi · Denpasar, Bali';
  const cleanReview = input.review_text.trim();
  const todayIso = new Date().toISOString().slice(0, 10);

  if (supabase) {
    let lastErrorMessage = '';

    // 1) Jika orderId sudah ada di leads_orders, update baris order tersebut
    if (providedOrderId) {
      const updateRes = await supabase
        .from('leads_orders')
        .update({
          customer_name: cleanName,
          rating: input.rating,
          testimonial_text: cleanReview,
          testimonial_status: 'Menunggu Validasi',
        })
        .eq('id', providedOrderId)
        .select('*')
        .maybeSingle();

      if (!updateRes.error && updateRes.data) {
        const mapped = mapOrderRowToTestimonial(updateRes.data as Record<string, unknown>);
        if (mapped) {
          return mapped;
        }
      }
      if (updateRes.error) {
        lastErrorMessage = updateRes.error.message;
      }
    }

    // 2) Jika orderId kosong atau belum ada di leads_orders, insert baris baru ke leads_orders
    const insertRes = await supabase
      .from('leads_orders')
      .insert([
        {
          id: cleanOrderId,
          customer_name: cleanName,
          whatsapp_number: '',
          event_date: todayIso,
          event_time: '15:00',
          setup_date: todayIso,
          setup_time: '08:00',
          venue_location: cleanEventLabel,
          package_name: 'Testimoni Pelanggan',
          order_status: 'Acara Selesai',
          payment_status: 'Lunas',
          payment_notes: '',
          custom_request_notes: '',
          rating: input.rating,
          testimonial_text: cleanReview,
          testimonial_status: 'Menunggu Validasi',
        },
      ])
      .select('*')
      .single();

    if (!insertRes.error && insertRes.data) {
      const mapped = mapOrderRowToTestimonial(insertRes.data as Record<string, unknown>);
      if (mapped) {
        return mapped;
      }
    }
    if (insertRes.error) {
      lastErrorMessage = insertRes.error.message;
    }

    // 3) Fallback ke tabel terpisah testimonials hanya jika memang tersedia di project lama
    const legacyRes = await supabase
      .from('testimonials')
      .insert([
        {
          order_id: cleanOrderId,
          customer_name: cleanName,
          event_label: cleanEventLabel,
          rating: input.rating,
          review_text: cleanReview,
          status: 'Menunggu Validasi',
        },
      ])
      .select('*')
      .single();

    if (!legacyRes.error && legacyRes.data) {
      return legacyRes.data as TestimonialItem;
    }

    throw new Error(
      lastErrorMessage ||
        legacyRes.error?.message ||
        'Gagal menyimpan testimoni ke Supabase. Pastikan policy SQL INSERT/UPDATE untuk leads_orders sudah dijalankan.'
    );
  }

  // Mode demo lokal (ketika Supabase belum dikonfigurasi)
  const localOrders = readLocalStore<LeadOrderItem>(ORDERS_STORAGE_KEY, SEED_LEADS_ORDERS);
  const existingOrder = localOrders.find((o) => o.id === cleanOrderId);
  if (existingOrder) {
    writeLocalStore(
      ORDERS_STORAGE_KEY,
      localOrders.map((o) =>
        o.id === cleanOrderId
          ? {
              ...o,
              rating: input.rating,
              testimonial_text: cleanReview,
              testimonial_status: 'Menunggu Validasi',
            }
          : o
      )
    );
  } else {
    writeLocalStore(ORDERS_STORAGE_KEY, [
      {
        id: cleanOrderId,
        customer_name: cleanName,
        customer_phone: '',
        event_date: todayIso,
        event_time: '15:00',
        setup_date: todayIso,
        setup_time: '08:00',
        event_location: cleanEventLabel,
        package_name: 'Testimoni Pelanggan',
        order_status: 'Selesai',
        payment_status: 'Lunas',
        payment_notes: '',
        custom_request_notes: '',
        rating: input.rating,
        testimonial_text: cleanReview,
        testimonial_status: 'Menunggu Validasi',
        created_at: new Date().toISOString(),
      },
      ...localOrders,
    ]);
  }

  const current = readLocalStore<TestimonialItem>(TESTIMONIALS_STORAGE_KEY, SEED_TESTIMONIALS);
  const existingIdx = current.findIndex((t) => t.order_id === cleanOrderId);
  const created: TestimonialItem = {
    id: existingIdx >= 0 ? current[existingIdx].id : `testi-${Date.now()}`,
    order_id: cleanOrderId,
    customer_name: cleanName,
    event_label: cleanEventLabel,
    rating: input.rating,
    review_text: cleanReview,
    status: 'Menunggu Validasi',
    created_at: new Date().toISOString(),
  };
  const nextList =
    existingIdx >= 0
      ? current.map((t, idx) => (idx === existingIdx ? created : t))
      : [created, ...current];
  writeLocalStore(TESTIMONIALS_STORAGE_KEY, nextList);
  return created;
}

export async function updateTestimonialStatus(
  id: string,
  status: TestimonialStatus,
  orderIdHint?: string
): Promise<TestimonialItem | null> {
  const targetOrderId = orderIdHint?.trim() || id;
  const dbStatus = toDbTestimonialStatus(status);

  if (supabase) {
    const orderUpdateRes = await supabase
      .from('leads_orders')
      .update({ testimonial_status: dbStatus })
      .eq('id', targetOrderId)
      .select('*')
      .maybeSingle();

    if (!orderUpdateRes.error && orderUpdateRes.data) {
      const mapped = mapOrderRowToTestimonial(orderUpdateRes.data as Record<string, unknown>);
      if (mapped) {
        return mapped;
      }
    }

    if (orderUpdateRes.error) {
      const legacyRes = await supabase
        .from('testimonials')
        .update({ status })
        .eq('id', id)
        .select('*')
        .maybeSingle();

      if (!legacyRes.error && legacyRes.data) {
        return legacyRes.data as TestimonialItem;
      }
    }
  }

  const localOrders = readLocalStore<LeadOrderItem>(ORDERS_STORAGE_KEY, SEED_LEADS_ORDERS);
  writeLocalStore(
    ORDERS_STORAGE_KEY,
    localOrders.map((o) =>
      o.id === targetOrderId ? { ...o, testimonial_status: dbStatus } : o
    )
  );

  const current = readLocalStore<TestimonialItem>(TESTIMONIALS_STORAGE_KEY, SEED_TESTIMONIALS);
  const updatedList = current.map((item) =>
    item.id === id || item.order_id === targetOrderId ? { ...item, status } : item
  );
  writeLocalStore(TESTIMONIALS_STORAGE_KEY, updatedList);
  return (
    updatedList.find((item) => item.id === id || item.order_id === targetOrderId) ?? null
  );
}

function mapComplaintRow(row: Record<string, unknown>): CustomerComplaintItem {
  return {
    id: String(row.id ?? ''),
    order_id: String(row.order_id ?? ''),
    customer_name: String(row.customer_name ?? 'Pelanggan Aulia Dekorin'),
    whatsapp_number: String(row.whatsapp_number ?? ''),
    complaint_category: normalizeComplaintCategory(
      row.complaint_category ? String(row.complaint_category) : undefined
    ),
    description: String(row.description ?? ''),
    evidence_image_url: String(row.evidence_image_url ?? ''),
    status: normalizeComplaintStatus(row.status ? String(row.status) : undefined),
    admin_notes: String(row.admin_notes ?? ''),
    created_at: row.created_at ? String(row.created_at) : new Date().toISOString(),
  };
}

export async function lookupOrderByPhoneOrId(query: string): Promise<LeadOrderItem | null> {
  const clean = query.trim();
  if (!clean) return null;

  const digits = clean.replace(/\D/g, '');
  if (supabase) {
    const localMeta = readScheduleMetaMap();
    if (/^order-/i.test(clean)) {
      const { data, error } = await supabase
        .from('leads_orders')
        .select('*')
        .ilike('id', clean)
        .limit(1)
        .maybeSingle();
      if (!error && data) {
        return mapLeadOrderRow(data as Record<string, unknown>, localMeta);
      }
    }
    if (digits.length >= 9) {
      const localFormat = digits.startsWith('62') ? `0${digits.slice(2)}` : digits;
      const { data, error } = await supabase
        .from('leads_orders')
        .select('*')
        .or(`whatsapp_number.ilike.%${localFormat.slice(-8)}%,id.ilike.%${clean}%`)
        .order('event_date', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!error && data) {
        return mapLeadOrderRow(data as Record<string, unknown>, localMeta);
      }
    }
  }

  const localOrders = readLocalStore<LeadOrderItem>(ORDERS_STORAGE_KEY, SEED_LEADS_ORDERS);
  return (
    localOrders.find(
      (o) =>
        o.id.toLowerCase() === clean.toLowerCase() ||
        (digits.length >= 8 &&
          o.customer_phone.replace(/\D/g, '').endsWith(digits.slice(-8)))
    ) ?? null
  );
}

export async function uploadComplaintEvidenceFile(file: File): Promise<{
  publicUrl: string;
  storage: 'supabase' | 'local';
  warning?: string;
}> {
  const filePath = buildSafeStorageFileName(file.name);

  if (supabase) {
    try {
      const { data, error } = await supabase.storage
        .from('complaints')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (!error && data?.path) {
        const { data: publicUrlData } = supabase.storage
          .from('complaints')
          .getPublicUrl(data.path);
        if (publicUrlData?.publicUrl) {
          return { publicUrl: publicUrlData.publicUrl, storage: 'supabase' };
        }
      }

      const fallbackUrl = await compressImageToDataUrl(file);
      return {
        publicUrl: fallbackUrl,
        storage: 'local',
        warning: error?.message
          ? `Bucket 'complaints' belum siap (${error.message}). Foto bukti disimpan sebagai lampiran terkompresi.`
          : 'Foto bukti disimpan sebagai lampiran terkompresi.',
      };
    } catch {
      const fallbackUrl = await compressImageToDataUrl(file);
      return {
        publicUrl: fallbackUrl,
        storage: 'local',
        warning: "Gagal mengunggah ke bucket 'complaints'. Foto disimpan sebagai lampiran terkompresi.",
      };
    }
  }

  const localUrl = await compressImageToDataUrl(file);
  return { publicUrl: localUrl, storage: 'local' };
}

export async function submitPublicComplaint(
  input: PublicComplaintFormInput
): Promise<CustomerComplaintItem> {
  const cleanOrderId = input.order_id.trim();
  const cleanName = input.customer_name.trim();
  const cleanWa = input.whatsapp_number.trim();
  const cleanDescription = input.description.trim();
  const cleanEvidenceUrl = input.evidence_image_url.trim();

  if (supabase) {
    const { error } = await supabase.from('customer_complaints').insert([
      {
        order_id: cleanOrderId,
        customer_name: cleanName,
        whatsapp_number: cleanWa,
        complaint_category: input.complaint_category,
        description: cleanDescription,
        evidence_image_url: cleanEvidenceUrl,
        status: 'Baru',
        admin_notes: '',
      },
    ]);

    if (error) {
      throw new Error(
        `Gagal mengirim komplain ke Supabase: ${error.message}. Pastikan skrip SQL tabel customer_complaints sudah dijalankan.`
      );
    }

    return {
      id: `comp-${Date.now()}`,
      order_id: cleanOrderId,
      customer_name: cleanName,
      whatsapp_number: cleanWa,
      complaint_category: input.complaint_category,
      description: cleanDescription,
      evidence_image_url: cleanEvidenceUrl,
      status: 'Baru',
      admin_notes: '',
      created_at: new Date().toISOString(),
    };
  }

  const current = readLocalStore<CustomerComplaintItem>(
    COMPLAINTS_STORAGE_KEY,
    SEED_COMPLAINTS
  );
  const created: CustomerComplaintItem = {
    id: `comp-${Date.now()}`,
    order_id: cleanOrderId,
    customer_name: cleanName,
    whatsapp_number: cleanWa,
    complaint_category: input.complaint_category,
    description: cleanDescription,
    evidence_image_url: cleanEvidenceUrl,
    status: 'Baru',
    admin_notes: '',
    created_at: new Date().toISOString(),
  };
  writeLocalStore(COMPLAINTS_STORAGE_KEY, [created, ...current]);
  return created;
}

export async function fetchCustomerComplaints(): Promise<CustomerComplaintItem[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('customer_complaints')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      return (data as Record<string, unknown>[]).map(mapComplaintRow);
    }
  }
  return readLocalStore<CustomerComplaintItem>(
    COMPLAINTS_STORAGE_KEY,
    SEED_COMPLAINTS
  );
}

export async function updateComplaintStatusAndNotes(
  id: string,
  status: ComplaintStatus,
  adminNotes: string
): Promise<CustomerComplaintItem | null> {
  const cleanNotes = adminNotes.trim();

  if (supabase) {
    const { data, error } = await supabase
      .from('customer_complaints')
      .update({
        status,
        admin_notes: cleanNotes,
      })
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (!error && data) {
      return mapComplaintRow(data as Record<string, unknown>);
    }
  }

  const current = readLocalStore<CustomerComplaintItem>(
    COMPLAINTS_STORAGE_KEY,
    SEED_COMPLAINTS
  );
  const updatedList = current.map((item) =>
    item.id === id ? { ...item, status, admin_notes: cleanNotes } : item
  );
  writeLocalStore(COMPLAINTS_STORAGE_KEY, updatedList);
  return updatedList.find((item) => item.id === id) ?? null;
}

export function subscribeToRealtimeUpdates(handlers: {
  onGalleryChange?: () => void;
  onOrdersChange?: () => void;
  onComplaintsChange?: () => void;
}): () => void {
  if (!supabase) {
    return () => {};
  }
  const client = supabase;
  const channel = client
    .channel(`aulia-dekorin-sync-${Date.now()}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'gallery_media' },
      () => {
        handlers.onGalleryChange?.();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'leads_orders' },
      () => {
        handlers.onOrdersChange?.();
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'customer_complaints' },
      () => {
        handlers.onComplaintsChange?.();
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

export interface OwnerAuthUser {
  email: string;
  mode: 'supabase' | 'demo';
}

export async function getOwnerSession(): Promise<OwnerAuthUser | null> {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const session: Session | null = data.session;
    if (session?.user?.email) {
      return { email: session.user.email, mode: 'supabase' };
    }
    return null;
  }

  if (typeof window !== 'undefined') {
    const raw = window.localStorage.getItem(DEMO_AUTH_STORAGE_KEY);
    if (raw) {
      try {
        return JSON.parse(raw) as OwnerAuthUser;
      } catch {
        return null;
      }
    }
  }
  return null;
}

export async function signInOwner(
  email: string,
  password: string
): Promise<{ user: OwnerAuthUser | null; error: string | null }> {
  const cleanEmail = email.trim();
  if (!cleanEmail || !password) {
    return { user: null, error: 'Email dan kata sandi wajib diisi.' };
  }

  if (supabase) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) {
        const rawMsg = error.message?.trim() ?? '';
        const lower = rawMsg.toLowerCase();
        if (lower.includes('email not confirmed')) {
          return {
            user: null,
            error:
              'Email belum dikonfirmasi di Supabase Auth. Aktifkan "Auto Confirm User" atau verifikasi email user di menu Authentication > Users.',
          };
        }
        if (lower.includes('invalid login credentials')) {
          return {
            user: null,
            error: 'Email atau kata sandi tidak cocok di Supabase Authentication.',
          };
        }
        return {
          user: null,
          error:
            rawMsg ||
            'Gagal masuk ke Supabase Authentication. Periksa kembali URL proyek Supabase dan kredensial akun Anda.',
        };
      }
      if (data.user?.email) {
        return {
          user: { email: data.user.email, mode: 'supabase' },
          error: null,
        };
      }
      return { user: null, error: 'Gagal memverifikasi akun Supabase.' };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Koneksi ke Supabase Auth gagal.';
      return { user: null, error: `Gagal menghubungi Supabase Auth: ${msg}` };
    }
  }

  if (password.length < 4) {
    return { user: null, error: 'Kata sandi minimal 4 karakter.' };
  }
  const demoUser: OwnerAuthUser = { email: cleanEmail, mode: 'demo' };
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(DEMO_AUTH_STORAGE_KEY, JSON.stringify(demoUser));
  }
  return { user: demoUser, error: null };
}

export async function signOutOwner(): Promise<void> {
  if (supabase) {
    await supabase.auth.signOut();
  }
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(DEMO_AUTH_STORAGE_KEY);
  }
}

export { normalizeWhatsAppNumber };
