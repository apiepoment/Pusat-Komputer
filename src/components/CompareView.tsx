import { useState } from 'react';
import { Check, Share2, X } from 'lucide-react';
import type { Product } from '../types';
import { CATEGORIES } from '../data/seedData';
import { formatIdr, getAvailableStock, getDefaultVariant, hasSpecDifference } from '../utils/commerce';

interface CompareViewProps {
  products: Product[];
  compareIds: string[];
  onToggleCompare: (productId: string) => void;
  onAddToCart: (productId: string, variantId: string) => void;
  onViewDetail: (productId: string) => void;
  onBrowseCatalog: () => void;
}

export function CompareView({
  products,
  compareIds,
  onToggleCompare,
  onAddToCart,
  onViewDetail,
  onBrowseCatalog,
}: CompareViewProps) {
  const [highlightDiff, setHighlightDiff] = useState(true);
  const [copied, setCopied] = useState(false);

  const selected = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const primaryCategory = selected[0]?.category ?? 'all';
  const catMeta = CATEGORIES.find((c) => c.id === primaryCategory) ?? CATEGORIES[0];
  const dynamicKeys = Array.from(
    new Set([
      ...catMeta.compareKeys,
      ...selected.flatMap((p) => Object.keys(p.specs)),
    ])
  ).filter((k) => selected.some((p) => Boolean(p.specs[k])));

  const remainingProducts = products.filter((p) => !compareIds.includes(p.id));

  const handleShare = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?compare=${compareIds.join(',')}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 lg:px-8 lg:py-10">
      <div className="mb-8 flex flex-col gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[#666666]">Beranda / Perbandingan Produk</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111111]">
            Perbandingan Spesifikasi
          </h1>
          <p className="mt-1 text-sm text-[#666666]">
            Bandingkan hingga 4 perangkat secara berdampingan berdasarkan atribut teknisnya.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#333333]">
            <input
              type="checkbox"
              checked={highlightDiff}
              onChange={(e) => setHighlightDiff(e.target.checked)}
              className="accent-[#FF6B00]"
            />
            Sorot perbedaan spesifikasi
          </label>
          {selected.length > 0 && (
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#E5E5E5] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#16834A]" /> : <Share2 className="h-3.5 w-3.5" />}
              {copied ? 'Tautan Disalin' : 'Salin URL Perbandingan'}
            </button>
          )}
        </div>
      </div>

      {selected.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D4D4D4] bg-[#FAFAFA] px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#111111]">Belum ada produk untuk dibandingkan</p>
          <p className="mt-1 text-sm text-[#666666]">
            Pilih minimal 2 produk dari katalog untuk melihat tabel perbandingan spesifikasi.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-5 rounded-md bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#FF6B00]"
          >
            Buka Katalog Produk
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {selected.length < 4 && remainingProducts.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#F5F5F5] px-4 py-3 text-xs">
              <span className="font-semibold text-[#111111]">Tambah produk lain:</span>
              <select
                aria-label="Pilih produk untuk ditambahkan ke perbandingan"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    onToggleCompare(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="h-9 rounded-md border border-[#E5E5E5] bg-white px-3 text-xs text-[#111111]"
              >
                <option value="">+ Pilih perangkat ({4 - selected.length} slot tersisa)</option>
                {remainingProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatIdr(getDefaultVariant(p).priceIdr)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="overflow-x-auto rounded-lg border border-[#E5E5E5]">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-white">
                  <th className="sticky left-0 z-10 w-44 bg-white p-4 text-xs font-semibold text-[#666666] align-top">
                    Spesifikasi
                  </th>
                  {selected.map((p) => {
                    const v = getDefaultVariant(p);
                    const avail = getAvailableStock(v);
                    return (
                      <th key={p.id} className="w-60 border-l border-[#EFEFEF] p-4 align-top font-normal">
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => onToggleCompare(p.id)}
                            aria-label={`Hapus ${p.name} dari perbandingan`}
                            className="absolute right-0 top-0 inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E5E5E5] bg-white text-[#555555] hover:text-[#D92D20]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                          <img
                            src={p.image}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="aspect-[4/3] w-full rounded-md bg-[#F5F5F5] object-cover"
                          />
                          <p className="mt-3 text-xs text-[#666666]">
                            {p.brand} · {p.family}
                          </p>
                          <button
                            type="button"
                            onClick={() => onViewDetail(p.id)}
                            className="mt-0.5 text-left text-sm font-semibold text-[#111111] hover:text-[#FF6B00]"
                          >
                            {p.name}
                          </button>
                          <p className="mt-2 text-lg font-bold text-[#111111] tabular-nums">
                            {formatIdr(v.priceIdr)}
                          </p>
                          <p className="text-[11px] text-[#16834A]">
                            {avail > 0 ? `${avail} unit tersedia` : 'Stok habis'}
                          </p>
                          <button
                            type="button"
                            onClick={() => onAddToCart(p.id, v.id)}
                            disabled={avail === 0}
                            className="mt-3 w-full rounded-md bg-[#111111] py-2 text-xs font-semibold text-white hover:bg-[#FF6B00] disabled:bg-[#CCCCCC]"
                          >
                            Tambah ke Keranjang
                          </button>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFEF]">
                <tr className="bg-[#FAFAFA]">
                  <td className="sticky left-0 bg-[#FAFAFA] px-4 py-3 text-xs font-semibold text-[#555555]">
                    Rating
                  </td>
                  {selected.map((p) => (
                    <td key={p.id} className="border-l border-[#EFEFEF] px-4 py-3 text-xs font-medium tabular-nums">
                      {p.rating.toFixed(1)} ★ ({p.reviewCount} ulasan)
                    </td>
                  ))}
                </tr>
                {dynamicKeys.map((key) => {
                  const vals = selected.map((p) => p.specs[key] || '—');
                  const isDiff = hasSpecDifference(vals);
                  const rowBg = highlightDiff && isDiff ? 'bg-[#FFF7F0]' : 'bg-white';
                  return (
                    <tr key={key} className={rowBg}>
                      <td
                        className={`sticky left-0 px-4 py-3 text-xs font-semibold ${rowBg} ${
                          highlightDiff && isDiff ? 'text-[#C85300]' : 'text-[#555555]'
                        }`}
                      >
                        {key}
                        {highlightDiff && isDiff && (
                          <>
                            {' '}
                            <span className="ml-1 text-[10px] font-medium">(berbeda)</span>
                          </>
                        )}
                      </td>
                      {selected.map((p, idx) => (
                        <td
                          key={p.id}
                          className="border-l border-[#EFEFEF] px-4 py-3 font-mono text-xs text-[#111111]"
                        >
                          {vals[idx]}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
