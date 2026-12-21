import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, Product } from '../types';
import { buildWhatsAppUrl, calculateCartSummary, formatIdr, getAvailableStock } from '../utils/commerce';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  products: Product[];
  onClose: () => void;
  onUpdateQty: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onCheckout: () => void;
  onBrowseCatalog: () => void;
}

export function CartDrawer({
  open,
  cart,
  products,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  onBrowseCatalog,
}: CartDrawerProps) {
  if (!open) return null;

  const summary = calculateCartSummary(cart, products);
  const resolvedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
      if (!variant) return null;
      return { item, product, variant, maxStock: getAvailableStock(variant) };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const waMessage = [
    'Halo Pusat Komputer, saya ingin menanyakan ketersediaan keranjang belanja saya:',
    ...resolvedItems.map(
      (r) => `- ${r.product.name} (${r.variant.label}) x${r.item.quantity} = ${formatIdr(r.variant.priceIdr * r.item.quantity)}`
    ),
    `Estimasi subtotal: ${formatIdr(summary.subtotalIdr)}`,
  ].join('\n');

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Keranjang belanja">
      <div className="fixed inset-0 bg-black/45" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#111111]" />
            <h2 className="text-base font-semibold text-[#111111]">
              Keranjang Belanja ({summary.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#555555] hover:bg-[#F5F5F5] hover:text-[#111111]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {resolvedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-3 h-10 w-10 text-[#CCCCCC]" />
              <p className="text-base font-semibold text-[#111111]">Keranjang masih kosong</p>
              <p className="mt-1 max-w-xs text-sm text-[#666666]">
                Jelajahi katalog ASUS kami untuk menemukan laptop, monitor, atau perangkat kerja yang sesuai.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseCatalog();
                }}
                className="mt-5 rounded-md bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#FF6B00]"
              >
                Jelajahi Katalog
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#EFEFEF]">
              {resolvedItems.map(({ item, product, variant, maxStock }) => (
                <li key={`${item.productId}-${item.variantId}`} className="flex gap-4 py-4">
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="h-20 w-24 shrink-0 rounded-md bg-[#F5F5F5] object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold leading-snug text-[#111111]">
                        {product.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.variantId)}
                        aria-label={`Hapus ${product.name} dari keranjang`}
                        className="shrink-0 p-1 text-[#888888] hover:text-[#D92D20]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-[#666666]">{variant.label}</p>
                    <p className="font-mono text-[11px] text-[#777777]">{variant.sku}</p>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="inline-flex items-center rounded-md border border-[#E5E5E5]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.variantId, -1)}
                          aria-label={`Kurangi jumlah ${product.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#333333] hover:bg-[#F5F5F5]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.productId, item.variantId, 1)}
                          disabled={item.quantity >= maxStock}
                          aria-label={`Tambah jumlah ${product.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#333333] hover:bg-[#F5F5F5] disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-bold text-[#111111] tabular-nums">
                        {formatIdr(variant.priceIdr * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {resolvedItems.length > 0 && (
          <div className="border-t border-[#E5E5E5] bg-[#FAFAFA] px-6 py-5">
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="text-[#666666]">Subtotal ({summary.itemCount} item)</span>
              <span className="text-lg font-bold text-[#111111] tabular-nums">
                {formatIdr(summary.subtotalIdr)}
              </span>
            </div>
            <p className="mb-4 text-xs text-[#666666]">
              Berat estimasi {summary.totalWeightKg} kg · Ongkir dan voucher dihitung saat checkout.
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCheckout();
                }}
                className="w-full rounded-md bg-[#FF6B00] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#E55E00]"
              >
                Lanjut ke Checkout
              </button>
              <a
                href={buildWhatsAppUrl(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#E5E5E5] bg-white px-4 py-2.5 text-sm font-medium text-[#111111] transition-colors hover:border-[#111111]"
              >
                <MessageCircle className="h-4 w-4 text-[#16834A]" />
                Tanya Keranjang via WhatsApp
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
