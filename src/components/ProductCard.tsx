import { useState } from 'react';
import { ArrowRight, Check, GitCompare, Heart, Laptop } from 'lucide-react';
import type { Product } from '../types';
import { formatIdr, getAvailableStock, getDefaultVariant } from '../utils/commerce';

interface ProductCardProps {
  product: Product;
  isCompared: boolean;
  isWishlisted: boolean;
  layout?: 'grid' | 'list';
  onViewDetail: (productId: string) => void;
  onAddToCart: (productId: string, variantId: string) => void;
  onToggleCompare: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
}

export function ProductCard({
  product,
  isCompared,
  isWishlisted,
  layout = 'grid',
  onViewDetail,
  onAddToCart,
  onToggleCompare,
  onToggleWishlist,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const variant = getDefaultVariant(product);
  const available = getAvailableStock(variant);

  if (layout === 'list') {
    return (
      <article className="group flex flex-col gap-5 rounded-lg border border-[#E5E5E5] bg-white p-4 transition-all duration-200 hover:border-[#CCCCCC] sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => onViewDetail(product.id)}
          className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-md bg-[#F5F5F5] sm:w-52"
        >
          {!imgError ? (
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#666666]">
              <Laptop className="h-8 w-8" />
              <span className="text-xs font-medium">{product.family}</span>
            </div>
          )}
        </button>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-center gap-2 text-xs text-[#666666]">
            <span className="font-medium text-[#333333]">{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{product.family}</span>
            <span aria-hidden="true">·</span>
            <span>{available > 0 ? product.availability : 'Stok Habis'}</span>
          </div>
          <button
            type="button"
            onClick={() => onViewDetail(product.id)}
            className="text-left text-lg font-semibold text-[#111111] transition-colors hover:text-[#FF6B00]"
          >
            {product.name}
          </button>
          <p className="text-sm text-[#555555]">{product.shortSpecs}</p>
          <p className="font-mono text-xs text-[#666666]">SKU: {variant.sku}</p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
          <div className="text-left sm:text-right">
            {variant.originalPriceIdr && variant.originalPriceIdr > variant.priceIdr && (
              <p className="text-xs text-[#777777] line-through tabular-nums">
                {formatIdr(variant.originalPriceIdr)}
              </p>
            )}
            <p className="text-xl font-bold text-[#111111] tabular-nums">
              {formatIdr(variant.priceIdr)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onAddToCart(product.id, variant.id)}
              disabled={available === 0}
              className="rounded-md bg-[#FF6B00] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#E55E00] disabled:cursor-not-allowed disabled:bg-[#CCCCCC]"
            >
              Tambah
            </button>
            <button
              type="button"
              onClick={() => onToggleCompare(product.id)}
              aria-label={`${isCompared ? 'Hapus dari perbandingan' : 'Bandingkan'} ${product.name}`}
              className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                isCompared
                  ? 'border-[#111111] bg-[#111111] text-white'
                  : 'border-[#E5E5E5] text-[#333333] hover:border-[#111111]'
              }`}
            >
              {isCompared ? 'Dibandingkan' : 'Bandingkan'}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col rounded-lg border border-[#E5E5E5] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-lg bg-[#F5F5F5]">
        <button
          type="button"
          onClick={() => onViewDetail(product.id)}
          className="block h-full w-full"
          aria-label={`Lihat detail ${product.name}`}
        >
          {!imgError ? (
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#666666]">
              <Laptop className="h-10 w-10" />
              <span className="text-xs font-medium">{product.family}</span>
            </div>
          )}
        </button>

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={`${isWishlisted ? 'Hapus dari wishlist' : 'Simpan ke wishlist'} ${product.name}`}
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-white/90 text-[#333333] transition-colors hover:bg-white hover:text-[#FF6B00]"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-[#FF6B00] text-[#FF6B00]' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-[#666666]">
          <span className="truncate">
            {product.brand} · {product.family}
          </span>
          <span className="shrink-0 font-medium text-[#111111]">
            {product.badge || (available > 0 ? product.availability : 'Habis')}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onViewDetail(product.id)}
          className="mb-1.5 text-left text-base font-semibold leading-snug text-[#111111] transition-colors hover:text-[#FF6B00]"
        >
          {product.name}
        </button>

        <p className="mb-4 line-clamp-2 text-xs leading-relaxed text-[#666666]">
          {product.shortSpecs}
        </p>

        <div className="mt-auto space-y-3 border-t border-[#F0F0F0] pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              {variant.originalPriceIdr && variant.originalPriceIdr > variant.priceIdr && (
                <p className="text-xs text-[#777777] line-through tabular-nums">
                  {formatIdr(variant.originalPriceIdr)}
                </p>
              )}
              <p className="text-lg font-bold text-[#111111] tabular-nums">
                {formatIdr(variant.priceIdr)}
              </p>
            </div>
            <span className="text-xs text-[#666666] tabular-nums">
              {product.rating.toFixed(1)} ★ ({product.reviewCount})
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onAddToCart(product.id, variant.id)}
              disabled={available === 0}
              className="rounded-md bg-[#111111] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#FF6B00] disabled:cursor-not-allowed disabled:bg-[#CCCCCC]"
            >
              Tambah
            </button>
            <button
              type="button"
              onClick={() => onToggleCompare(product.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                isCompared
                  ? 'border-[#FF6B00] bg-[#FF6B00]/10 text-[#C85300]'
                  : 'border-[#E5E5E5] text-[#333333] hover:border-[#111111]'
              }`}
            >
              {isCompared ? <Check className="h-3.5 w-3.5" /> : <GitCompare className="h-3.5 w-3.5" />}
              <span>{isCompared ? 'Terpilih' : 'Bandingkan'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onViewDetail(product.id)}
            className="inline-flex w-full items-center justify-center gap-1 text-xs font-medium text-[#555555] transition-colors hover:text-[#111111]"
          >
            <span>Lihat detail &amp; varian</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </article>
  );
}
