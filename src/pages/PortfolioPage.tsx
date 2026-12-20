import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldAlert,
  Star,
} from 'lucide-react';
import { PortfolioHeader } from '../components/PortfolioHeader';
import { ResilientImage } from '../components/ResilientImage';
import { LightboxModal } from '../components/LightboxModal';
import { TestimonialModal } from '../components/TestimonialModal';
import {
  fetchApprovedPublicTestimonials,
  fetchGalleryMedia,
  subscribeToRealtimeUpdates,
} from '../lib/supabase';
import {
  buildConsultationWhatsAppUrl,
  BUSINESS_WHATSAPP_NUMBER,
  computeGalleryPagination,
  filterGalleryItems,
  GALLERY_PAGE_SIZE,
  resolvePackagePreviewImage,
  type GalleryCategory,
  type GalleryMediaItem,
  type TestimonialItem,
} from '../utils/crmLogic';

interface PortfolioPageProps {
  onNavigate: (path: string) => void;
}

const HERO_IMAGE_PATH = '/assets/aistudio/image_82de0cb5.png';
const CATEGORY_TABS: GalleryCategory[] = [
  'Semua',
  'Dekorasi A',
  'Dekorasi B',
  'Dekorasi C',
  'Dekorasi Tasyakur',
];

export interface EditablePackageItem {
  id: string;
  name: string;
  price: string;
  badge?: string;
  categoryTarget: Exclude<GalleryCategory, 'Semua'>;
  fallbackImage: string;
  inclusions: string[];
  whatsappMsg: string;
}

// === AREA EDIT DATA PAKET & FASILITAS AULIA DEKORIN (UBAH/TAMBAH DI SINI) ===
export const PACKAGES_DATA: EditablePackageItem[] = [
  {
    id: 'dekorasi-a',
    name: 'Dekorasi A',
    price: 'IDR 900.000',
    categoryTarget: 'Dekorasi A',
    fallbackImage: '/src/assets/images/gallery_lamaran_intimate_1795440440604.jpg',
    inclusions: [
      'Dekorasi ± 3m (artificial flowers)',
      '2 kursi tiffany',
      'Karpet permadani',
      'Lighting & standing flowers',
      'Free request warna bunga (selama persediaan ada)',
    ],
    whatsappMsg:
      'Halo Aulia Dekorin, saya ingin konsultasi & memesan paket Dekorasi A (IDR 900.000). Mohon info ketersediaan jadwal ya.',
  },
  {
    id: 'dekorasi-b',
    name: 'Dekorasi B',
    price: 'IDR 1.750.000',
    categoryTarget: 'Dekorasi B',
    fallbackImage: '/src/assets/images/gallery_pernikahan_garden_1795440440531.jpg',
    inclusions: [
      'Dekorasi ± 3m (artificial flowers)',
      '2 kursi tiffany / sofa pelaminan',
      'Karpet & lighting',
      'Standing flowers',
      'Free request warna bunga (selama persediaan ada)',
    ],
    whatsappMsg:
      'Halo Aulia Dekorin, saya tertarik dengan paket Dekorasi B (IDR 1.750.000). Mohon info detail desain & ketersediaan tanggal ya.',
  },
  {
    id: 'dekorasi-c',
    name: 'Dekorasi C',
    price: 'IDR 2.500.000',
    badge: 'Populer',
    categoryTarget: 'Dekorasi C',
    fallbackImage: '/src/assets/images/gallery_pernikahan_ballroom_1795440440726.jpg',
    inclusions: [
      'Dekorasi ± 3m (artificial flowers)',
      '2 kursi tiffany',
      'Karpet permadani & lighting',
      'Standing seserahan 4 pcs',
      'Free request warna bunga (selama persediaan ada)',
    ],
    whatsappMsg:
      'Halo Aulia Dekorin, saya ingin konsultasi & memesan paket Dekorasi C (IDR 2.500.000). Mohon info ketersediaan jadwal ya.',
  },
  {
    id: 'dekorasi-tasyakur',
    name: 'Dekorasi Tasyakur',
    price: 'IDR 2.800.000',
    categoryTarget: 'Dekorasi Tasyakur',
    fallbackImage: '/src/assets/images/hero_wedding_backdrop_1795440440363.jpg',
    inclusions: [
      'Dekorasi ± 3m (artificial flowers)',
      '2 kursi tiffany',
      'Karpet permadani / rumput sintetis & lighting',
      'Welcome sign mirror & board',
      'Free request warna bunga (selama persediaan ada)',
      'Free ongkir (radius 4 km)',
    ],
    whatsappMsg:
      'Halo Aulia Dekorin, saya ingin konsultasi paket Dekorasi Tasyakur (IDR 2.800.000) untuk acara kami. Mohon info ketersediaan tanggal ya.',
  },
];

export function PortfolioPage({ onNavigate }: PortfolioPageProps) {
  const [galleryItems, setGalleryItems] = useState<GalleryMediaItem[]>([]);
  const [approvedTestimonials, setApprovedTestimonials] = useState<TestimonialItem[]>([]);
  const [loadingGallery, setLoadingGallery] = useState(true);
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('Semua');
  const [visibleGalleryCount, setVisibleGalleryCount] = useState<number>(GALLERY_PAGE_SIZE);
  const [selectedItem, setSelectedItem] = useState<GalleryMediaItem | null>(null);
  const [selectedTestimonial, setSelectedTestimonial] = useState<TestimonialItem | null>(null);
  const [testimonialPage, setTestimonialPage] = useState(0);

  useEffect(() => {
    let mounted = true;

    const loadGallery = async () => {
      const galleryRes = await fetchGalleryMedia();
      if (mounted) {
        setGalleryItems(galleryRes.items);
      }
    };

    const loadTestimonials = async () => {
      const approved = await fetchApprovedPublicTestimonials();
      if (mounted) {
        setApprovedTestimonials(approved);
      }
    };

    Promise.all([loadGallery(), loadTestimonials()]).finally(() => {
      if (mounted) {
        setLoadingGallery(false);
      }
    });

    const unsubscribe = subscribeToRealtimeUpdates({
      onGalleryChange: () => {
        void loadGallery();
      },
      onOrdersChange: () => {
        void loadTestimonials();
      },
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const filteredItems = useMemo(
    () => filterGalleryItems(galleryItems, activeCategory),
    [galleryItems, activeCategory]
  );

  const galleryPagination = useMemo(
    () => computeGalleryPagination(filteredItems.length, visibleGalleryCount, GALLERY_PAGE_SIZE),
    [filteredItems.length, visibleGalleryCount]
  );

  const visibleGalleryItems = useMemo(
    () => filteredItems.slice(0, galleryPagination.visibleCount),
    [filteredItems, galleryPagination.visibleCount]
  );

  const displayedTestimonials = approvedTestimonials;

  const handleSelectGalleryCategory = (category: GalleryCategory) => {
    setActiveCategory(category);
    setVisibleGalleryCount(GALLERY_PAGE_SIZE);
  };

  const handleViewPackageGallery = (categoryTarget: Exclude<GalleryCategory, 'Semua'>) => {
    setActiveCategory(categoryTarget);
    setVisibleGalleryCount(GALLERY_PAGE_SIZE);
    const targetEl = document.getElementById('katalog-galeri');
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const testimonialsPerSlide = 3;
  const totalTestimonialSlides = Math.max(
    1,
    Math.ceil(displayedTestimonials.length / testimonialsPerSlide)
  );
  const safeSlideIndex = Math.min(testimonialPage, totalTestimonialSlides - 1);
  const visibleTestimonials = displayedTestimonials.slice(
    safeSlideIndex * testimonialsPerSlide,
    safeSlideIndex * testimonialsPerSlide + testimonialsPerSlide
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#182825]">
      <PortfolioHeader onNavigate={onNavigate} />

      <main className="flex-1">
        {/* Hero Split Section */}
        <section id="beranda" className="border-b border-[#E6DDD0]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between py-2">
                <div className="space-y-6">
                  <p className="text-xs font-medium tracking-widest uppercase text-[#9F4A54]">
                    Atelier Dekorasi Pernikahan & Lamaran
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-[#182825] text-balance">
                    Merangkai Ruang Sakral yang Hangat & Abadi
                  </h1>
                  <p className="text-base text-[#4A5552] leading-relaxed max-w-xl">
                    Aulia Dekorin merancang pelaminan pernikahan dan backdrop lamaran intim dengan
                    kurasi detail arsitektural yang disesuaikan secara personal dengan karakter
                    acara sakral Anda.
                  </p>
                </div>

                <div className="pt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#katalog-galeri"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#9F4A54] text-white text-sm font-semibold hover:bg-[#873B44] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4A54]"
                  >
                    <span>Lihat Katalog Digital</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href={buildConsultationWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-[#D8CEC0] bg-white/80 text-sm font-semibold text-[#182825] hover:border-[#9F4A54] hover:text-[#9F4A54] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4 text-[#9F4A54]" aria-hidden="true" />
                    <span>Konsultasi Paket via WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-[340px] sm:h-[440px] lg:h-[520px] rounded-2xl overflow-hidden border border-[#E6DDD0] bg-[#F3EDE3]">
                  <ResilientImage
                    src={HERO_IMAGE_PATH}
                    alt="Dekorasi pelaminan outdoor putih Aulia Dekorin dengan bunga segar dan payung dekoratif di taman"
                    fallbackTitle="Aulia Dekorin Grand Pelaminan"
                    className="w-full h-full object-cover object-[50%_62%]"
                  />
                </div>
              </div>
            </div>

            {/* Bilah Keunggulan Layanan (Highlights Bar - 4 Kartu) */}
            <div className="mt-12 pt-8 border-t border-[#E6DDD0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="rounded-xl border border-[#E6DDD0] bg-white/80 p-5">
                <p className="font-display text-2xl font-semibold text-[#182825] tabular-nums leading-snug">
                  140+ Pernikahan & Lamaran
                </p>
                <p className="text-xs text-[#5C6662] mt-2 leading-relaxed">
                  Tertangani secara profesional sejak 2021
                </p>
              </div>
              <div className="rounded-xl border border-[#E6DDD0] bg-white/80 p-5">
                <p className="font-display text-2xl font-semibold text-[#182825] leading-snug">
                  Custom Desain & Tema Sesuai Keinginanmu
                </p>
                <p className="text-xs text-[#5C6662] mt-2 leading-relaxed">
                  Bebas menentukan konsep pelaminan, paduan warna bunga, hingga tata letak sesuai
                  impian acara sakralmu
                </p>
              </div>
              <div className="rounded-xl border border-[#E6DDD0] bg-white/80 p-5">
                <p className="font-display text-2xl font-semibold text-[#182825] leading-snug">
                  Area Denpasar Bali & Sekitarnya
                </p>
                <p className="text-xs text-[#5C6662] mt-2 leading-relaxed">
                  Gratis survei venue & konsultasi tata ruang di Denpasar, Badung, Gianyar
                </p>
              </div>
              <div className="rounded-xl border border-[#E6DDD0] bg-white/80 p-5">
                <p className="font-display text-2xl font-semibold text-[#182825] leading-snug">
                  Tepat Waktu
                </p>
                <p className="text-xs text-[#5C6662] mt-2 leading-relaxed">
                  Pemasangan selesai minimal H-3 jam sebelum acara dimulai
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Daftar Paket Dekorasi & Estimasi Harga (Tepat di bawah Hero & Bilah Keunggulan) */}
        <section id="paket" className="py-16 lg:py-24 bg-[#F3EDE3]/60 border-b border-[#E6DDD0]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium tracking-widest uppercase text-[#9F4A54]">
                Transparansi Investasi
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#182825] mt-2 text-balance">
                Pilihan Paket Dekorasi & Estimasi Harga
              </h2>
              <p className="text-sm text-[#4A5552] mt-2 leading-relaxed">
                Setiap paket dapat disesuaikan kembali dengan ukuran venue, palet warna bunga,
                dan kebutuhan tambahan keluarga.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
              {PACKAGES_DATA.map((pkg) => {
                const whatsappHref = `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}?text=${encodeURIComponent(pkg.whatsappMsg)}`;
                const previewImageUrl = resolvePackagePreviewImage(
                  galleryItems,
                  pkg.categoryTarget,
                  pkg.fallbackImage
                );
                const isPopular = Boolean(pkg.badge);

                return (
                  <article
                    key={pkg.id}
                    data-testid={`package-card-${pkg.id}`}
                    className={`rounded-2xl overflow-hidden flex flex-col bg-white text-[#182825] border transition-shadow duration-200 hover:shadow-md ${
                      isPopular
                        ? 'border-[#9F4A54]/45 ring-1 ring-[#9F4A54]/15'
                        : 'border-[#E6DDD0]'
                    }`}
                  >
                    {/* Bagian Atas Kartu: Foto Full-Bleed Tanpa Teks Tengah */}
                    <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#F3EDE3] shrink-0">
                      <ResilientImage
                        src={previewImageUrl}
                        alt={`Contoh dekorasi ${pkg.name} Aulia Dekorin`}
                        fallbackTitle={pkg.name}
                        className="w-full h-full object-cover"
                      />
                      {pkg.badge && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#9F4A54] text-white text-[11px] font-semibold tracking-wide shadow-xs">
                          {pkg.badge}
                        </span>
                      )}
                    </div>

                    {/* Bagian Bawah Kartu: Konten Paket Kontras Bersih */}
                    <div className="p-5 sm:p-6 bg-white flex-1 flex flex-col">
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-[#182825]">
                          {pkg.name}
                        </h3>
                        <p className="font-display text-2xl font-bold text-[#9F4A54] mt-1.5 pb-4 border-b border-[#EFE7DB] tabular-nums">
                          {pkg.price}
                        </p>

                        <ul className="mt-4 space-y-2.5 mb-6">
                          {pkg.inclusions.map((feat) => (
                            <li
                              key={feat}
                              className="flex items-start gap-2.5 text-sm leading-snug text-[#313E3A]"
                            >
                              <Check
                                className="w-4 h-4 shrink-0 mt-0.5 text-[#9F4A54]"
                                aria-hidden="true"
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-auto pt-4 border-t border-[#F3EDE3] space-y-2.5">
                        <button
                          type="button"
                          onClick={() => handleViewPackageGallery(pkg.categoryTarget)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D8CEC0] bg-[#FAF7F2] text-[#182825] text-xs font-semibold hover:border-[#9F4A54] hover:text-[#9F4A54] transition-colors duration-150"
                        >
                          <span>Lihat Contoh Dekorasinya</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </button>

                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#9F4A54] text-white text-sm font-semibold text-center hover:bg-[#873B44] transition-colors duration-150"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Pesan Paket Ini via WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Katalog Galeri Digital Section (Di bawah Pilihan Paket) */}
        <section id="katalog-galeri" className="py-16 lg:py-24 border-b border-[#E6DDD0]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-widest uppercase text-[#B5893E]">
                  Portofolio Karya
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#182825] mt-2 text-balance">
                  Katalog Galeri Digital
                </h2>
                <p className="text-sm text-[#4A5552] mt-2 leading-relaxed">
                  Dokumentasi instalasi nyata Dekorasi A, Dekorasi B, Dekorasi C, dan Dekorasi
                  Tasyakur di Denpasar, Badung, serta Gianyar.
                </p>
              </div>

              {/* Segmented Category Filter Controls */}
              <div
                role="tablist"
                aria-label="Filter kategori galeri"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFE7DB] rounded-lg border border-[#E2D6C5] self-start max-w-full"
              >
                {CATEGORY_TABS.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectGalleryCategory(category)}
                      className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-white text-[#182825] shadow-xs'
                          : 'text-[#5C6662] hover:text-[#182825]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {loadingGallery ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="aspect-[4/3] rounded-2xl bg-[#EFE7DB] animate-pulse border border-[#E6DDD0]"
                  />
                ))}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-[#E6DDD0] bg-[#F3EDE3] p-12 text-center">
                <p className="font-display text-2xl font-semibold text-[#182825]">
                  Belum ada foto untuk kategori {activeCategory}
                </p>
                <p className="text-sm text-[#5C6662] mt-2">
                  Pilih kategori lain atau hubungi tim kami melalui WhatsApp untuk melihat
                  referensi desain terbaru.
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectGalleryCategory('Semua')}
                  className="mt-5 px-5 py-2.5 rounded-lg bg-[#9F4A54] text-white text-xs font-semibold hover:bg-[#873B44] transition-colors"
                >
                  Tampilkan Semua Karya
                </button>
              </div>
            ) : (
              <>
                <div
                  data-testid="gallery-grid"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {visibleGalleryItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      aria-label={`Lihat detail ${item.title}`}
                      className="group relative text-left rounded-2xl overflow-hidden border border-[#E6DDD0] bg-[#F3EDE3] aspect-[4/3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4A54]"
                    >
                      <ResilientImage
                        src={item.media_url}
                        alt={item.title}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#182825]/80 via-[#182825]/20 to-transparent opacity-90 transition-opacity duration-200" />
                      <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4">
                        <div>
                          <p className="text-xs text-[#F3EDE3]/90">
                            {item.category} · Aulia Dekorin
                          </p>
                          <h3 className="font-display text-xl sm:text-2xl font-semibold text-white mt-0.5">
                            {item.title}
                          </h3>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {(galleryPagination.hasMore || galleryPagination.canCollapse) && (
                  <div className="mt-8 flex justify-center">
                    {galleryPagination.hasMore ? (
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleGalleryCount((prev) => prev + GALLERY_PAGE_SIZE)
                        }
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#D8CEC0] bg-white text-[#182825] text-sm font-semibold hover:border-[#9F4A54] hover:text-[#9F4A54] transition-colors duration-150 shadow-xs"
                      >
                        <span>Lihat Lebih Banyak Foto</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setVisibleGalleryCount(GALLERY_PAGE_SIZE)}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#D8CEC0] bg-[#FAF7F2] text-[#182825] text-sm font-semibold hover:border-[#9F4A54] hover:text-[#9F4A54] transition-colors duration-150"
                      >
                        <span>Tampilkan Lebih Sedikit</span>
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Slider Testimoni Klien & Modal Pop-Up (Proteksi Overflow Teks) */}
        <section className="py-16 lg:py-20 border-b border-[#E6DDD0]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="max-w-xl">
                <p className="text-xs font-medium tracking-widest uppercase text-[#B5893E]">
                  Cerita Pasangan
                </p>
                <h2 className="font-display text-3xl font-semibold text-[#182825] mt-2">
                  Kesan Klien Setelah Hari Bahagia
                </h2>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="text-xs font-mono-tabular text-[#5C6662] mr-1">
                  {safeSlideIndex + 1} / {totalTestimonialSlides}
                </span>
                <button
                  type="button"
                  onClick={() => setTestimonialPage((prev) => Math.max(0, prev - 1))}
                  disabled={safeSlideIndex === 0}
                  aria-label="Testimoni sebelumnya"
                  className="w-9 h-9 rounded-lg border border-[#D8CEC0] bg-white text-[#182825] flex items-center justify-center hover:border-[#9F4A54] disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialPage((prev) => Math.min(totalTestimonialSlides - 1, prev + 1))
                  }
                  disabled={safeSlideIndex >= totalTestimonialSlides - 1}
                  aria-label="Testimoni berikutnya"
                  className="w-9 h-9 rounded-lg border border-[#D8CEC0] bg-white text-[#182825] flex items-center justify-center hover:border-[#9F4A54] disabled:opacity-40 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {visibleTestimonials.length === 0 ? (
              <div className="rounded-2xl border border-[#E6DDD0] bg-white p-10 text-center">
                <p className="font-display text-xl font-semibold text-[#182825]">
                  Belum ada testimoni tervalidasi untuk ditampilkan
                </p>
                <p className="text-sm text-[#5C6662] mt-1.5">
                  Ulasan pasangan yang telah disetujui admin akan tampil otomatis di bagian ini.
                </p>
              </div>
            ) : (
              <div
                data-testid="testimonials-slider-grid"
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                {visibleTestimonials.map((item) => (
                  <blockquote
                    key={item.id}
                    className="rounded-2xl border border-[#E6DDD0] bg-white p-6 flex flex-col justify-between gap-5 min-w-0"
                  >
                    <div className="space-y-3 min-w-0">
                      <div
                        className="flex items-center gap-1 text-[#B5893E]"
                        aria-label={`Rating ${item.rating} dari 5`}
                      >
                        {Array.from({ length: item.rating }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className="w-3.5 h-3.5"
                            fill="currentColor"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <p className="text-sm text-[#313E3A] leading-relaxed line-clamp-4 break-words">
                        “{item.review_text}”
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedTestimonial(item)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#9F4A54] hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4A54]"
                      >
                        <span>Baca Selengkapnya</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                    <footer className="pt-4 border-t border-[#EFE7DB] min-w-0">
                      <p className="font-display text-lg font-semibold text-[#182825] break-words">
                        {item.customer_name}
                      </p>
                      <p className="text-xs text-[#5C6662] mt-0.5 break-words">{item.event_label}</p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="kontak" className="bg-[#182825] text-[#FAF7F2]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/15">
            <div className="md:col-span-5 space-y-3">
              <p className="font-display text-3xl font-semibold tracking-tight">Aulia Dekorin</p>
              <p className="text-sm text-[#D8D2C7] leading-relaxed max-w-sm">
                Atelier jasa dekorasi pernikahan dan lamaran di Denpasar, Bali. Merancang pelaminan
                serta backdrop intim yang selaras dengan karakter acara sakral Anda.
              </p>
            </div>

            <div className="md:col-span-4 space-y-3 text-sm text-[#D8D2C7]">
              <p className="font-semibold text-white">Workshop & Jam Operasional</p>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#E3C17B]" aria-hidden="true" />
                <span>Denpasar, Bali (Melayani Denpasar, Badung, Gianyar, & sekitarnya)</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#E3C17B]" aria-hidden="true" />
                <span>Setiap Hari · 08.00 – 20.00 WITA</span>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3 text-sm text-[#D8D2C7]">
              <p className="font-semibold text-white">Kontak & Instagram Resmi</p>
              <a
                href={buildConsultationWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-[#E3C17B]" aria-hidden="true" />
                <span className="font-mono-tabular">+62 812-3704-2471</span>
              </a>
              <a
                href="https://www.instagram.com/auliadekorin/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4 text-[#E3C17B]" aria-hidden="true" />
                <span>@auliadekorin</span>
              </a>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#BEB7AA]">
            <p>© 2026 Aulia Dekorin. Seluruh hak cipta dilindungi.</p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate('/komplain')}
                className="inline-flex items-center gap-1.5 text-[#D8D2C7] hover:text-white transition-colors underline underline-offset-4"
              >
                <span>Layanan Komplain Pelanggan</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="inline-flex items-center gap-1.5 text-[#D8D2C7] hover:text-white transition-colors underline underline-offset-4"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Portal CRM Admin</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Quick Action Stack: Layanan Komplain & Chat WhatsApp */}
      <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('/komplain')}
          aria-label="Buka Layanan Komplain Pelanggan"
          className="inline-flex items-center gap-2 h-11 px-4 rounded-full bg-[#9F4A54] text-white border border-white/25 shadow-lg hover:bg-[#873B44] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4A54]"
        >
          <ShieldAlert className="w-4 h-4 text-[#FAF7F2] shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold whitespace-nowrap">Layanan Komplain</span>
        </button>

        <a
          href={buildConsultationWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Konsultasi Cepat via WhatsApp"
          className="inline-flex items-center gap-2 h-11 px-4 rounded-full bg-[#182825] text-white border border-[#B5893E]/60 shadow-lg hover:bg-[#243B37] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#182825]"
        >
          <MessageCircle className="w-4 h-4 text-[#E3C17B] shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold whitespace-nowrap">Chat WhatsApp</span>
        </a>
      </div>

      <LightboxModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      <TestimonialModal
        testimonial={selectedTestimonial}
        onClose={() => setSelectedTestimonial(null)}
      />
    </div>
  );
}
