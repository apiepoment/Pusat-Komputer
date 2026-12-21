import { ArrowRight, Building2, Cpu, Laptop, Monitor, Router, Search, ShieldCheck, Tablet, Wrench } from 'lucide-react';
import type { AppView, CategoryId, PageBuilderBlock, Product } from '../types';
import { CATEGORIES, HERO_IMAGE } from '../data/seedData';
import { ProductCard } from './ProductCard';

interface HomepageViewProps {
  blocks: PageBuilderBlock[];
  products: Product[];
  compareIds: string[];
  wishlist: string[];
  onQuickSearch: (query: string) => void;
  onSelectCategory: (category: CategoryId, family?: string) => void;
  onViewDetail: (productId: string) => void;
  onAddToCart: (productId: string, variantId: string) => void;
  onToggleCompare: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onNavigate: (view: AppView) => void;
}

const CATEGORY_ICONS: Record<string, typeof Laptop> = {
  laptop: Laptop,
  desktop: Cpu,
  monitor: Monitor,
  tablet: Tablet,
  components: Wrench,
  networking: Router,
  accessories: ShieldCheck,
};

export function HomepageView({
  blocks,
  products,
  compareIds,
  wishlist,
  onQuickSearch,
  onSelectCategory,
  onViewDetail,
  onAddToCart,
  onToggleCompare,
  onToggleWishlist,
  onNavigate,
}: HomepageViewProps) {
  const featuredProducts = products.filter((p) => p.isBestSeller || p.isFeaturedDeal).slice(0, 6);
  const categoryTiles = CATEGORIES.filter((c) => c.id !== 'all');

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = String(formData.get('q') || '').trim();
    onQuickSearch(q);
  };

  return (
    <div className="bg-white">
      {blocks
        .filter((b) => b.visible)
        .map((block) => {
          if (block.type === 'hero') {
            return (
              <section key={block.id} className="bg-[#111111] text-white">
                <div className="mx-auto grid max-w-[1280px] items-stretch gap-8 px-4 py-12 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-16">
                  <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
                    {block.accentLabel && (
                      <p className="text-xs font-medium tracking-wide text-[#FF6B00]">
                        {block.accentLabel}
                      </p>
                    )}
                    <h1 className="headline-balance text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[54px]">
                      {block.title}
                    </h1>
                    <p className="max-w-xl text-base leading-relaxed text-white/75">
                      {block.subtitle}
                    </p>

                    <form onSubmit={handleSearchSubmit} className="flex max-w-lg gap-2 pt-1">
                      <label htmlFor="hero-search" className="sr-only">
                        Cari laptop, monitor, GPU, atau SKU
                      </label>
                      <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
                        <input
                          id="hero-search"
                          name="q"
                          type="search"
                          placeholder="Cari laptop, monitor, atau SKU..."
                          className="h-11 w-full rounded-md border border-white/20 bg-white/10 pl-10 pr-3 text-sm text-white placeholder:text-white/50 focus:border-[#FF6B00] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="h-11 shrink-0 rounded-md bg-white px-4 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#F5F5F5]"
                      >
                        Cari
                      </button>
                    </form>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <button
                        type="button"
                        onClick={() => onSelectCategory('all')}
                        className="inline-flex h-12 items-center gap-2 rounded-md bg-[#FF6B00] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#E55E00]"
                      >
                        <span>{block.ctaLabel || 'Belanja Sekarang'}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('b2b')}
                        className="inline-flex h-12 items-center gap-2 rounded-md border border-white/25 px-5 text-sm font-medium text-white transition-colors hover:border-white"
                      >
                        Minta Penawaran B2B
                      </button>
                    </div>
                  </div>

                  <div className="relative overflow-hidden rounded-lg bg-[#1A1A1A] lg:col-span-6">
                    <img
                      src={HERO_IMAGE}
                      alt="Laptop flagship ASUS di Pusat Komputer"
                      referrerPolicy="no-referrer"
                      className="aspect-[16/10] w-full object-cover lg:h-full lg:aspect-auto"
                    />
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'categories') {
            return (
              <section key={block.id} className="border-b border-[#E5E5E5] bg-white">
                <div className="mx-auto max-w-[1280px] px-4 py-14 lg:px-8">
                  <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
                        {block.title}
                      </h2>
                      <p className="mt-1 text-sm text-[#666666]">{block.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('compare')}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111111] hover:text-[#FF6B00]"
                    >
                      Bandingkan hingga 4 produk ({compareIds.length})
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
                    {categoryTiles.map((cat) => {
                      const Icon = CATEGORY_ICONS[cat.id] || Laptop;
                      const count = products.filter((p) => p.category === cat.id).length;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => onSelectCategory(cat.id)}
                          className="group flex flex-col items-start gap-3 rounded-lg border border-[#E5E5E5] bg-white p-5 text-left transition-all hover:border-[#111111] hover:bg-[#FAFAFA]"
                        >
                          <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-[#F5F5F5] text-[#111111] transition-colors group-hover:bg-[#FF6B00] group-hover:text-white">
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#111111]">{cat.label}</p>
                            <p className="mt-0.5 text-xs text-[#666666] tabular-nums">
                              {count} produk
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'featured' || block.type === 'deals') {
            return (
              <section key={block.id} className="bg-white">
                <div className="mx-auto max-w-[1280px] px-4 py-16 lg:px-8">
                  <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
                        {block.title}
                      </h2>
                      <p className="mt-1 text-sm text-[#666666]">{block.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectCategory('all')}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111111] transition-colors hover:text-[#FF6B00]"
                    >
                      {block.ctaLabel || 'Lihat Semua'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {featuredProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isCompared={compareIds.includes(product.id)}
                        isWishlisted={wishlist.includes(product.id)}
                        onViewDetail={onViewDetail}
                        onAddToCart={onAddToCart}
                        onToggleCompare={onToggleCompare}
                        onToggleWishlist={onToggleWishlist}
                      />
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'b2b_banner') {
            return (
              <section key={block.id} className="bg-[#F5F5F5]">
                <div className="mx-auto max-w-[1280px] px-4 py-16 lg:px-8">
                  <div className="grid items-center gap-10 rounded-xl bg-[#111111] p-8 text-white sm:p-12 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                      {block.accentLabel && (
                        <p className="text-xs font-medium text-[#FF6B00]">{block.accentLabel}</p>
                      )}
                      <h2 className="headline-balance text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
                        {block.title}
                      </h2>
                      <p className="max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
                        {block.subtitle}
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
                      <button
                        type="button"
                        onClick={() => onNavigate('b2b')}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#FF6B00] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#E55E00]"
                      >
                        <Building2 className="h-4 w-4" />
                        <span>{block.ctaLabel || 'Buka Portal B2B'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectCategory('laptop', 'ExpertBook')}
                        className="inline-flex h-12 items-center justify-center rounded-md border border-white/25 px-5 text-sm font-medium text-white transition-colors hover:border-white"
                      >
                        Lihat Seri ExpertBook
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'buying_guide') {
            return (
              <section key={block.id} className="border-t border-[#E5E5E5] bg-white">
                <div className="mx-auto max-w-[1280px] px-4 py-16 lg:px-8">
                  <div className="mb-8">
                    <h2 className="text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
                      {block.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#666666]">{block.subtitle}</p>
                  </div>

                  <div className="grid gap-6 md:grid-cols-3">
                    {[
                      {
                        label: 'Produktivitas & Mobilitas',
                        title: 'ASUS Zenbook vs Lenovo IdeaPad & Yoga',
                        desc: 'Perbandingan bobot ultra-ringan, baterai seharian, dan layar OLED untuk kerja hybrid maupun kuliah.',
                        family: 'IdeaPad',
                        category: 'laptop' as const,
                      },
                      {
                        label: 'Gaming & Kreator 3D',
                        title: 'ROG Zephyrus vs Lenovo Legion & LOQ',
                        desc: 'Panduan memilih laptop GPU RTX 50 Series dengan pendingin premium dan layar 165Hz–240Hz OLED.',
                        family: 'Legion',
                        category: 'laptop' as const,
                      },
                      {
                        label: 'Kantor & Institusi',
                        title: 'Pengadaan ExpertBook, ExpertCenter & IdeaCentre',
                        desc: 'Solusi workstation dan tablet edukasi dengan skema quotation serta faktur pajak resmi B2B.',
                        family: 'ExpertBook',
                        category: 'laptop' as const,
                      },
                    ].map((guide) => (
                      <div
                        key={guide.title}
                        className="flex flex-col justify-between rounded-lg border border-[#E5E5E5] p-6"
                      >
                        <div>
                          <p className="text-xs font-medium text-[#666666]">{guide.label}</p>
                          <h3 className="mt-2 text-lg font-semibold text-[#111111]">
                            {guide.title}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#555555]">
                            {guide.desc}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectCategory(guide.category, guide.family)}
                          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#111111] hover:text-[#FF6B00]"
                        >
                          Jelajahi seri {guide.family}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          return null;
        })}
    </div>
  );
}
