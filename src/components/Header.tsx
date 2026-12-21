import { useState } from 'react';
import { ChevronDown, Menu, ShoppingBag, X } from 'lucide-react';
import type { AppView, CategoryId } from '../types';
import { MEGA_MENU_GROUPS } from '../data/seedData';

interface HeaderProps {
  activeView: AppView;
  cartCount: number;
  onNavigate: (view: AppView) => void;
  onSelectCategory: (category: CategoryId, family?: string) => void;
  onOpenCart: () => void;
}

export function Header({
  activeView,
  cartCount,
  onNavigate,
  onSelectCategory,
  onOpenCart,
}: HeaderProps) {
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);

  const handleNavClick = (view: AppView, category?: CategoryId) => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
    if (category) {
      onSelectCategory(category);
    } else {
      onNavigate(view);
    }
  };

  return (
    <div className="sticky top-0 z-40 w-full bg-white">
      {bannerVisible && (
        <div className="hidden h-8 items-center justify-between bg-[#111111] px-4 text-xs text-white/90 sm:flex lg:px-8">
          <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4">
            <p className="truncate">
              Gratis ongkir Jabodetabek untuk pembelian di atas Rp5.000.000 · Gunakan kode{' '}
              <span className="font-mono font-medium text-[#FF6B00]">HEMAT500</span>
            </p>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              aria-label="Tutup pengumuman"
              className="shrink-0 p-1 text-white/70 transition-colors hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <header
        className="relative border-b border-[#E5E5E5] bg-white"
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 lg:h-[72px] lg:px-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-[#111111] transition-opacity hover:opacity-80 lg:text-xl"
          >
            Pusat Komputer
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-7 text-sm font-medium text-[#444444] md:flex"
          >
            <button
              type="button"
              onMouseEnter={() => setMegaOpen(true)}
              onClick={() => handleNavClick('catalog', 'all')}
              aria-expanded={megaOpen}
              className={`flex shrink-0 items-center gap-1 whitespace-nowrap py-1 transition-colors hover:text-[#111111] ${
                activeView === 'catalog'
                  ? 'border-b-2 border-[#FF6B00] text-[#111111]'
                  : 'border-b-2 border-transparent'
              }`}
            >
              Katalog
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('catalog', 'laptop')}
              className="shrink-0 whitespace-nowrap border-b-2 border-transparent py-1 transition-colors hover:text-[#111111]"
            >
              Laptop
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('catalog', 'monitor')}
              className="shrink-0 whitespace-nowrap border-b-2 border-transparent py-1 transition-colors hover:text-[#111111]"
            >
              Monitor &amp; PC
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('b2b')}
              className={`shrink-0 whitespace-nowrap py-1 transition-colors hover:text-[#111111] ${
                activeView === 'b2b'
                  ? 'border-b-2 border-[#FF6B00] text-[#111111]'
                  : 'border-b-2 border-transparent'
              }`}
            >
              B2B
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('admin')}
              className={`shrink-0 whitespace-nowrap py-1 transition-colors hover:text-[#111111] ${
                activeView === 'admin'
                  ? 'border-b-2 border-[#FF6B00] text-[#111111]'
                  : 'border-b-2 border-transparent'
              }`}
            >
              Admin
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E5E5E5] text-[#111111] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-[#111111] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#FF6B00]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Keranjang</span>
              <span className="tabular-nums text-white/90">({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu */}
        {megaOpen && (
          <div
            className="absolute inset-x-0 top-full hidden border-b border-[#E5E5E5] bg-white shadow-lg md:block"
            role="region"
            aria-label="Menu kategori produk"
          >
            <div className="mx-auto grid max-w-[1280px] grid-cols-4 gap-8 px-8 py-8">
              {MEGA_MENU_GROUPS.map((col) => (
                <div key={col.title} className="space-y-4">
                  <button
                    type="button"
                    onClick={() => handleNavClick('catalog', col.category)}
                    className="text-sm font-semibold text-[#111111] transition-colors hover:text-[#FF6B00]"
                  >
                    {col.title}
                  </button>
                  <div className="space-y-4">
                    {col.groups.map((grp) => (
                      <div key={grp.label}>
                        <p className="mb-1.5 text-xs font-medium text-[#666666]">{grp.label}</p>
                        <ul className="space-y-1">
                          {grp.items.map((item) => (
                            <li key={item}>
                              <button
                                type="button"
                                onClick={() => {
                                  setMegaOpen(false);
                                  const tabletFamilies = ['Yoga Tab', 'Idea Tab', 'Lenovo Tab'];
                                  if (tabletFamilies.includes(item)) {
                                    onSelectCategory('tablet', item);
                                    return;
                                  }
                                  if (item === 'Lenovo Accessories') {
                                    onSelectCategory('accessories', item);
                                    return;
                                  }
                                  const knownFamilies = [
                                    'Zenbook', 'Vivobook', 'ROG', 'TUF Gaming', 'ExpertBook', 'ProArt',
                                    'Yoga', 'IdeaPad', 'Legion', 'LOQ',
                                    'ExpertCenter', 'IdeaCentre', 'Lenovo Monitor', 'ExpertWiFi',
                                  ];
                                  onSelectCategory(col.category, knownFamilies.includes(item) ? item : undefined);
                                }}
                                className="text-sm text-[#333333] transition-colors hover:text-[#FF6B00]"
                              >
                                {item}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-[#E5E5E5] bg-[#F5F5F5] px-8 py-3">
              <div className="mx-auto flex max-w-[1280px] items-center justify-between text-xs text-[#555555]">
                <span>Katalog referensi ASUS &amp; Lenovo — tersedia perbandingan spesifikasi dan harga B2B.</span>
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => handleNavClick('compare')}
                    className="font-semibold text-[#111111] hover:text-[#FF6B00]"
                  >
                    Bandingkan Produk
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavClick('account')}
                    className="font-semibold text-[#111111] hover:text-[#FF6B00]"
                  >
                    Akun &amp; Pesanan
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E5E5E5] bg-white px-4 py-4 md:hidden">
            <nav aria-label="Navigasi seluler" className="flex flex-col divide-y divide-[#F0F0F0]">
              <button
                type="button"
                onClick={() => handleNavClick('catalog', 'all')}
                className="flex min-h-[44px] items-center justify-between text-left text-sm font-medium text-[#111111]"
              >
                Semua Katalog
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('catalog', 'laptop')}
                className="flex min-h-[44px] items-center justify-between text-left text-sm font-medium text-[#111111]"
              >
                Laptop ASUS &amp; Lenovo
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('catalog', 'tablet')}
                className="flex min-h-[44px] items-center justify-between text-left text-sm font-medium text-[#111111]"
              >
                Tablet Lenovo
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('catalog', 'monitor')}
                className="flex min-h-[44px] items-center justify-between text-left text-sm font-medium text-[#111111]"
              >
                Monitor &amp; Display
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('catalog', 'desktop')}
                className="flex min-h-[44px] items-center justify-between text-left text-sm font-medium text-[#111111]"
              >
                Desktop &amp; PC
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('compare')}
                className="flex min-h-[44px] items-center justify-between text-left text-sm font-medium text-[#111111]"
              >
                Bandingkan Produk
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('account')}
                className="flex min-h-[44px] items-center justify-between text-left text-sm font-medium text-[#111111]"
              >
                Akun &amp; Pesanan Saya
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('b2b')}
                className="flex min-h-[44px] items-center justify-between text-left text-sm font-medium text-[#111111]"
              >
                Portal Bisnis B2B
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('admin')}
                className="flex min-h-[44px] items-center justify-between text-left text-sm font-semibold text-[#FF6B00]"
              >
                Dashboard Admin
              </button>
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}
