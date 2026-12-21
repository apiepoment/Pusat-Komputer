import { useState } from 'react';
import { Award, Heart, MapPin, Package, Trash2 } from 'lucide-react';
import type { LoyaltyTransaction, OrderRecord, Product } from '../types';
import { formatIdr, getDefaultVariant, getLoyaltyTier } from '../utils/commerce';

interface AccountViewProps {
  orders: OrderRecord[];
  wishlist: string[];
  products: Product[];
  loyaltyPoints: number;
  loyaltyHistory: LoyaltyTransaction[];
  savedAddresses: Array<{
    id: string;
    label: string;
    recipient: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
    isDefault: boolean;
  }>;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string, variantId: string) => void;
  onViewDetail: (productId: string) => void;
  onRedeemPoints: (pointsToSpend: number, label: string) => void;
}

export function AccountView({
  orders,
  wishlist,
  products,
  loyaltyPoints,
  loyaltyHistory,
  savedAddresses,
  onToggleWishlist,
  onAddToCart,
  onViewDetail,
  onRedeemPoints,
}: AccountViewProps) {
  const [tab, setTab] = useState<'overview' | 'orders' | 'wishlist' | 'rewards' | 'addresses'>('overview');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(orders[0]?.id ?? null);
  const [rewardFeedback, setRewardFeedback] = useState('');

  const tierInfo = getLoyaltyTier(loyaltyPoints);
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? orders[0];

  const handleRedeem = (cost: number, label: string) => {
    if (loyaltyPoints < cost) return;
    onRedeemPoints(cost, label);
    setRewardFeedback(`Berhasil menukar ${cost.toLocaleString('id-ID')} poin untuk ${label}.`);
    setTimeout(() => setRewardFeedback(''), 3500);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 lg:px-8 lg:py-10">
      <div className="mb-8 border-b border-[#E5E5E5] pb-5">
        <p className="text-xs text-[#666666]">Beranda / Akun Saya</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111111]">
          Portal Pelanggan
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Kelola pesanan, status pengiriman, wishlist, poin loyalty, dan alamat tersimpan.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Menu akun" className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-1">
          {[
            { id: 'overview', label: 'Ringkasan', icon: Package },
            { id: 'orders', label: `Pesanan (${orders.length})`, icon: Package },
            { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
            { id: 'rewards', label: 'Loyalty & Poin', icon: Award },
            { id: 'addresses', label: 'Alamat Tersimpan', icon: MapPin },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  tab === item.id
                    ? 'bg-[#111111] text-white'
                    : 'text-[#444444] hover:bg-[#F5F5F5] hover:text-[#111111]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="min-w-0 space-y-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border border-[#E5E5E5] p-5">
                  <p className="text-xs text-[#666666]">Total Pesanan</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#111111]">{orders.length}</p>
                </div>
                <div className="rounded-lg border border-[#E5E5E5] p-5">
                  <p className="text-xs text-[#666666]">Poin Loyalty</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#FF6B00]">
                    {loyaltyPoints.toLocaleString('id-ID')}
                  </p>
                  <p className="mt-1 text-xs text-[#555555]">Tier: {tierInfo.tier}</p>
                </div>
                <div className="rounded-lg border border-[#E5E5E5] p-5">
                  <p className="text-xs text-[#666666]">Wishlist Tersimpan</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#111111]">
                    {wishlistProducts.length}
                  </p>
                </div>
              </div>

              {orders[0] && (
                <div className="rounded-lg border border-[#E5E5E5] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#666666]">Pesanan Terbaru</p>
                      <p className="font-mono text-base font-bold text-[#111111]">
                        #{orders[0].orderNumber}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#FF6B00]">
                      {orders[0].orderStatus}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#555555]">
                    {orders[0].items.map((i) => `${i.name} (${i.quantity}×)`).join(', ')} ·{' '}
                    <span className="font-semibold text-[#111111] tabular-nums">
                      {formatIdr(orders[0].totalIdr)}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOrderId(orders[0].id);
                      setTab('orders');
                    }}
                    className="mt-4 text-xs font-semibold text-[#111111] underline underline-offset-4 hover:text-[#FF6B00]"
                  >
                    Lihat timeline pengiriman
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-6">
              {orders.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[#D4D4D4] p-8 text-center text-sm text-[#666666]">
                  Belum ada riwayat pesanan.
                </p>
              ) : (
                <div className="grid gap-6 xl:grid-cols-12">
                  <div className="space-y-3 xl:col-span-5">
                    {orders.map((order) => (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className={`w-full rounded-lg border p-4 text-left transition-colors ${
                          selectedOrder?.id === order.id
                            ? 'border-[#111111] bg-[#FAFAFA]'
                            : 'border-[#E5E5E5] hover:border-[#AAAAAA]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#111111]">
                            #{order.orderNumber}
                          </span>
                          <span className="text-[11px] text-[#666666]">{order.channel}</span>
                        </div>
                        <p className="mt-1 text-xs font-medium text-[#FF6B00]">
                          {order.orderStatus}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-xs text-[#666666]">
                          <span>{order.createdAt}</span>
                          <span className="font-bold text-[#111111] tabular-nums">
                            {formatIdr(order.totalIdr)}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {selectedOrder && (
                    <div className="space-y-5 rounded-lg border border-[#E5E5E5] p-6 xl:col-span-7">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFEFEF] pb-4">
                        <div>
                          <p className="font-mono text-lg font-bold text-[#111111]">
                            #{selectedOrder.orderNumber}
                          </p>
                          <p className="text-xs text-[#666666]">
                            {selectedOrder.createdAt} · Pembayaran: {selectedOrder.paymentStatus}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#FF6B00]">
                          {selectedOrder.orderStatus}
                        </span>
                      </div>

                      <div className="space-y-2.5 text-sm">
                        <p className="text-xs font-semibold text-[#111111]">Status Timeline</p>
                        <ol className="space-y-2">
                          {selectedOrder.timeline.map((step) => (
                            <li key={step.label} className="flex items-center justify-between text-xs">
                              <span className={step.done ? 'font-semibold text-[#111111]' : 'text-[#888888]'}>
                                {step.done ? '✓ ' : '○ '}
                                {step.label}
                              </span>
                              <span className="text-[#777777]">{step.timestamp}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="border-t border-[#EFEFEF] pt-4 text-xs">
                        <p className="font-semibold text-[#111111]">Item Pesanan</p>
                        <ul className="mt-2 space-y-1.5">
                          {selectedOrder.items.map((item) => (
                            <li key={item.sku} className="flex justify-between text-[#444444]">
                              <span>
                                {item.name} ({item.quantity}×)
                              </span>
                              <span className="font-mono tabular-nums">
                                {formatIdr(item.unitPriceIdr * item.quantity)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        {selectedOrder.trackingNumber && (
                          <p className="mt-3 text-[#555555]">
                            Resi Pengiriman ({selectedOrder.courier}):{' '}
                            <span className="font-mono font-semibold text-[#111111]">
                              {selectedOrder.trackingNumber}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div>
              {wishlistProducts.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[#D4D4D4] p-8 text-center text-sm text-[#666666]">
                  Belum ada produk di wishlist Anda.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {wishlistProducts.map((p) => {
                    const v = getDefaultVariant(p);
                    return (
                      <div key={p.id} className="flex gap-4 rounded-lg border border-[#E5E5E5] p-4">
                        <img
                          src={p.image}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="h-20 w-24 shrink-0 rounded-md bg-[#F5F5F5] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-[#666666]">{p.family}</p>
                          <button
                            type="button"
                            onClick={() => onViewDetail(p.id)}
                            className="line-clamp-1 text-left text-sm font-semibold text-[#111111] hover:text-[#FF6B00]"
                          >
                            {p.name}
                          </button>
                          <p className="mt-1 text-sm font-bold text-[#111111] tabular-nums">
                            {formatIdr(v.priceIdr)}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onAddToCart(p.id, v.id)}
                              className="rounded-md bg-[#111111] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#FF6B00]"
                            >
                              Tambah
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleWishlist(p.id)}
                              aria-label={`Hapus ${p.name} dari wishlist`}
                              className="p-1.5 text-[#777777] hover:text-[#D92D20]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'rewards' && (
            <div className="space-y-6">
              <div className="rounded-lg bg-[#111111] p-6 text-white">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-white/70">Tier Keanggotaan Saat Ini</p>
                    <h2 className="mt-1 text-2xl font-bold">{tierInfo.tier}</h2>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/70">Saldo Poin</p>
                    <p className="text-3xl font-bold text-[#FF6B00] tabular-nums">
                      {loyaltyPoints.toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
                <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full bg-[#FF6B00] transition-all"
                    style={{ width: `${tierInfo.progressPct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-white/65">
                  {tierInfo.nextThreshold
                    ? `${(tierInfo.nextThreshold - loyaltyPoints).toLocaleString('id-ID')} poin lagi menuju tier berikutnya.`
                    : 'Anda telah mencapai tier tertinggi Platinum.'}
                </p>
              </div>

              {rewardFeedback && (
                <p className="rounded-md bg-[#16834A]/10 px-4 py-2.5 text-xs font-medium text-[#16834A]">
                  {rewardFeedback}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { cost: 500, label: 'Voucher Potongan Rp50.000' },
                  { cost: 1500, label: 'Voucher Potongan Rp150.000' },
                ].map((rw) => (
                  <div key={rw.label} className="flex items-center justify-between rounded-lg border border-[#E5E5E5] p-4">
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">{rw.label}</p>
                      <p className="text-xs text-[#666666] tabular-nums">
                        {rw.cost.toLocaleString('id-ID')} poin
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={loyaltyPoints < rw.cost}
                      onClick={() => handleRedeem(rw.cost, rw.label)}
                      className="rounded-md bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#FF6B00] disabled:bg-[#CCCCCC]"
                    >
                      Tukar
                    </button>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-[#E5E5E5]">
                <div className="border-b border-[#EFEFEF] px-5 py-3 text-sm font-semibold text-[#111111]">
                  Riwayat Poin
                </div>
                <ul className="divide-y divide-[#EFEFEF] text-sm">
                  {loyaltyHistory.map((tx) => (
                    <li key={tx.id} className="flex items-center justify-between px-5 py-3">
                      <div>
                        <p className="text-sm text-[#111111]">{tx.description}</p>
                        <p className="text-xs text-[#666666]">{tx.date}</p>
                      </div>
                      <span
                        className={`font-mono text-sm font-semibold tabular-nums ${
                          tx.points >= 0 ? 'text-[#16834A]' : 'text-[#D92D20]'
                        }`}
                      >
                        {tx.points >= 0 ? `+${tx.points}` : tx.points}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === 'addresses' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {savedAddresses.map((addr) => (
                <div key={addr.id} className="rounded-lg border border-[#E5E5E5] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#111111]">{addr.label}</span>
                    {addr.isDefault && (
                      <span className="text-xs font-medium text-[#FF6B00]">Utama</span>
                    )}
                  </div>
                  <p className="mt-2 text-sm font-medium text-[#333333]">{addr.recipient}</p>
                  <p className="text-xs text-[#666666]">{addr.phone}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#555555]">
                    {addr.address}, {addr.city} {addr.postalCode}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
