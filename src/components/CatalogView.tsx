import { useState } from 'react';
import { GitCompare, LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import type { CatalogFilters, CategoryId, Product } from '../types';
import { CATEGORIES } from '../data/seedData';
import { extractSpecOptions, filterAndSortProducts, formatIdr } from '../utils/commerce';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  products: Product[];
  filters: CatalogFilters;
  compareIds: string[];
  wishlist: string[];
  onChangeFilters: (next: CatalogFilters) => void;
  onViewDetail: (productId: string) => void;
  onAddToCart: (productId: string, variantId: string) => void;
  onToggleCompare: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenCompare: () => void;
}

export function CatalogView({
  products,
  filters,
  compareIds,
  wishlist,
  onChangeFilters,
  onViewDetail,
  onAddToCart,
  onToggleCompare,
  onToggleWishlist,
  onOpenCompare,
}: CatalogViewProps) {
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const currentCat = CATEGORIES.find((c) => c.id === filters.category) ?? CATEGORIES[0];
  const filteredProducts = filterAndSortProducts(products, filters);

  const categoryPool =
    filters.category === 'all' ? products : products.filter((p) => p.category === filters.category);
  const brandOptions = Array.from(new Set(categoryPool.map((p) => p.brand))).sort();
  const brandFilteredPool =
    filters.brands.length > 0
      ? categoryPool.filter((p) => filters.brands.includes(p.brand))
      : categoryPool;
  const familyOptions = Array.from(new Set(brandFilteredPool.map((p) => p.family))).sort();
  const dynamicSpecs = extractSpecOptions(products, filters.category, currentCat.filterKeys);

  const toggleBrand = (brand: string) => {
    const next = filters.brands.includes(brand)
      ? filters.brands.filter((b) => b !== brand)
      : [...filters.brands, brand];
    onChangeFilters({ ...filters, brands: next, families: [] });
  };

  const toggleFamily = (family: string) => {
    const next = filters.families.includes(family)
      ? filters.families.filter((f) => f !== family)
      : [...filters.families, family];
    onChangeFilters({ ...filters, families: next });
  };

  const toggleSpec = (key: string, val: string) => {
    const current = filters.specFilters[key] ?? [];
    const nextVals = current.includes(val) ? current.filter((v) => v !== val) : [...current, val];
    onChangeFilters({
      ...filters,
      specFilters: { ...filters.specFilters, [key]: nextVals },
    });
  };

  const resetFilters = () => {
    onChangeFilters({
      category: 'all',
      search: '',
      brands: [],
      families: [],
      availability: 'all',
      maxPriceIdr: 150000000,
      specFilters: {},
      sortBy: 'popular',
    });
  };

  const hasActiveFilters =
    filters.brands.length > 0 ||
    filters.families.length > 0 ||
    filters.availability !== 'all' ||
    filters.maxPriceIdr < 150000000 ||
    filters.search.trim().length > 0 ||
    Object.values(filters.specFilters).some((arr) => arr.length > 0);

  const filterPanelContent = (
    <div className="space-y-6">
      {brandOptions.length > 0 && (
        <div>
          <h3 className="mb-2.5 text-xs font-semibold text-[#111111]">Merek (Brand)</h3>
          <div className="space-y-1.5 text-sm text-[#444444]">
            {brandOptions.map((brand) => (
              <label key={brand} className="flex cursor-pointer items-center justify-between gap-2.5 py-0.5">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={filters.brands.includes(brand)}
                    onChange={() => toggleBrand(brand)}
                    className="accent-[#FF6B00]"
                  />
                  <span>{brand}</span>
                </span>
                <span className="text-xs text-[#777777] tabular-nums">
                  {categoryPool.filter((p) => p.brand === brand).length}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-[#EFEFEF] pt-5">
        <h3 className="mb-2.5 text-xs font-semibold text-[#111111]">Ketersediaan</h3>
        <div className="space-y-1.5 text-sm text-[#444444]">
          {(['all', 'Ready Stock', 'Pre-Order'] as const).map((opt) => (
            <label key={opt} className="flex cursor-pointer items-center gap-2.5 py-0.5">
              <input
                type="radio"
                name="availability"
                checked={filters.availability === opt}
                onChange={() => onChangeFilters({ ...filters, availability: opt })}
                className="accent-[#FF6B00]"
              />
              <span>{opt === 'all' ? 'Semua Status' : opt}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-t border-[#EFEFEF] pt-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <label htmlFor="price-range" className="font-semibold text-[#111111]">
            Batas Harga Maksimal
          </label>
          <span className="font-mono font-medium text-[#FF6B00] tabular-nums">
            {formatIdr(filters.maxPriceIdr)}
          </span>
        </div>
        <input
          id="price-range"
          type="range"
          min={200000}
          max={150000000}
          step={500000}
          value={filters.maxPriceIdr}
          onChange={(e) => onChangeFilters({ ...filters, maxPriceIdr: Number(e.target.value) })}
          className="w-full accent-[#FF6B00]"
        />
        <div className="mt-1 flex justify-between text-[11px] text-[#777777] tabular-nums">
          <span>Rp200 rb</span>
          <span>Rp150 jt</span>
        </div>
      </div>

      {familyOptions.length > 0 && (
        <div className="border-t border-[#EFEFEF] pt-5">
          <h3 className="mb-2.5 text-xs font-semibold text-[#111111]">Seri Produk (Family)</h3>
          <div className="space-y-1.5 text-sm text-[#444444]">
            {familyOptions.map((fam) => (
              <label key={fam} className="flex cursor-pointer items-center gap-2.5 py-0.5">
                <input
                  type="checkbox"
                  checked={filters.families.includes(fam)}
                  onChange={() => toggleFamily(fam)}
                  className="accent-[#FF6B00]"
                />
                <span>{fam}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {Object.entries(dynamicSpecs).map(([specKey, values]) => (
        <div key={specKey} className="border-t border-[#EFEFEF] pt-5">
          <h3 className="mb-2.5 text-xs font-semibold text-[#111111]">{specKey}</h3>
          <div className="space-y-1.5 text-sm text-[#444444]">
            {values.map((val) => (
              <label key={val} className="flex cursor-pointer items-start gap-2.5 py-0.5">
                <input
                  type="checkbox"
                  checked={(filters.specFilters[specKey] ?? []).includes(val)}
                  onChange={() => toggleSpec(specKey, val)}
                  className="mt-1 accent-[#FF6B00]"
                />
                <span className="leading-snug">{val}</span>
              </label>
            ))}
          </div>
        </div>
      ))}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full rounded-md border border-[#E5E5E5] py-2 text-xs font-semibold text-[#111111] hover:border-[#111111]"
        >
          Reset Semua Filter
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 lg:px-8 lg:py-10">
      {/* Breadcrumb & Title */}
      <div className="mb-6 border-b border-[#E5E5E5] pb-6">
        <p className="text-xs text-[#666666]">
          Beranda / Katalog / <span className="text-[#111111]">{currentCat.label}</span>
        </p>
        <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#111111]">
              {currentCat.label}
            </h1>
            <p className="mt-1 text-sm text-[#666666]">{currentCat.shortDesc}</p>
          </div>
          {compareIds.length > 0 && (
            <button
              type="button"
              onClick={onOpenCompare}
              className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-md border border-[#111111] bg-white px-4 text-sm font-semibold text-[#111111] hover:bg-[#111111] hover:text-white md:self-auto"
            >
              <GitCompare className="h-4 w-4" />
              <span>Bandingkan ({compareIds.length}/4)</span>
            </button>
          )}
        </div>

        {/* Category Segmented Bar */}
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                onChangeFilters({
                  ...filters,
                  category: cat.id as CategoryId,
                  brands: [],
                  families: [],
                  specFilters: {},
                })
              }
              className={`shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                filters.category === cat.id
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#F5F5F5] text-[#444444] hover:bg-[#E8E8E8] hover:text-[#111111]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[248px_1fr]">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-lg border border-[#E5E5E5] bg-white p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#EFEFEF] pb-3">
              <h2 className="text-sm font-semibold text-[#111111]">Filter Spesifikasi</h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-medium text-[#FF6B00] hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
            {filterPanelContent}
          </div>
        </aside>

        {/* Product Area */}
        <div className="min-w-0">
          {/* Toolbar */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <label htmlFor="catalog-search" className="sr-only">
                Cari produk di katalog
              </label>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
              <input
                id="catalog-search"
                type="search"
                value={filters.search}
                onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
                placeholder="Cari model, seri, atau SKU..."
                className="h-10 w-full rounded-md border border-[#E5E5E5] bg-white pl-9 pr-3 text-sm text-[#111111] placeholder:text-[#888888] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-md border border-[#E5E5E5] px-3 text-xs font-semibold text-[#111111] lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filter
              </button>

              <span className="text-xs text-[#666666] tabular-nums">
                {filteredProducts.length} produk
              </span>

              <label htmlFor="sort-select" className="sr-only">
                Urutkan produk
              </label>
              <select
                id="sort-select"
                value={filters.sortBy}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    sortBy: e.target.value as CatalogFilters['sortBy'],
                  })
                }
                className="h-10 rounded-md border border-[#E5E5E5] bg-white px-3 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
              >
                <option value="popular">Paling Populer</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
                <option value="rating">Rating Tertinggi</option>
              </select>

              <div className="inline-flex overflow-hidden rounded-md border border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={() => setLayout('grid')}
                  aria-label="Tampilan grid"
                  className={`inline-flex h-10 w-10 items-center justify-center ${
                    layout === 'grid' ? 'bg-[#111111] text-white' : 'bg-white text-[#555555] hover:bg-[#F5F5F5]'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayout('list')}
                  aria-label="Tampilan daftar"
                  className={`inline-flex h-10 w-10 items-center justify-center ${
                    layout === 'list' ? 'bg-[#111111] text-white' : 'bg-white text-[#555555] hover:bg-[#F5F5F5]'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D4D4D4] bg-[#FAFAFA] px-6 py-16 text-center">
              <p className="text-base font-semibold text-[#111111]">
                Tidak ada produk yang sesuai filter
              </p>
              <p className="mt-1 max-w-md text-sm text-[#666666]">
                Coba ubah kata kunci pencarian, perluas batas harga, atau reset filter spesifikasi.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-md bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#FF6B00]"
              >
                Reset Filter
              </button>
            </div>
          ) : layout === 'grid' ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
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
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  layout="list"
                  isCompared={compareIds.includes(product.id)}
                  isWishlisted={wishlist.includes(product.id)}
                  onViewDetail={onViewDetail}
                  onAddToCart={onAddToCart}
                  onToggleCompare={onToggleCompare}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Filter produk">
          <div className="fixed inset-0 bg-black/45" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-4">
              <h2 className="text-base font-semibold text-[#111111]">Filter Spesifikasi</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Tutup filter"
                className="p-1 text-[#555555]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{filterPanelContent}</div>
            <div className="border-t border-[#E5E5E5] p-4">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full rounded-md bg-[#111111] py-3 text-sm font-semibold text-white"
              >
                Tampilkan {filteredProducts.length} Produk
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
