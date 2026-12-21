import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { AppView, CategoryId } from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onSelectCategory: (cat: CategoryId) => void;
}

export function Footer({ onNavigate, onSelectCategory }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#111111] text-white">
      <div className="mx-auto max-w-[1280px] px-4 py-14 lg:px-8">
        <div className="grid gap-10 border-b border-white/15 pb-12 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <p className="text-xl font-bold tracking-tight">Pusat Komputer</p>
            <p className="max-w-sm text-sm leading-relaxed text-white/70">
              Platform e-commerce retail dan pengadaan B2B perangkat komputer ASUS &amp; Lenovo di
              Indonesia. Spesifikasi terstruktur, perbandingan objektif, dan dukungan penuh.
            </p>
            <p className="text-xs text-white/50">
              Jakarta Selatan · Senin–Sabtu, 09:00–18:00 WIB
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
            <div>
              <h3 className="mb-3 text-xs font-semibold text-white/90">Kategori</h3>
              <ul className="space-y-2 text-sm text-white/65">
                <li>
                  <button type="button" onClick={() => onSelectCategory('laptop')} className="hover:text-white">
                    Laptop
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onSelectCategory('desktop')} className="hover:text-white">
                    Desktop &amp; PC
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onSelectCategory('monitor')} className="hover:text-white">
                    Monitor
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onSelectCategory('tablet')} className="hover:text-white">
                    Tablet
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onSelectCategory('components')} className="hover:text-white">
                    Komponen PC
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onSelectCategory('networking')} className="hover:text-white">
                    Networking
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold text-white/90">Layanan</h3>
              <ul className="space-y-2 text-sm text-white/65">
                <li>
                  <button type="button" onClick={() => onNavigate('compare')} className="hover:text-white">
                    Bandingkan Produk
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('account')} className="hover:text-white">
                    Akun &amp; Loyalty
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('b2b')} className="hover:text-white">
                    Pengadaan B2B
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('checkout')} className="hover:text-white">
                    Checkout &amp; Ongkir
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold text-white/90">Operasional</h3>
              <ul className="space-y-2 text-sm text-white/65">
                <li>
                  <button type="button" onClick={() => onNavigate('admin')} className="hover:text-white">
                    Admin Dashboard
                  </button>
                </li>
                <li className="text-white/50">QRIS / VA / Manual</li>
                <li className="text-white/50">SiCepat · JNE · J&amp;T</li>
              </ul>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-3">
            <h3 className="text-sm font-semibold text-white">Info Promo &amp; Rilis Terbaru</h3>
            <p className="text-xs text-white/65">
              Dapatkan kabar lini ASUS &amp; Lenovo terbaru dan penawaran pengadaan korporat.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 rounded-md border border-[#16834A]/50 bg-[#16834A]/15 px-3 py-2.5 text-xs text-emerald-200">
                <Check className="h-4 w-4 shrink-0" />
                <span>Terima kasih, email Anda telah terdaftar.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex gap-2">
                <label htmlFor="newsletter-email" className="sr-only">
                  Alamat email
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="h-10 min-w-0 flex-1 rounded-md border border-white/20 bg-white/10 px-3 text-sm text-white placeholder:text-white/45 focus:border-[#FF6B00] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Daftar newsletter"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#FF6B00] text-white transition-colors hover:bg-[#E55E00]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Pusat Komputer. Seluruh hak cipta dilindungi.</p>
          <p>
            Catatan: Spesifikasi mengacu pada referensi lini produk ASUS Indonesia (asus.com/id),
            Lenovo Indonesia (lenovo.com/id/id/c/laptops/ideapad/), serta brosur Lenovo SG Dec 2026
            (harga SGD dikonversi sebagai simulasi IDR katalog).
          </p>
        </div>
      </div>
    </footer>
  );
}
