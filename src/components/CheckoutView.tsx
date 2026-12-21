import { useState } from 'react';
import { CheckCircle2, CreditCard, Landmark, Truck } from 'lucide-react';
import type { CartItem, OrderRecord, PaymentMethodType, Product } from '../types';
import { SHIPPING_ZONES, VOUCHERS } from '../data/seedData';
import { calculateCartSummary, calculateShippingQuotes, formatIdr } from '../utils/commerce';

interface CheckoutViewProps {
  cart: CartItem[];
  products: Product[];
  savedAddress?: {
    recipient: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  };
  onPlaceOrder: (orderData: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    address: string;
    city: string;
    postalCode: string;
    courier: string;
    shippingCostIdr: number;
    paymentMethod: PaymentMethodType;
    paymentProofRef?: string;
    voucherCode?: string;
  }) => OrderRecord;
  onGoToOrders: () => void;
  onBrowseCatalog: () => void;
}

export function CheckoutView({
  cart,
  products,
  savedAddress,
  onPlaceOrder,
  onGoToOrders,
  onBrowseCatalog,
}: CheckoutViewProps) {
  const [customerName, setCustomerName] = useState(savedAddress?.recipient || '');
  const [customerEmail, setCustomerEmail] = useState('pelanggan@pusatkomputer.id');
  const [customerPhone, setCustomerPhone] = useState(savedAddress?.phone || '');
  const [address, setAddress] = useState(savedAddress?.address || '');
  const [city, setCity] = useState(savedAddress?.city || 'Jakarta Selatan');
  const [postalCode, setPostalCode] = useState(savedAddress?.postalCode || '12950');
  const [selectedCourierId, setSelectedCourierId] = useState('sicepat-reg');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('qris');
  const [paymentProofRef, setPaymentProofRef] = useState('');
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const summary = calculateCartSummary(cart, products, appliedCode);
  const shippingQuotes = calculateShippingQuotes(city, summary.totalWeightKg);
  const activeCourier = shippingQuotes.find((q) => q.id === selectedCourierId) ?? shippingQuotes[0];
  const grandTotal = Math.max(0, summary.subtotalIdr - summary.discountIdr) + activeCourier.costIdr;

  const handleApplyVoucher = () => {
    setAppliedCode(voucherInput.trim().toUpperCase());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim() || !customerPhone.trim() || !address.trim() || !postalCode.trim()) {
      setFormError('Lengkapi nama penerima, nomor telepon, alamat, dan kode pos terlebih dahulu.');
      return;
    }

    if (paymentMethod === 'manual_transfer' && !paymentProofRef.trim()) {
      setFormError('Masukkan nomor referensi transfer bank atau catatan bukti transfer untuk verifikasi admin.');
      return;
    }

    const order = onPlaceOrder({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      address: address.trim(),
      city,
      postalCode: postalCode.trim(),
      courier: `${activeCourier.courier} ${activeCourier.service}`,
      shippingCostIdr: activeCourier.costIdr,
      paymentMethod,
      paymentProofRef: paymentMethod === 'manual_transfer' ? paymentProofRef.trim() : undefined,
      voucherCode: summary.appliedVoucher,
    });
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    const isManual = confirmedOrder.paymentMethod === 'manual_transfer';
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 lg:px-8">
        <div className="rounded-lg border border-[#E5E5E5] bg-white p-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-[#16834A]" />
            <div>
              <p className="text-xs font-medium text-[#16834A]">
                {isManual ? 'Menunggu Verifikasi Transfer Manual' : 'Menunggu Pembayaran Gateway'}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-[#111111]">
                Pesanan #{confirmedOrder.orderNumber} Diterima
              </h1>
              <p className="mt-1.5 text-sm text-[#555555]">
                Status transaksi saat ini:{' '}
                <span className="font-semibold text-[#111111]">{confirmedOrder.orderStatus}</span>.
                Stok telah direservasi dari inventori terpusat.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2 rounded-md bg-[#F5F5F5] p-5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#666666]">Penerima</span>
              <span className="font-medium text-[#111111]">{confirmedOrder.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#666666]">Pengiriman</span>
              <span className="font-medium text-[#111111]">
                {confirmedOrder.courier} ({confirmedOrder.city})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#666666]">Metode Pembayaran</span>
              <span className="font-medium text-[#111111]">
                {isManual
                  ? `Transfer Manual (Ref: ${confirmedOrder.paymentProofRef})`
                  : confirmedOrder.paymentMethod.toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E5E5E5] pt-2 text-base font-bold">
              <span>Total Tagihan</span>
              <span className="tabular-nums">{formatIdr(confirmedOrder.totalIdr)}</span>
            </div>
          </div>

          {isManual && (
            <div className="mt-5 rounded-md border border-[#E5E5E5] p-4 text-xs text-[#444444]">
              <p className="font-semibold text-[#111111]">Instruksi Rekening Transfer Manual</p>
              <p className="mt-1 font-mono">Bank BCA · 8820 1122 3344 · a.n. PT Pusat Komputer Indonesia</p>
              <p className="mt-1 text-[#666666]">
                Admin akan memverifikasi bukti transfer Anda melalui menu Admin → Pesanan.
              </p>
            </div>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onGoToOrders}
              className="rounded-md bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#FF6B00]"
            >
              Lacak Pesanan Saya
            </button>
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="rounded-md border border-[#E5E5E5] px-5 py-2.5 text-sm font-medium text-[#111111] hover:border-[#111111]"
            >
              Lanjut Belanja
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#111111]">Keranjang checkout kosong</h1>
        <p className="mt-2 text-sm text-[#666666]">
          Tambahkan produk dari katalog sebelum melanjutkan proses pembayaran.
        </p>
        <button
          type="button"
          onClick={onBrowseCatalog}
          className="mt-6 rounded-md bg-[#111111] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#FF6B00]"
        >
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 lg:px-8 lg:py-10">
      <div className="mb-8 border-b border-[#E5E5E5] pb-5">
        <p className="text-xs text-[#666666]">Beranda / Keranjang / Checkout</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111111]">Checkout</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* 1. Customer & Shipping Address */}
          <section className="rounded-lg border border-[#E5E5E5] bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-[#111111]">
              1. Informasi Penerima &amp; Alamat Pengiriman
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-name" className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Nama Lengkap *
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm focus:border-[#111111] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="co-phone" className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Nomor Telepon / WhatsApp *
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm focus:border-[#111111] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-email" className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Email Konfirmasi
                </label>
                <input
                  id="co-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm focus:border-[#111111] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-addr" className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Alamat Lengkap *
                </label>
                <textarea
                  id="co-addr"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-md border border-[#E5E5E5] px-3 py-2 text-sm focus:border-[#111111] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="co-city" className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Kota Tujuan
                </label>
                <select
                  id="co-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#E5E5E5] bg-white px-3 text-sm focus:border-[#111111] focus:outline-none"
                >
                  {Object.keys(SHIPPING_ZONES).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="co-postal" className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Kode Pos *
                </label>
                <input
                  id="co-postal"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm focus:border-[#111111] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 2. Courier Selection */}
          <section className="rounded-lg border border-[#E5E5E5] bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#111111]" />
              <h2 className="text-base font-semibold text-[#111111]">
                2. Pilihan Kurir Agregator ({summary.totalWeightKg} kg)
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {shippingQuotes.map((q) => (
                <label
                  key={q.id}
                  className={`flex cursor-pointer items-center justify-between rounded-md border p-3.5 transition-colors ${
                    selectedCourierId === q.id
                      ? 'border-[#111111] bg-[#FAFAFA]'
                      : 'border-[#E5E5E5] hover:border-[#AAAAAA]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      type="radio"
                      name="courier"
                      checked={selectedCourierId === q.id}
                      onChange={() => setSelectedCourierId(q.id)}
                      className="mt-1 accent-[#FF6B00]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">
                        {q.courier} {q.service}
                      </p>
                      <p className="text-xs text-[#666666]">Estimasi {q.eta}</p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#111111] tabular-nums">
                    {formatIdr(q.costIdr)}
                  </span>
                </label>
              ))}
            </div>
          </section>

          {/* 3. Payment Method */}
          <section className="rounded-lg border border-[#E5E5E5] bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-[#111111]">3. Metode Pembayaran</h2>
            <div className="space-y-3">
              {[
                { id: 'qris' as const, label: 'QRIS Instan', desc: 'Verifikasi otomatis melalui payment gateway', icon: CreditCard },
                { id: 'va_bca' as const, label: 'Virtual Account (BCA / Mandiri / BNI)', desc: 'Kode bayar otomatis, verifikasi instan', icon: CreditCard },
                { id: 'ewallet' as const, label: 'E-Wallet (GoPay / OVO / ShopeePay)', desc: 'Pembayaran digital instan', icon: CreditCard },
                { id: 'manual_transfer' as const, label: 'Transfer Bank Manual', desc: 'Status menunggu verifikasi admin dengan nomor referensi transfer', icon: Landmark },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <label
                    key={m.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors ${
                      paymentMethod === m.id
                        ? 'border-[#111111] bg-[#FAFAFA]'
                        : 'border-[#E5E5E5] hover:border-[#AAAAAA]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === m.id}
                      onChange={() => setPaymentMethod(m.id)}
                      className="mt-1 accent-[#FF6B00]"
                    />
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#333333]" />
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">{m.label}</p>
                      <p className="text-xs text-[#666666]">{m.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            {paymentMethod === 'manual_transfer' && (
              <div className="mt-4 rounded-md bg-[#F5F5F5] p-4">
                <p className="text-xs font-semibold text-[#111111]">
                  Rekening Tujuan: Bank BCA 8820 1122 3344 a.n. PT Pusat Komputer Indonesia
                </p>
                <label htmlFor="proof-ref" className="mt-3 mb-1.5 block text-xs font-medium text-[#444444]">
                  Nomor Referensi / Catatan Bukti Transfer *
                </label>
                <input
                  id="proof-ref"
                  type="text"
                  value={paymentProofRef}
                  onChange={(e) => setPaymentProofRef(e.target.value)}
                  placeholder="Contoh: BCA-TRF-20261220-1234"
                  className="h-10 w-full rounded-md border border-[#E5E5E5] bg-white px-3 font-mono text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>
            )}
          </section>
        </div>

        {/* Summary Column */}
        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <div className="space-y-4 rounded-lg border border-[#E5E5E5] bg-white p-6">
            <h2 className="text-base font-semibold text-[#111111]">Ringkasan Pesanan</h2>
            <ul className="divide-y divide-[#EFEFEF] text-sm">
              {cart.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                const variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
                return (
                  <li key={`${item.productId}-${item.variantId}`} className="flex justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#111111]">{product.name}</p>
                      <p className="text-xs text-[#666666]">
                        {variant.label} × {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold tabular-nums">
                      {formatIdr(variant.priceIdr * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-[#EFEFEF] pt-4">
              <label htmlFor="co-voucher" className="mb-1.5 block text-xs font-medium text-[#444444]">
                Kode Voucher ({Object.keys(VOUCHERS).join(', ')})
              </label>
              <div className="flex gap-2">
                <input
                  id="co-voucher"
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  placeholder="HEMAT500"
                  className="h-9 flex-1 rounded-md border border-[#E5E5E5] px-3 font-mono text-xs uppercase focus:border-[#111111] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyVoucher}
                  className="h-9 rounded-md border border-[#111111] px-3 text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white"
                >
                  Pakai
                </button>
              </div>
              {summary.voucherError && (
                <p className="mt-1.5 text-xs text-[#D92D20]">{summary.voucherError}</p>
              )}
              {summary.appliedVoucher && (
                <p className="mt-1.5 text-xs font-medium text-[#16834A]">
                  Voucher {summary.appliedVoucher} diterapkan (-{formatIdr(summary.discountIdr)})
                </p>
              )}
            </div>

            <div className="space-y-2 border-t border-[#EFEFEF] pt-4 text-sm">
              <div className="flex justify-between text-[#555555]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatIdr(summary.subtotalIdr)}</span>
              </div>
              {summary.discountIdr > 0 && (
                <div className="flex justify-between text-[#16834A]">
                  <span>Diskon Voucher</span>
                  <span className="tabular-nums">-{formatIdr(summary.discountIdr)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#555555]">
                <span>Ongkos Kirim</span>
                <span className="tabular-nums">{formatIdr(activeCourier.costIdr)}</span>
              </div>
              <div className="flex justify-between border-t border-[#E5E5E5] pt-3 text-base font-bold text-[#111111]">
                <span>Total</span>
                <span className="tabular-nums">{formatIdr(grandTotal)}</span>
              </div>
            </div>

            {formError && (
              <p className="rounded-md bg-[#D92D20]/10 px-3 py-2 text-xs font-medium text-[#D92D20]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-md bg-[#FF6B00] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#E55E00]"
            >
              Buat Pesanan Sekarang
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
