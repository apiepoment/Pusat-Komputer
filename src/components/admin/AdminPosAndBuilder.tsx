import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Minus,
  Monitor,
  Plus,
  Printer,
  Search,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import type { OrderRecord, PageBuilderBlock, Product } from '../../types';
import { formatIdr, getAvailableStock, getDefaultVariant } from '../../utils/commerce';

interface PageBuilderPanelProps {
  blocks: PageBuilderBlock[];
  onChangeBlocks: (next: PageBuilderBlock[]) => void;
  onPreviewStorefront: () => void;
}

export function PageBuilderPanel({
  blocks,
  onChangeBlocks,
  onPreviewStorefront,
}: PageBuilderPanelProps) {
  const [selectedId, setSelectedId] = useState(blocks[0]?.id ?? '');
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [publishedNote, setPublishedNote] = useState('');

  const activeBlock = blocks.find((b) => b.id === selectedId) ?? blocks[0];

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChangeBlocks(copy);
  };

  const toggleVisibility = (id: string) => {
    onChangeBlocks(blocks.map((b) => (b.id === id ? { ...b, visible: !b.visible } : b)));
  };

  const updateBlock = (id: string, patch: Partial<PageBuilderBlock>) => {
    onChangeBlocks(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const handlePublish = () => {
    setPublishedNote('Perubahan telah diterbitkan langsung ke Homepage Storefront.');
    setTimeout(() => setPublishedNote(''), 3000);
  };

  const widthClass =
    device === 'mobile' ? 'max-w-[390px]' : device === 'tablet' ? 'max-w-[768px]' : 'w-full';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
        <div>
          <h2 className="text-xl font-bold text-[#111111]">Page Builder (CMS Visual)</h2>
          <p className="text-xs text-[#666666]">
            Susun ulang blok halaman utama, ubah teks promosi, dan terbitkan tanpa menyentuh kode.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-[#E5E5E5] bg-white p-0.5">
            {[
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile' },
            ].map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDevice(d.id as typeof device)}
                  aria-label={`Pratinjau ${d.label}`}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded ${
                    device === d.id ? 'bg-[#111111] text-white' : 'text-[#555555] hover:bg-[#F5F5F5]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handlePublish}
            className="rounded-md bg-[#FF6B00] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E55E00]"
          >
            Simpan &amp; Publish
          </button>
          <button
            type="button"
            onClick={onPreviewStorefront}
            className="rounded-md border border-[#111111] px-4 py-2 text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white"
          >
            Lihat Live Storefront
          </button>
        </div>
      </div>

      {publishedNote && (
        <p className="flex items-center gap-2 rounded-md bg-[#16834A]/10 px-4 py-2.5 text-xs font-medium text-[#16834A]">
          <CheckCircle2 className="h-4 w-4" />
          {publishedNote}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Left: Block List */}
        <div className="space-y-2 rounded-lg border border-[#E5E5E5] bg-white p-4 xl:col-span-3">
          <p className="mb-2 text-xs font-semibold text-[#111111]">Struktur Blok Halaman</p>
          {blocks.map((block, idx) => (
            <div
              key={block.id}
              className={`rounded-md border p-2.5 transition-colors ${
                activeBlock?.id === block.id
                  ? 'border-[#111111] bg-[#FAFAFA]'
                  : 'border-[#E5E5E5]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedId(block.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate text-xs font-semibold text-[#111111]">{block.type.toUpperCase()}</p>
                  <p className="truncate text-[11px] text-[#666666]">{block.title}</p>
                </button>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => moveBlock(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Geser ${block.type} ke atas`}
                    className="p-1 text-[#555555] hover:text-[#111111] disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveBlock(idx, 1)}
                    disabled={idx === blocks.length - 1}
                    aria-label={`Geser ${block.type} ke bawah`}
                    className="p-1 text-[#555555] hover:text-[#111111] disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVisibility(block.id)}
                    aria-label={block.visible ? `Sembunyikan ${block.type}` : `Tampilkan ${block.type}`}
                    className="p-1 text-[#555555] hover:text-[#111111]"
                  >
                    {block.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5 text-[#D92D20]" />}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Center: Visual Canvas Preview */}
        <div className="flex justify-center overflow-x-auto rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-5 xl:col-span-5">
          <div className={`${widthClass} space-y-3 transition-all`}>
            {blocks
              .filter((b) => b.visible)
              .map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedId(b.id)}
                  className={`block w-full rounded-md border p-4 text-left transition-colors ${
                    b.type === 'hero' || b.type === 'b2b_banner'
                      ? 'bg-[#111111] text-white'
                      : 'bg-white text-[#111111]'
                  } ${
                    activeBlock?.id === b.id ? 'border-[#FF6B00] ring-2 ring-[#FF6B00]/25' : 'border-[#E5E5E5]'
                  }`}
                >
                  <p className="text-[10px] font-medium uppercase tracking-wide text-[#FF6B00]">
                    {b.accentLabel || b.type}
                  </p>
                  <p className="mt-1 text-sm font-bold leading-snug">{b.title}</p>
                  <p className={`mt-1 line-clamp-2 text-[11px] ${b.type === 'hero' || b.type === 'b2b_banner' ? 'text-white/70' : 'text-[#666666]'}`}>
                    {b.subtitle}
                  </p>
                  {b.ctaLabel && (
                    <span className="mt-2 inline-block rounded bg-[#FF6B00] px-2.5 py-1 text-[10px] font-semibold text-white">
                      {b.ctaLabel}
                    </span>
                  )}
                </button>
              ))}
          </div>
        </div>

        {/* Right: Inspector */}
        {activeBlock && (
          <div className="space-y-4 rounded-lg border border-[#E5E5E5] bg-white p-4 xl:col-span-4">
            <p className="text-xs font-semibold text-[#111111]">
              Properti Blok: {activeBlock.type.toUpperCase()}
            </p>
            <div>
              <label htmlFor="pb-accent" className="mb-1 block text-xs text-[#555555]">
                Label Aksen (Opsional)
              </label>
              <input
                id="pb-accent"
                type="text"
                value={activeBlock.accentLabel || ''}
                onChange={(e) => updateBlock(activeBlock.id, { accentLabel: e.target.value })}
                className="h-9 w-full rounded-md border border-[#E5E5E5] px-3 text-xs"
              />
            </div>
            <div>
              <label htmlFor="pb-title" className="mb-1 block text-xs text-[#555555]">
                Judul Utama
              </label>
              <textarea
                id="pb-title"
                rows={2}
                value={activeBlock.title}
                onChange={(e) => updateBlock(activeBlock.id, { title: e.target.value })}
                className="w-full rounded-md border border-[#E5E5E5] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="pb-subtitle" className="mb-1 block text-xs text-[#555555]">
                Subjudul / Deskripsi
              </label>
              <textarea
                id="pb-subtitle"
                rows={3}
                value={activeBlock.subtitle}
                onChange={(e) => updateBlock(activeBlock.id, { subtitle: e.target.value })}
                className="w-full rounded-md border border-[#E5E5E5] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="pb-cta" className="mb-1 block text-xs text-[#555555]">
                Teks Tombol CTA
              </label>
              <input
                id="pb-cta"
                type="text"
                value={activeBlock.ctaLabel || ''}
                onChange={(e) => updateBlock(activeBlock.id, { ctaLabel: e.target.value })}
                className="h-9 w-full rounded-md border border-[#E5E5E5] px-3 text-xs"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface PosTerminalPanelProps {
  products: Product[];
  shiftCashIdr: number;
  onCompletePosSale: (params: {
    items: Array<{ productId: string; variantId: string; quantity: number }>;
    paymentMethod: 'cash' | 'qris' | 'transfer';
    customerName: string;
  }) => OrderRecord;
}

export function PosTerminalPanel({
  products,
  shiftCashIdr,
  onCompletePosSale,
}: PosTerminalPanelProps) {
  const [search, setSearch] = useState('');
  const [posCart, setPosCart] = useState<Array<{ productId: string; variantId: string; quantity: number }>>([]);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris' | 'transfer'>('cash');
  const [customerName, setCustomerName] = useState('Pelanggan Walk-In');
  const [lastReceipt, setLastReceipt] = useState<OrderRecord | null>(null);

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.family.toLowerCase().includes(q) ||
      p.variants.some((v) => v.sku.toLowerCase().includes(q))
    );
  });

  const addToPos = (productId: string, variantId: string) => {
    const prod = products.find((p) => p.id === productId);
    const variant = prod?.variants.find((v) => v.id === variantId);
    if (!variant || getAvailableStock(variant) <= 0) return;
    setPosCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId && i.variantId === variantId);
      if (idx >= 0) {
        const copy = [...prev];
        if (copy[idx].quantity < getAvailableStock(variant)) {
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        }
        return copy;
      }
      return [...prev, { productId, variantId, quantity: 1 }];
    });
  };

  const updatePosQty = (productId: string, variantId: string, delta: number) => {
    setPosCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const subtotal = posCart.reduce((acc, item) => {
    const p = products.find((prod) => prod.id === item.productId);
    const v = p?.variants.find((vr) => vr.id === item.variantId);
    return acc + (v ? v.priceIdr * item.quantity : 0);
  }, 0);

  const handleCheckout = () => {
    if (posCart.length === 0) return;
    const order = onCompletePosSale({
      items: posCart,
      paymentMethod,
      customerName: customerName.trim() || 'Pelanggan Walk-In',
    });
    setLastReceipt(order);
    setPosCart([]);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
        <div>
          <h2 className="text-xl font-bold text-[#111111]">POS Kasir Toko</h2>
          <p className="text-xs text-[#666666]">
            Transaksi offline langsung memotong stok inventori terpusat yang sama dengan storefront.
          </p>
        </div>
        <div className="rounded-md bg-[#F5F5F5] px-4 py-2 text-xs">
          Kas Shift Aktif: <span className="font-mono font-bold tabular-nums">{formatIdr(shiftCashIdr)}</span>
        </div>
      </div>

      {lastReceipt && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#16834A]/30 bg-[#16834A]/10 px-5 py-3 text-xs text-[#16834A]">
          <div>
            <p className="font-semibold">
              Struk #{lastReceipt.orderNumber} berhasil dicatat ({formatIdr(lastReceipt.totalIdr)})
            </p>
            <p>Stok fisik gudang pusat otomatis diperbarui.</p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 font-semibold text-[#111111]"
          >
            <Printer className="h-3.5 w-3.5" />
            Cetak Struk
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Product Grid */}
        <div className="space-y-4 lg:col-span-8">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Scan barcode SKU atau cari nama produk..."
              className="h-10 w-full rounded-md border border-[#E5E5E5] bg-white pl-9 pr-3 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => {
              const v = getDefaultVariant(p);
              const avail = getAvailableStock(v);
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={avail === 0}
                  onClick={() => addToPos(p.id, v.id)}
                  className="flex flex-col rounded-lg border border-[#E5E5E5] bg-white p-3 text-left transition-colors hover:border-[#111111] disabled:opacity-45"
                >
                  <p className="font-mono text-[10px] text-[#666666]">{v.sku}</p>
                  <p className="mt-1 line-clamp-2 text-xs font-semibold text-[#111111]">{p.name}</p>
                  <div className="mt-auto flex items-baseline justify-between pt-3">
                    <span className="text-sm font-bold text-[#111111] tabular-nums">
                      {formatIdr(v.priceIdr)}
                    </span>
                    <span className="text-[11px] text-[#666666] tabular-nums">Stok: {avail}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cart & Checkout */}
        <div className="flex flex-col rounded-lg border border-[#E5E5E5] bg-white p-5 lg:col-span-4">
          <h3 className="mb-3 text-sm font-semibold text-[#111111]">Keranjang Kasir</h3>
          <input
            type="text"
            aria-label="Nama pelanggan"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="mb-3 h-9 rounded-md border border-[#E5E5E5] px-3 text-xs"
          />

          <div className="min-h-[180px] flex-1 space-y-2 divide-y divide-[#F0F0F0]">
            {posCart.length === 0 ? (
              <p className="py-12 text-center text-xs text-[#777777]">
                Klik produk di sebelah kiri untuk menambahkan ke struk.
              </p>
            ) : (
              posCart.map((item) => {
                const p = products.find((prod) => prod.id === item.productId);
                const v = p?.variants.find((vr) => vr.id === item.variantId);
                if (!p || !v) return null;
                return (
                  <div key={`${item.productId}-${item.variantId}`} className="flex items-center justify-between gap-2 pt-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#111111]">{p.name}</p>
                      <p className="text-[11px] text-[#666666] tabular-nums">
                        {formatIdr(v.priceIdr)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updatePosQty(item.productId, item.variantId, -1)}
                        aria-label="Kurangi"
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E5E5E5]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updatePosQty(item.productId, item.variantId, 1)}
                        aria-label="Tambah"
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E5E5E5]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updatePosQty(item.productId, item.variantId, -item.quantity)}
                        aria-label="Hapus item"
                        className="p-1 text-[#888888] hover:text-[#D92D20]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-4 space-y-3 border-t border-[#E5E5E5] pt-4">
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'cash', label: 'Tunai' },
                  { id: 'qris', label: 'QRIS' },
                  { id: 'transfer', label: 'Transfer' },
                ] as const
              ).map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`rounded-md border py-2 text-[11px] font-semibold uppercase ${
                    paymentMethod === pm.id
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-[#E5E5E5] text-[#444444]'
                  }`}
                >
                  {pm.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between text-sm font-bold">
              <span>Total Bayar</span>
              <span className="text-lg tabular-nums">{formatIdr(subtotal)}</span>
            </div>

            <button
              type="button"
              disabled={posCart.length === 0}
              onClick={handleCheckout}
              className="w-full rounded-md bg-[#FF6B00] py-3 text-sm font-semibold text-white hover:bg-[#E55E00] disabled:bg-[#CCCCCC]"
            >
              Selesaikan Transaksi POS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
