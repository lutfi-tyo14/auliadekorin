import { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { buildConsultationWhatsAppUrl } from '../utils/crmLogic';

interface PortfolioHeaderProps {
  onNavigate?: (path: string) => void;
}

export function PortfolioHeader({ onNavigate: _onNavigate }: PortfolioHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const waUrl = buildConsultationWhatsAppUrl();

  const navItems = [
    { label: 'Beranda', href: '#beranda' },
    { label: 'Katalog', href: '#katalog-galeri' },
    { label: 'Paket', href: '#paket' },
    { label: 'Kontak', href: '#kontak' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E6DDD0]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#beranda"
          className="font-display text-2xl font-semibold tracking-tight text-[#182825] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9F4A54]"
        >
          Aulia Dekorin
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#4A5552] hover:text-[#9F4A54] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9F4A54]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#9F4A54] text-white text-xs font-semibold hover:bg-[#873B44] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F4A54]"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Konsultasi WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E6DDD0] text-[#182825] hover:bg-[#F3EDE3] transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-[#E6DDD0] bg-[#FAF7F2] px-5 py-4 space-y-2"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 text-sm font-medium text-[#182825] hover:text-[#9F4A54]"
            >
              {item.label}
            </a>
          ))}
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#9F4A54] text-white text-sm font-semibold"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Konsultasi WhatsApp</span>
          </a>
        </nav>
      )}
    </header>
  );
}
