import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCalendarMonthGrid,
  buildComplaintWhatsAppUrl,
  buildPackageWhatsAppUrl,
  buildSafeStorageFileName,
  buildTestimonialLink,
  buildTestimonialWhatsAppUrl,
  COMPLAINT_CATEGORY_OPTIONS,
  COMPLAINT_STATUS_OPTIONS,
  computeCrmMetrics,
  computeFieldTargetEstimate,
  computeGalleryPagination,
  computeRepeatOrderMap,
  computeSetupScheduleBadge,
  DECORATION_PACKAGES,
  filterAndSearchOrders,
  filterComplaintsByStatus,
  filterGalleryItems,
  filterOrdersByPeriod,
  filterTestimonialsByPeriod,
  filterTestimonialsByStatus,
  formatIndonesianDayDate,
  formatSetupTimeWita,
  formatTodayWita,
  fromDbOrderStatus,
  fromDbTestimonialStatus,
  GALLERY_CATEGORY_OPTIONS,
  GALLERY_PAGE_SIZE,
  getOrderStatusDisplayLabel,
  getPublicApprovedTestimonials,
  MONTH_FILTER_OPTIONS,
  normalizeComplaintStatus,
  normalizeGalleryCategory,
  normalizeSupabaseUrl,
  normalizeWhatsAppNumber,
  resolvePackagePreviewImage,
  SETUP_TARGET_LABEL,
  toDbOrderStatus,
  toDbTestimonialStatus,
  validateCustomerForm,
  validateGalleryForm,
  validatePublicComplaintForm,
  validatePublicTestimonialForm,
  YEAR_FILTER_OPTIONS,
  type CustomerComplaintItem,
  type GalleryMediaItem,
  type LeadOrderItem,
  type TestimonialItem,
} from './crmLogic';

const sampleGallery: GalleryMediaItem[] = [
  {
    id: 'g1',
    title: 'Pelaminan Taman Senja Renon',
    category: 'Dekorasi B',
    media_url: '/src/assets/images/gallery_pernikahan_garden_1795440440531.jpg',
    media_type: 'image',
  },
  {
    id: 'g2',
    title: 'Lamaran Intimate Cream',
    category: 'Dekorasi A',
    media_url: '/src/assets/images/gallery_lamaran_intimate_1795440440604.jpg',
    media_type: 'image',
  },
  {
    id: 'g3',
    title: 'Pelaminan Anggrek & Seserahan Sanur',
    category: 'Dekorasi C',
    media_url: '/src/assets/images/gallery_pernikahan_ballroom_1795440440726.jpg',
    media_type: 'image',
  },
  {
    id: 'g4',
    title: 'Tasyakur Sutra Gading & Mirror',
    category: 'Dekorasi Tasyakur',
    media_url: '/src/assets/images/hero_wedding_backdrop_1795440440363.jpg',
    media_type: 'image',
  },
];

const sampleOrders: LeadOrderItem[] = [
  {
    id: 'ORDER-101',
    customer_name: 'Rani & Fajar',
    customer_phone: '081298765432',
    event_date: '2026-12-20',
    event_location: 'Prime Plaza Hotel Sanur, Denpasar',
    package_name: 'Dekorasi Tasyakur',
    order_status: 'Confirmed Order',
    payment_status: 'DP 50%',
    payment_notes: 'DP Rp 1.400.000 via BCA',
    custom_request_notes: 'Dominasi bunga anggrek putih & welcome sign mirror',
  },
  {
    id: 'ORDER-102',
    customer_name: 'Dira & Rizky',
    customer_phone: '6281311112222',
    event_date: '2026-12-20',
    event_location: 'Jimbaran, Badung',
    package_name: 'Dekorasi B',
    order_status: 'Leads',
    payment_status: 'Belum DP',
    payment_notes: '',
    custom_request_notes: 'Minta warna dusty rose',
  },
  {
    id: 'ORDER-103',
    customer_name: 'Salsa & Bagas',
    customer_phone: '085612345678',
    event_date: '2026-11-10',
    event_location: 'Renon, Denpasar Selatan',
    package_name: 'Dekorasi A',
    order_status: 'Selesai',
    payment_status: 'Lunas',
    payment_notes: 'Lunas transfer Mandiri',
    custom_request_notes: 'Acara berjalan lancar',
  },
];

const sampleTestimonials: TestimonialItem[] = [
  {
    id: 'testi-1',
    order_id: 'ORDER-103',
    customer_name: 'Salsa & Bagas',
    event_label: 'Lamaran · Denpasar Selatan',
    rating: 5,
    review_text: 'Backdrop sangat rapi dan sesuai tema warna yang kami mau.',
    status: 'Testimoni Disetujui (Tampil di Web)',
    created_at: '2026-11-12T10:00:00Z',
  },
  {
    id: 'testi-2',
    order_id: 'ORDER-104',
    customer_name: 'Wulan & Arya',
    event_label: 'Resepsi · Gianyar',
    rating: 5,
    review_text: 'Pemasangan tepat waktu dan bunga segar semua.',
    status: 'Menunggu Validasi',
    created_at: '2026-11-20T12:00:00Z',
  },
  {
    id: 'testi-3',
    order_id: 'ORDER-105',
    customer_name: 'Putri & Reza',
    event_label: 'Akad · Badung',
    rating: 4,
    review_text: 'Catatan internal: lampu spotlight sebelah kiri perlu cadangan kabel.',
    status: 'Testimoni Ditolak / Simpan Internal',
    created_at: '2026-11-22T09:00:00Z',
  },
];

test('GALLERY_CATEGORY_OPTIONS and DECORATION_PACKAGES match exact 4 official tiers', () => {
  assert.deepEqual(GALLERY_CATEGORY_OPTIONS, [
    'Dekorasi A',
    'Dekorasi B',
    'Dekorasi C',
    'Dekorasi Tasyakur',
  ]);
  assert.equal(DECORATION_PACKAGES.length, 4);
  assert.deepEqual(
    DECORATION_PACKAGES.map((p) => [p.name, p.priceLabel, p.priceEstimateNumeric]),
    [
      ['Dekorasi A', 'IDR 900.000', 900000],
      ['Dekorasi B', 'IDR 1.750.000', 1750000],
      ['Dekorasi C', 'IDR 2.500.000', 2500000],
      ['Dekorasi Tasyakur', 'IDR 2.800.000', 2800000],
    ]
  );
  assert.equal(normalizeGalleryCategory('Lamaran'), 'Dekorasi A');
  assert.equal(normalizeGalleryCategory('Pernikahan'), 'Dekorasi B');
  assert.equal(normalizeGalleryCategory('Paket Silver Engagement'), 'Dekorasi A');
  assert.equal(normalizeGalleryCategory('Paket Gold Marriage'), 'Dekorasi B');
  assert.equal(normalizeGalleryCategory('Paket Platinum Luxury'), 'Dekorasi C');
  assert.equal(normalizeGalleryCategory('Dekorasi Tasyakur'), 'Dekorasi Tasyakur');
});

test('resolvePackagePreviewImage picks matching gallery photo or uses fallback', () => {
  assert.equal(
    resolvePackagePreviewImage(sampleGallery, 'Dekorasi C', '/fallback-c.jpg'),
    '/src/assets/images/gallery_pernikahan_ballroom_1795440440726.jpg'
  );
  assert.equal(
    resolvePackagePreviewImage(
      sampleGallery.filter((item) => item.category !== 'Dekorasi Tasyakur'),
      'Dekorasi Tasyakur',
      '/fallback-tasyakur.jpg'
    ),
    '/fallback-tasyakur.jpg'
  );
});

test('filterGalleryItems returns all items for Semua and filters specific package category', () => {
  assert.equal(filterGalleryItems(sampleGallery, 'Semua').length, 4);
  const dekorA = filterGalleryItems(sampleGallery, 'Dekorasi A');
  assert.equal(dekorA.length, 1);
  assert.equal(dekorA[0].id, 'g2');
  const dekorC = filterGalleryItems(sampleGallery, 'Dekorasi C');
  assert.equal(dekorC.length, 1);
  assert.equal(dekorC[0].id, 'g3');
  const tasyakur = filterGalleryItems(sampleGallery, 'Dekorasi Tasyakur');
  assert.equal(tasyakur.length, 1);
  assert.equal(tasyakur[0].id, 'g4');
});

test('computeGalleryPagination limits initial view to 6 items and handles load-more / collapse', () => {
  assert.equal(GALLERY_PAGE_SIZE, 6);

  const small = computeGalleryPagination(4, 6);
  assert.deepEqual(small, {
    visibleCount: 4,
    hasMore: false,
    canCollapse: false,
    remainingCount: 0,
  });

  const initialLarge = computeGalleryPagination(14, 6);
  assert.deepEqual(initialLarge, {
    visibleCount: 6,
    hasMore: true,
    canCollapse: false,
    remainingCount: 8,
  });

  const secondPage = computeGalleryPagination(14, 12);
  assert.deepEqual(secondPage, {
    visibleCount: 12,
    hasMore: true,
    canCollapse: false,
    remainingCount: 2,
  });

  const fullyExpanded = computeGalleryPagination(14, 18);
  assert.deepEqual(fullyExpanded, {
    visibleCount: 14,
    hasMore: false,
    canCollapse: true,
    remainingCount: 0,
  });
});

test('computeCrmMetrics aggregates Leads, Confirmed Order, Selesai, and Pending Testimonials accurately', () => {
  const metrics = computeCrmMetrics(sampleOrders, sampleTestimonials);
  assert.deepEqual(metrics, {
    totalLeads: 1,
    totalConfirmed: 1,
    totalCompleted: 1,
    totalPendingTestimonials: 1,
    totalAll: 3,
  });
});

test('WhatsApp URL builders generate unique testimonial link with 1-5 star prompt', () => {
  assert.equal(normalizeWhatsAppNumber('0812-3704-2471'), '6281237042471');
  const pkgUrl = buildPackageWhatsAppUrl('Dekorasi B');
  assert.ok(pkgUrl.startsWith('https://wa.me/6281237042471?text='));

  const tokenLink = buildTestimonialLink('ORDER-123');
  assert.equal(tokenLink, 'https://auliadekorin.id/testimoni?id=ORDER-123');

  const testiUrl = buildTestimonialWhatsAppUrl('Salsa & Bagas', '085612345678', 'ORDER-123');
  const decoded = decodeURIComponent(testiUrl);
  assert.ok(testiUrl.startsWith('https://wa.me/6285612345678?text='));
  assert.ok(decoded.includes('Halo Kak Salsa & Bagas'));
  assert.ok(decoded.includes('https://auliadekorin.id/testimoni?id=ORDER-123'));
  assert.ok(decoded.includes('bintang 1-5'));
});

test('Testimonial moderation helpers expose only approved reviews to public website', () => {
  const approved = getPublicApprovedTestimonials(sampleTestimonials);
  assert.equal(approved.length, 1);
  assert.equal(approved[0].id, 'testi-1');

  const pending = filterTestimonialsByStatus(sampleTestimonials, 'Menunggu Validasi');
  assert.equal(pending.length, 1);
  assert.equal(pending[0].id, 'testi-2');
});

test('buildCalendarMonthGrid detects multi-booking conflict on 2026-12-20', () => {
  const dec2026 = buildCalendarMonthGrid(2026, 11, sampleOrders);
  const dec20 = dec2026.find((cell) => cell.isoDate === '2026-12-20');
  assert.ok(dec20);
  assert.equal(dec20.orders.length, 2);
  assert.equal(dec20.hasScheduleConflict, true);
});

test('Validators and display helpers enforce required fields cleanly', () => {
  assert.equal(getOrderStatusDisplayLabel('Leads'), 'Calon Pelanggan');
  assert.equal(getOrderStatusDisplayLabel('Confirmed Order'), 'Jadwal Terkunci');
  assert.equal(getOrderStatusDisplayLabel('Selesai'), 'Acara Selesai');

  const customerErrors = validateCustomerForm({
    customer_name: '',
    customer_phone: '123',
    event_date: '',
    event_location: '',
    package_name: '',
    order_status: 'Leads',
    payment_status: 'Belum DP',
    payment_notes: '',
    custom_request_notes: '',
  });
  assert.ok(customerErrors.customer_name);

  const galleryErrors = validateGalleryForm({
    title: '',
    category: 'Dekorasi A',
    media_url: 'bad-url',
  });
  assert.ok(galleryErrors.title);
  assert.ok(galleryErrors.media_url);

  const testiErrors = validatePublicTestimonialForm({
    customer_name: '',
    event_label: '',
    rating: 0,
    review_text: 'pendek',
  });
  assert.ok(testiErrors.customer_name);
  assert.ok(testiErrors.rating);
  assert.ok(testiErrors.review_text);

  assert.equal(filterAndSearchOrders(sampleOrders, 'sanur', 'Semua').length, 1);
  assert.ok(formatTodayWita().includes('WITA'));
});

test('normalizeSupabaseUrl strips accidental /rest/v1 or /auth/v1 suffixes', () => {
  assert.equal(
    normalizeSupabaseUrl('https://demo123.supabase.co/rest/v1'),
    'https://demo123.supabase.co'
  );
  assert.equal(
    normalizeSupabaseUrl('https://demo123.supabase.co/auth/v1/'),
    'https://demo123.supabase.co'
  );
  assert.equal(
    normalizeSupabaseUrl('https://demo123.supabase.co/'),
    'https://demo123.supabase.co'
  );
  assert.equal(normalizeSupabaseUrl(''), '');
});

test('Calendar schedule formatting and safe Supabase Storage file naming work accurately', () => {
  assert.equal(formatIndonesianDayDate('2026-12-20'), 'Minggu, 20 Des 2026');
  assert.equal(formatSetupTimeWita('08:30'), 'Pemasangan: 08:30 WITA');
  assert.equal(formatSetupTimeWita(''), 'Pemasangan: 09:00 WITA');
  assert.equal(SETUP_TARGET_LABEL, 'Selesai H-3 Jam Sebelum Acara');
  assert.equal(
    buildSafeStorageFileName('Pelaminan Mawar & Cream (Final).PNG', 1700000000),
    'gallery-1700000000-pelaminan-mawar-cream-final.png'
  );
});

test('Period filters (Month & Year) filter orders and testimonials accurately', () => {
  assert.equal(MONTH_FILTER_OPTIONS.length, 13);
  assert.deepEqual(YEAR_FILTER_OPTIONS, ['Semua Tahun', '2025', '2026', '2027']);

  assert.equal(filterOrdersByPeriod(sampleOrders, 'Semua Bulan', 'Semua Tahun').length, 3);
  const dec2026 = filterOrdersByPeriod(sampleOrders, 'Desember', '2026');
  assert.equal(dec2026.length, 2);
  const novAllYears = filterOrdersByPeriod(sampleOrders, 'November', 'Semua Tahun');
  assert.equal(novAllYears.length, 1);
  assert.equal(novAllYears[0].id, 'ORDER-103');
  assert.equal(filterOrdersByPeriod(sampleOrders, 'Semua Bulan', '2025').length, 0);

  const novTesti = filterTestimonialsByPeriod(sampleTestimonials, sampleOrders, 'November', '2026');
  assert.equal(novTesti.length, 3);
  assert.equal(filterTestimonialsByPeriod(sampleTestimonials, sampleOrders, 'Januari', '2025').length, 0);
});

test('computeRepeatOrderMap identifies 1st order vs Repeat Order with history text', () => {
  const repeatDataset: LeadOrderItem[] = [
    ...sampleOrders,
    {
      id: 'ORDER-104',
      customer_name: 'Salsa & Bagas',
      customer_phone: '6285612345678',
      event_date: '2025-11-08',
      event_location: 'Renon, Denpasar',
      package_name: 'Dekorasi A',
      order_status: 'Selesai',
      payment_status: 'Lunas',
      payment_notes: '',
      custom_request_notes: '',
    },
  ];
  const map = computeRepeatOrderMap(repeatDataset);
  assert.equal(map['ORDER-104'].badgeLabel, 'Pemesanan ke-1 (Baru)');
  assert.equal(map['ORDER-104'].isRepeat, false);
  assert.equal(map['ORDER-104'].historyText, '');

  assert.equal(map['ORDER-103'].badgeLabel, 'Pemesanan ke-2 (Repeat Order / Pelanggan Setia)');
  assert.equal(map['ORDER-103'].isRepeat, true);
  assert.equal(map['ORDER-103'].historyText, 'Riwayat: Dekorasi A (Nov 2025)');
});

test('computeFieldTargetEstimate calculates setup completion and H-3 target by package', () => {
  const dekorB = computeFieldTargetEstimate('09:00', 'Dekorasi B');
  assert.equal(dekorB.setupTimeLabel, '09:00 WITA');
  assert.equal(dekorB.prepHours, 3);
  assert.equal(dekorB.estimatedFinishWita, '12:00 WITA');
  assert.equal(dekorB.shortTargetLabel, 'Selesai H-3 Jam');
  assert.equal(dekorB.targetRuleLabel, 'Selesai H-3 Jam Sebelum Acara');

  const dekorA = computeFieldTargetEstimate('08:30', 'Dekorasi A');
  assert.equal(dekorA.prepHours, 2);
  assert.equal(dekorA.estimatedFinishWita, '10:30 WITA');

  const tasyakur = computeFieldTargetEstimate('22:00', 'Dekorasi Tasyakur');
  assert.equal(tasyakur.prepHours, 3);
  assert.equal(tasyakur.estimatedFinishWita, '01:00 WITA');
});

test('computeSetupScheduleBadge distinguishes H-1 Malam and H-0 hours before event', () => {
  const h1Malam = computeSetupScheduleBadge({
    event_date: '2026-12-15',
    event_time: '15:00',
    setup_date: '2026-12-14',
    setup_time: '20:00',
  });
  assert.equal(h1Malam.mode, 'H-1');
  assert.equal(h1Malam.badgeLabel, 'Pemasangan H-1 Malam (14 Des, 20:00 WITA)');

  const h0Pagi = computeSetupScheduleBadge({
    event_date: '2026-12-15',
    event_time: '15:00',
    setup_date: '2026-12-15',
    setup_time: '08:00',
  });
  assert.equal(h0Pagi.mode, 'H-0');
  assert.equal(h0Pagi.hoursBeforeEvent, 7);
  assert.equal(h0Pagi.badgeLabel, 'Pemasangan H-0 (7 Jam Sebelum Acara)');

  const invalidSetup = validateCustomerForm({
    customer_name: 'Tes',
    customer_phone: '08123456789',
    event_date: '2026-12-15',
    event_time: '10:00',
    setup_date: '2026-12-16',
    setup_time: '08:00',
    event_location: 'Denpasar',
    package_name: 'Dekorasi B',
    order_status: 'Leads',
    payment_status: 'Belum DP',
    payment_notes: '',
    custom_request_notes: '',
  });
  assert.ok(invalidSetup.setup_date);
});

test('Supabase DB status mappers convert UI statuses to and from canonical SQL constraints', () => {
  assert.equal(toDbOrderStatus('Leads'), 'Leads / Tanya-tanya');
  assert.equal(toDbOrderStatus('Confirmed Order'), 'Confirmed Order / Jadwal Terkunci');
  assert.equal(toDbOrderStatus('Selesai'), 'Acara Selesai');

  assert.equal(fromDbOrderStatus('Leads / Tanya-tanya'), 'Leads');
  assert.equal(fromDbOrderStatus('Confirmed Order / Jadwal Terkunci'), 'Confirmed Order');
  assert.equal(fromDbOrderStatus('Acara Selesai'), 'Selesai');

  assert.equal(toDbTestimonialStatus('Testimoni Disetujui (Tampil di Web)'), 'Disetujui');
  assert.equal(toDbTestimonialStatus('Menunggu Validasi'), 'Menunggu Validasi');
  assert.equal(toDbTestimonialStatus('Testimoni Ditolak / Simpan Internal'), 'Simpan Internal');

  assert.equal(fromDbTestimonialStatus('Disetujui'), 'Testimoni Disetujui (Tampil di Web)');
  assert.equal(fromDbTestimonialStatus('Menunggu Validasi'), 'Menunggu Validasi');
  assert.equal(fromDbTestimonialStatus('Simpan Internal'), 'Testimoni Ditolak / Simpan Internal');
});

test('Customer complaint helpers validate form, filter by status, and build WA follow-up URL', () => {
  assert.deepEqual(COMPLAINT_CATEGORY_OPTIONS, [
    'Warna/Konsep',
    'Bunga/Properti',
    'Keterlambatan',
    'Pelayanan Tim',
  ]);
  assert.deepEqual(COMPLAINT_STATUS_OPTIONS, ['Baru', 'Sedang Diproses', 'Selesai']);
  assert.equal(normalizeComplaintStatus('Diproses'), 'Sedang Diproses');

  const invalid = validatePublicComplaintForm({
    contact_or_order: '',
    customer_name: '',
    whatsapp_number: '123',
    order_id: '',
    complaint_category: 'Warna/Konsep',
    description: 'Pendek',
    evidence_image_url: '',
  });
  assert.ok(invalid.contact_or_order);
  assert.ok(invalid.whatsapp_number);
  assert.ok(invalid.customer_name);
  assert.ok(invalid.description);

  const valid = validatePublicComplaintForm({
    contact_or_order: '081234567890',
    customer_name: 'Aisyah & Farhan',
    whatsapp_number: '081234567890',
    order_id: 'ORDER-102',
    complaint_category: 'Bunga/Properti',
    description: 'Standing flower sisi kiri kurang segar, mohon segera diganti sebelum acara.',
    evidence_image_url: '',
  });
  assert.deepEqual(valid, {});

  const items: CustomerComplaintItem[] = [
    {
      id: 'c1',
      order_id: 'ORDER-102',
      customer_name: 'Aisyah & Farhan',
      whatsapp_number: '081345678912',
      complaint_category: 'Warna/Konsep',
      description: 'Warna tirai kurang warm rose.',
      evidence_image_url: '',
      status: 'Baru',
      admin_notes: '',
      created_at: '2026-11-30T09:00:00Z',
    },
    {
      id: 'c2',
      order_id: 'ORDER-104',
      customer_name: 'Melati & Dimas',
      whatsapp_number: '081234567801',
      complaint_category: 'Bunga/Properti',
      description: 'Bunga layu.',
      evidence_image_url: '',
      status: 'Selesai',
      admin_notes: 'Sudah diganti.',
      created_at: '2026-11-29T09:00:00Z',
    },
  ];
  assert.equal(filterComplaintsByStatus(items, 'Semua').length, 2);
  assert.equal(filterComplaintsByStatus(items, 'Baru').length, 1);
  assert.equal(filterComplaintsByStatus(items, 'Selesai').length, 1);

  const waUrl = buildComplaintWhatsAppUrl(items[0]);
  assert.match(waUrl, /^https:\/\/wa\.me\/6281345678912\?text=/);
  assert.ok(decodeURIComponent(waUrl).includes('ORDER-102'));
});
