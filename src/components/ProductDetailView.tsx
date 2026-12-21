import { useState } from 'react';
import { ArrowLeft, Check, GitCompare, Heart, MessageCircle, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import type { Product } from '../types';
import { SHIPPING_ZONES } from '../data/seedData';
import {
  buildWhatsAppUrl,
  calculateShippingQuotes,
  formatIdr,
  getAvailableStock,
  getEffectiveSpecs,
} from '../utils/commerce';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  isCompared: boolean;
  isWishlisted: boolean;
  onBack: () => void;
  onAddToCart: (productId: string, variantId: string, quantity: number) => void;
  onBuyNow: (productId: string, variantId: string, quantity: number) => void;
  onToggleCompare: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onViewDetail: (productId: string) => void;
}

export function ProductDetailView({
  product,
  relatedProducts,
  isCompared,
  isWishlisted,
  onBack,
  onAddToCart,
  onBuyNow,
  onToggleCompare,
  onToggleWishlist,
  onViewDetail,
}: ProductDetailViewProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id);
  const [activeImage, setActiveImage] = useState(product.gallery[0] || product.image);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews' | 'faq'>('specs');
  const [estimateCity, setEstimateCity] = useState('Jakarta Selatan');

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const availableStock = getAvailableStock(variant);
  const effectiveSpecs = getEffectiveSpecs(product, variant);
  const shippingQuotes = calculateShippingQuotes(estimateCity, product.weightKg * quantity);

  const waMessage = `Halo Pusat Komputer, saya ingin bertanya tentang:\nProduk: ${product.name}\nVarian: ${variant.label}\nSKU: ${variant.sku}\nHarga katalog: ${formatIdr(variant.priceIdr)}`;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 pb-24 lg:px-8 lg:pb-14">
      <div className="mb-6 flex flex-wrap items-center gap-3 text-xs text-[#666666]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 font-medium text-[#111111] hover:text-[#FF6B00]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Katalog
        </button>
        <span aria-hidden="true">/</span>
        <span>{product.brand}</span>
        <span aria-hidden="true">/</span>
        <span>{product.family}</span>
        <span aria-hidden="true">/</span>
        <span className="text-[#111111]">{product.modelCode}</span>
      </div>

      {/* 3-Column Desktop PDP Layout */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Column 1: Gallery (~45%) */}
        <div className="space-y-3 lg:col-span-5">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E5E5E5] bg-[#F5F5F5]">
            <img
              src={activeImage}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          {product.gallery.length > 1 && (
            <div className="flex gap-3">
              {product.gallery.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  aria-label={`Tampilkan gambar ${idx + 1}`}
                  className={`h-16 w-20 overflow-hidden rounded-md border bg-[#F5F5F5] ${
                    activeImage === img ? 'border-[#FF6B00]' : 'border-[#E5E5E5]'
                  }`}
                >
                  <img src={img} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Column 2: Info & Variants (~30%) */}
        <div className="space-y-5 lg:col-span-4">
          <div>
            <p className="text-xs font-medium text-[#666666]">
              {product.brand} · {product.family} · {product.subcategory}
            </p>
            <h1 className="mt-1.5 text-2xl font-bold leading-tight text-[#111111] sm:text-3xl">
              {product.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#666666]">
              <span className="font-mono text-[#333333]">SKU: {variant.sku}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {product.rating.toFixed(1)} ★ ({product.reviewCount} ulasan)
              </span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#444444]">{product.description}</p>

          {/* Variant Selector */}
          <div className="border-t border-[#E5E5E5] pt-4">
            <p className="mb-2.5 text-xs font-semibold text-[#111111]">
              Pilih Konfigurasi / Varian
            </p>
            <div className="space-y-2">
              {product.variants.map((v) => {
                const isSelected = v.id === variant.id;
                const vStock = getAvailableStock(v);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(v.id);
                      setQuantity(1);
                    }}
                    className={`flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#111111] bg-[#FAFAFA]'
                        : 'border-[#E5E5E5] hover:border-[#AAAAAA]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">{v.label}</p>
                      <p className="font-mono text-[11px] text-[#666666]">
                        {v.sku} · {vStock > 0 ? `${vStock} tersedia` : 'Habis'}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#111111] tabular-nums">
                      {formatIdr(v.priceIdr)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Provenance Info */}
          <div className="rounded-md bg-[#F5F5F5] p-3.5 text-xs text-[#555555]">
            <p className="font-semibold text-[#111111]">Sumber Data &amp; Verifikasi</p>
            <p className="mt-1">
              Referensi: <span className="font-mono">{product.sourceDoc}</span> ({product.sourcePage})
            </p>
            <p className="mt-0.5">
              Status katalog: <span className="font-medium text-[#16834A]">{product.dataStatus}</span> ·
              Diperbarui {product.updatedAt}
            </p>
          </div>
        </div>

        {/* Column 3: Sticky Purchase Panel (~25%) */}
        <aside className="lg:sticky lg:top-24 lg:col-span-3">
          <div className="space-y-4 rounded-lg border border-[#E5E5E5] bg-white p-5">
            <div>
              {variant.originalPriceIdr && variant.originalPriceIdr > variant.priceIdr && (
                <p className="text-xs text-[#777777] line-through tabular-nums">
                  {formatIdr(variant.originalPriceIdr)}
                </p>
              )}
              <p className="text-2xl font-bold text-[#111111] tabular-nums">
                {formatIdr(variant.priceIdr)}
              </p>
              <p className="mt-1 text-xs text-[#16834A]">
                {availableStock > 0
                  ? `${product.availability} · ${availableStock} unit tersedia`
                  : 'Stok sedang kosong'}
              </p>
            </div>

            <div className="flex items-center justify-between border-y border-[#EFEFEF] py-3">
              <span className="text-xs font-medium text-[#555555]">Jumlah</span>
              <div className="inline-flex items-center rounded-md border border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="inline-flex h-8 w-8 items-center justify-center hover:bg-[#F5F5F5]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-9 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))}
                  disabled={quantity >= availableStock}
                  aria-label="Tambah jumlah"
                  className="inline-flex h-8 w-8 items-center justify-center hover:bg-[#F5F5F5] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onAddToCart(product.id, variant.id, quantity)}
                disabled={availableStock === 0}
                className="w-full rounded-md bg-[#FF6B00] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#E55E00] disabled:bg-[#CCCCCC]"
              >
                Tambah ke Keranjang
              </button>
              <button
                type="button"
                onClick={() => onBuyNow(product.id, variant.id, quantity)}
                disabled={availableStock === 0}
                className="w-full rounded-md bg-[#111111] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#333333] disabled:bg-[#CCCCCC]"
              >
                Beli Sekarang
              </button>
              <a
                href={buildWhatsAppUrl(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#E5E5E5] py-2.5 text-xs font-semibold text-[#111111] hover:border-[#111111]"
              >
                <MessageCircle className="h-4 w-4 text-[#16834A]" />
                Tanya via WhatsApp
              </a>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onToggleCompare(product.id)}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border py-2 text-xs font-medium ${
                  isCompared ? 'border-[#FF6B00] text-[#C85300]' : 'border-[#E5E5E5] text-[#444444]'
                }`}
              >
                {isCompared ? <Check className="h-3.5 w-3.5" /> : <GitCompare className="h-3.5 w-3.5" />}
                {isCompared ? 'Dibandingkan' : 'Bandingkan'}
              </button>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border py-2 text-xs font-medium ${
                  isWishlisted ? 'border-[#FF6B00] text-[#C85300]' : 'border-[#E5E5E5] text-[#444444]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-[#FF6B00]' : ''}`} />
                Wishlist
              </button>
            </div>

            {/* Shipping Estimate */}
            <div className="space-y-2 border-t border-[#EFEFEF] pt-4 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[#111111]">
                <Truck className="h-3.5 w-3.5" />
                <span>Estimasi Pengiriman ({product.weightKg * quantity} kg)</span>
              </div>
              <label htmlFor="pdp-city" className="sr-only">
                Pilih kota tujuan
              </label>
              <select
                id="pdp-city"
                value={estimateCity}
                onChange={(e) => setEstimateCity(e.target.value)}
                className="h-9 w-full rounded-md border border-[#E5E5E5] bg-white px-2.5 text-xs text-[#111111]"
              >
                {Object.keys(SHIPPING_ZONES).map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <div className="flex items-center justify-between text-[#555555]">
                <span>{shippingQuotes[0].courier} {shippingQuotes[0].service}</span>
                <span className="font-mono font-semibold text-[#111111] tabular-nums">
                  {formatIdr(shippingQuotes[0].costIdr)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 pt-1 text-[11px] text-[#666666]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#16834A]" />
                <span>Garansi resmi distributor · Faktur pajak B2B tersedia</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Tabs: Specs, Reviews, FAQ */}
      <section className="mt-12 border-t border-[#E5E5E5] pt-8">
        <div className="flex gap-6 border-b border-[#E5E5E5]">
          {[
            { id: 'specs', label: 'Spesifikasi Teknis' },
            { id: 'reviews', label: `Ulasan (${product.reviews.length})` },
            { id: 'faq', label: `FAQ (${product.faqs.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'border-[#FF6B00] text-[#111111]'
                  : 'border-transparent text-[#666666] hover:text-[#111111]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6 max-w-3xl">
          {activeTab === 'specs' && (
            <dl className="divide-y divide-[#EFEFEF] rounded-lg border border-[#E5E5E5]">
              {Object.entries(effectiveSpecs).map(([key, val]) => (
                <div key={key} className="grid grid-cols-3 gap-4 px-5 py-3.5 text-sm">
                  <dt className="font-medium text-[#666666]">{key}</dt>
                  <dd className="col-span-2 font-mono text-xs text-[#111111] sm:text-sm">
                    {val}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {product.reviews.length === 0 ? (
                <p className="text-sm text-[#666666]">
                  Belum ada ulasan tertulis untuk produk ini.
                </p>
              ) : (
                product.reviews.map((rev) => (
                  <div key={rev.id} className="rounded-lg border border-[#E5E5E5] p-5">
                    <div className="flex items-center justify-between text-xs text-[#666666]">
                      <span className="font-semibold text-[#111111]">{rev.author}</span>
                      <span>{rev.date}</span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#FF6B00]">
                      {'★'.repeat(rev.rating)} · {rev.verifiedPurchase ? 'Pembelian Terverifikasi' : 'Pelanggan'}
                    </p>
                    <p className="mt-2 text-sm text-[#333333]">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'faq' && (
            <div className="divide-y divide-[#E5E5E5] rounded-lg border border-[#E5E5E5]">
              {product.faqs.length === 0 ? (
                <p className="p-5 text-sm text-[#666666]">
                  Silakan hubungi tim kami melalui WhatsApp atau Asisten AI untuk pertanyaan teknis lainnya.
                </p>
              ) : (
                product.faqs.map((faq) => (
                  <div key={faq.question} className="p-5">
                    <p className="text-sm font-semibold text-[#111111]">{faq.question}</p>
                    <p className="mt-1.5 text-sm text-[#555555]">{faq.answer}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14 border-t border-[#E5E5E5] pt-10">
          <h2 className="mb-6 text-xl font-semibold text-[#111111]">Produk Terkait &amp; Alternatif</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onViewDetail(item.id)}
                className="flex flex-col rounded-lg border border-[#E5E5E5] p-3 text-left transition-colors hover:border-[#111111]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="aspect-[4/3] w-full rounded-md bg-[#F5F5F5] object-cover"
                />
                <p className="mt-3 text-xs text-[#666666]">{item.family}</p>
                <p className="mt-0.5 line-clamp-1 text-sm font-semibold text-[#111111]">
                  {item.name}
                </p>
                <p className="mt-1 text-sm font-bold text-[#111111] tabular-nums">
                  {formatIdr(item.variants[0].priceIdr)}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Buy Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-[#E5E5E5] bg-white px-4 py-3 shadow-lg lg:hidden">
        <div>
          <p className="text-[11px] text-[#666666]">{variant.label}</p>
          <p className="text-base font-bold text-[#111111] tabular-nums">
            {formatIdr(variant.priceIdr)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAddToCart(product.id, variant.id, quantity)}
          disabled={availableStock === 0}
          className="shrink-0 rounded-md bg-[#FF6B00] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Tambah
        </button>
      </div>
    </div>
  );
}
