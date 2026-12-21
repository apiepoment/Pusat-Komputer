import { useState } from 'react';
import {
  BarChart3,
  Bot,
  Box,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  LayoutTemplate,
  Loader2,
  Package,
  RefreshCw,
  ShoppingCart,
  Store,
  Upload,
} from 'lucide-react';
import type {
  AdminTab,
  B2BQuotation,
  DataGovernanceStatus,
  MarketplaceChannel,
  OrderRecord,
  OrderStatus,
  PageBuilderBlock,
  Product,
  StockMovement,
} from '../types';
import { formatIdr, getAvailableStock, getDefaultVariant, parseCsvProducts } from '../utils/commerce';
import { PageBuilderPanel, PosTerminalPanel } from './admin/AdminPosAndBuilder';

interface AdminDashboardViewProps {
  products: Product[];
  orders: OrderRecord[];
  quotations: B2BQuotation[];
  pageBlocks: PageBuilderBlock[];
  marketplaceChannels: MarketplaceChannel[];
  stockMovements: StockMovement[];
  posShiftCashIdr: number;
  onUpdateProductStatus: (productId: string, status: DataGovernanceStatus) => void;
  onUpdateProductPrice: (productId: string, variantId: string, priceIdr: number) => void;
  onAdjustStock: (productId: string, variantId: string, delta: number, reason: string) => void;
  onImportProducts: (rows: ReturnType<typeof parseCsvProducts>) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onVerifyManualPayment: (orderId: string, approved: boolean) => void;
  onSendQuotationOffer: (quoteId: string, unitPriceIdr: number, note: string) => void;
  onChangePageBlocks: (blocks: PageBuilderBlock[]) => void;
  onPreviewStorefront: () => void;
  onSyncChannel: (channelId: string) => void;
  onCompletePosSale: (params: {
    items: Array<{ productId: string; variantId: string; quantity: number }>;
    paymentMethod: 'cash' | 'qris' | 'transfer';
    customerName: string;
  }) => OrderRecord;
}

const PAYMENT_METHOD_LABELS: Record<OrderRecord['paymentMethod'], string> = {
  qris: 'QRIS Instan',
  va_bca: 'Virtual Account BCA',
  ewallet: 'E-Wallet',
  manual_transfer: 'Transfer Bank Manual',
};

const PAYMENT_STATUS_LABELS: Record<OrderRecord['paymentStatus'], string> = {
  'Pending Verification': 'Menunggu Verifikasi',
  Verified: 'Terverifikasi',
  Unpaid: 'Belum Dibayar',
  Rejected: 'Ditolak',
};

const QUOTE_STATUS_LABELS: Record<B2BQuotation['status'], string> = {
  Draft: 'Draft',
  Submitted: 'Diajukan',
  'Under Review': 'Sedang Ditinjau',
  Negotiation: 'Negosiasi',
  Sent: 'Penawaran Terkirim',
  Accepted: 'Disetujui / PO',
  Rejected: 'Ditolak',
};

export function AdminDashboardView({
  products,
  orders,
  quotations,
  pageBlocks,
  marketplaceChannels,
  stockMovements,
  posShiftCashIdr,
  onUpdateProductStatus,
  onUpdateProductPrice,
  onAdjustStock,
  onImportProducts,
  onUpdateOrderStatus,
  onVerifyManualPayment,
  onSendQuotationOffer,
  onChangePageBlocks,
  onPreviewStorefront,
  onSyncChannel,
  onCompletePosSale,
}: AdminDashboardViewProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [csvText, setCsvText] = useState(
    'name,family,category,sku,price,stock\nASUS Zenbook S14 OLED (UX5406),Zenbook,laptop,AS-UX5406-U7,26999000,6\nASUS TUF Gaming VG27AQ3A,TUF Gaming,monitor,AS-MON-VG27AQ3A,3899000,12'
  );
  const [importNotice, setImportNotice] = useState('');
  const [quoteDrafts, setQuoteDrafts] = useState<Record<string, { price: string; note: string }>>({});
  const [copyProductId, setCopyProductId] = useState(products[0]?.id || '');
  const [copyTone, setCopyTone] = useState('Profesional, ringkas, fokus manfaat');
  const [copyLoading, setCopyLoading] = useState(false);
  const [copyError, setCopyError] = useState('');
  const [copyResult, setCopyResult] = useState<{
    shortDescription: string;
    fullDescription: string;
    seoTitle: string;
    seoDescription: string;
  } | null>(null);

  const totalRevenue = orders
    .filter((o) => o.orderStatus !== 'Dibatalkan')
    .reduce((acc, o) => acc + o.totalIdr, 0);
  const pendingVerifications = orders.filter((o) => o.paymentStatus === 'Pending Verification').length;
  const lowStockCount = products.filter((p) => getAvailableStock(getDefaultVariant(p)) <= 5).length;

  const salesByChannel = [
    { label: 'Web Store', value: orders.filter((o) => o.channel === 'Web Storefront').reduce((a, o) => a + o.totalIdr, 0) },
    { label: 'Tokopedia', value: marketplaceChannels.find((c) => c.name === 'Tokopedia')?.monthlyRevenueIdr ?? 0 },
    { label: 'Shopee', value: marketplaceChannels.find((c) => c.name === 'Shopee')?.monthlyRevenueIdr ?? 0 },
    { label: 'TikTok Shop', value: marketplaceChannels.find((c) => c.name === 'TikTok Shop')?.monthlyRevenueIdr ?? 0 },
    { label: 'POS Toko', value: orders.filter((o) => o.channel === 'POS Toko').reduce((a, o) => a + o.totalIdr, 0) },
  ];
  const maxChartVal = Math.max(1, ...salesByChannel.map((s) => s.value));

  const handleParseImport = () => {
    const rows = parseCsvProducts(csvText);
    if (rows.length === 0) {
      setImportNotice('Format CSV tidak valid atau kosong.');
      return;
    }
    const existingSkus = new Set(products.flatMap((p) => p.variants.map((v) => v.sku)));
    const uniqueRows = rows.filter((r) => !existingSkus.has(r.sku));
    const dupCount = rows.length - uniqueRows.length;
    if (uniqueRows.length > 0) {
      onImportProducts(uniqueRows);
    }
    setImportNotice(
      `Berhasil mengimpor ${uniqueRows.length} produk baru sebagai status "Needs Verification".${dupCount > 0 ? ` ${dupCount} SKU duplikat dilewati.` : ''}`
    );
  };

  const handleGenerateCopy = async () => {
    const target = products.find((p) => p.id === copyProductId);
    if (!target) return;
    setCopyLoading(true);
    setCopyError('');
    setCopyResult(null);
    try {
      const res = await fetch('/api/ai/generate-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: target.name,
          family: target.family,
          specs: Object.entries(target.specs).map(([k, v]) => `${k}: ${v}`).join(', '),
          tone: copyTone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCopyError(data.error || 'Gagal menghasilkan copy.');
      } else {
        setCopyResult(data);
      }
    } catch {
      setCopyError('Tidak dapat terhubung ke endpoint generator AI.');
    } finally {
      setCopyLoading(false);
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof BarChart3 }> = [
    { id: 'overview', label: 'Ringkasan', icon: BarChart3 },
    { id: 'products', label: 'Produk & Import', icon: Box },
    { id: 'inventory', label: 'Inventori Terpusat', icon: Package },
    { id: 'orders', label: `Pesanan (${orders.length})`, icon: ShoppingCart },
    { id: 'quotations', label: `B2B Quotes (${quotations.length})`, icon: Building2 },
    { id: 'pagebuilder', label: 'Page Builder', icon: LayoutTemplate },
    { id: 'marketplace', label: 'Marketplace', icon: FileSpreadsheet },
    { id: 'pos', label: 'POS Kasir', icon: Store },
    { id: 'ai', label: 'AI Commerce', icon: Bot },
  ];

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#FAFAFA]">
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[240px_1fr]">
        {/* Dark Admin Sidebar */}
        <aside className="bg-[#111111] p-4 text-white lg:min-h-[calc(100vh-72px)]">
          <div className="mb-4 border-b border-white/15 px-3 pb-3">
            <p className="text-sm font-bold tracking-tight">Admin Control Center</p>
            <p className="text-[11px] text-white/55">Operasional Pusat Komputer</p>
          </div>
          <nav aria-label="Menu admin" className="flex gap-1 overflow-x-auto lg:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                    tab === item.id
                      ? 'bg-[#FF6B00] text-white'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="min-w-0 p-5 lg:p-8">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-[#111111]">Ringkasan Operasional</h1>
                <p className="text-sm text-[#666666]">
                  Pantau penjualan lintas kanal, verifikasi transfer manual, dan kesiapan stok ASUS.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-lg border border-[#E5E5E5] bg-white p-5">
                  <p className="text-xs text-[#666666]">Nilai Pesanan Aktif</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#111111]">
                    {formatIdr(totalRevenue)}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E5E5E5] bg-white p-5">
                  <p className="text-xs text-[#666666]">Total Pesanan</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#111111]">{orders.length}</p>
                </div>
                <div className="rounded-lg border border-[#E5E5E5] bg-white p-5">
                  <p className="text-xs text-[#666666]">Verifikasi Transfer Pending</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#FF6B00]">
                    {pendingVerifications}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E5E5E5] bg-white p-5">
                  <p className="text-xs text-[#666666]">SKU Stok Menipis (≤5)</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#111111]">{lowStockCount}</p>
                </div>
              </div>

              {/* Clean SVG Bar Chart */}
              <div className="rounded-lg border border-[#E5E5E5] bg-white p-6">
                <h2 className="mb-4 text-sm font-semibold text-[#111111]">
                  Distribusi Pendapatan Lintas Kanal (Simulasi Bulanan + Order Aktif)
                </h2>
                <div className="space-y-3">
                  {salesByChannel.map((row) => (
                    <div key={row.label} className="grid grid-cols-[100px_1fr_130px] items-center gap-3 text-xs">
                      <span className="font-medium text-[#444444]">{row.label}</span>
                      <div className="h-3 overflow-hidden rounded bg-[#F0F0F0]">
                        <div
                          className="h-full rounded bg-[#111111]"
                          style={{
                            width: `${row.value === 0 ? 0 : Math.max(2, Math.round((row.value / maxChartVal) * 100))}%`,
                          }}
                        />
                      </div>
                      <span className="text-right font-mono font-semibold text-[#111111] tabular-nums">
                        {formatIdr(row.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#111111]">Manajemen Produk &amp; Import CSV</h2>
                <p className="text-xs text-[#666666]">
                  Kelola status verifikasi katalog (data governance) serta harga jual internal sebelum tampil di storefront.
                </p>
              </div>

              {/* Bulk CSV Import */}
              <div className="space-y-3 rounded-lg border border-[#E5E5E5] bg-white p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#111111]">
                  <Upload className="h-4 w-4" />
                  <span>Import Katalog Massal (CSV dengan Deteksi Duplikat SKU)</span>
                </div>
                <textarea
                  rows={3}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  className="w-full rounded-md border border-[#E5E5E5] p-3 font-mono text-xs"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleParseImport}
                    className="rounded-md bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#FF6B00]"
                  >
                    Proses Import ke Draft Verifikasi
                  </button>
                  {importNotice && <span className="text-xs font-medium text-[#16834A]">{importNotice}</span>}
                </div>
              </div>

              {/* Product Table */}
              <div className="overflow-x-auto rounded-lg border border-[#E5E5E5] bg-white">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] font-semibold text-[#666666]">
                      <th className="px-4 py-3">Produk</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Sumber</th>
                      <th className="px-4 py-3">Harga Retail</th>
                      <th className="px-4 py-3">Stok Tersedia</th>
                      <th className="px-4 py-3">Status Governance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEFEF]">
                    {products.map((p) => {
                      const v = getDefaultVariant(p);
                      return (
                        <tr key={p.id}>
                          <td className="px-4 py-3 font-semibold text-[#111111]">
                            {p.name}
                            <div className="text-[11px] font-normal text-[#666666]">
                              {p.brand} · {p.family}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-[#555555]">{v.sku}</td>
                          <td className="px-4 py-3 text-[#666666]">{p.sourceDoc}</td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              aria-label={`Harga ${p.name}`}
                              defaultValue={v.priceIdr}
                              onBlur={(e) => {
                                const nextVal = Number(e.target.value);
                                if (nextVal > 0 && nextVal !== v.priceIdr) {
                                  onUpdateProductPrice(p.id, v.id, nextVal);
                                }
                              }}
                              className="h-8 w-28 rounded border border-[#E5E5E5] px-2 font-mono text-xs tabular-nums"
                            />
                          </td>
                          <td className="px-4 py-3 font-semibold tabular-nums">
                            {getAvailableStock(v)}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              aria-label={`Status ${p.name}`}
                              value={p.dataStatus}
                              onChange={(e) =>
                                onUpdateProductStatus(p.id, e.target.value as DataGovernanceStatus)
                              }
                              className="h-8 rounded border border-[#E5E5E5] bg-white px-2 text-xs font-medium"
                            >
                              {(['Imported', 'Needs Verification', 'Verified', 'Approved', 'Published', 'Archived'] as const).map(
                                (st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                )
                              )}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'inventory' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#111111]">Inventori Terpusat</h2>
                <p className="text-xs text-[#666666]">
                  Available Stock = Physical Stock − Reserved Stock. Dibagikan otomatis ke Web, POS, dan Marketplace.
                </p>
              </div>
              <div className="overflow-x-auto rounded-lg border border-[#E5E5E5] bg-white">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] font-semibold text-[#666666]">
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Produk</th>
                      <th className="px-4 py-3 text-right">Fisik</th>
                      <th className="px-4 py-3 text-right">Direservasi</th>
                      <th className="px-4 py-3 text-right">Tersedia</th>
                      <th className="px-4 py-3 text-right">Penyesuaian</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEFEF]">
                    {products.map((p) => {
                      const v = getDefaultVariant(p);
                      const avail = getAvailableStock(v);
                      return (
                        <tr key={p.id}>
                          <td className="px-4 py-3 font-mono text-[#555555]">{v.sku}</td>
                          <td className="px-4 py-3 font-medium text-[#111111]">{p.name}</td>
                          <td className="px-4 py-3 text-right tabular-nums">{v.physicalStock}</td>
                          <td className="px-4 py-3 text-right text-[#D98A00] tabular-nums">
                            {v.reservedStock}
                          </td>
                          <td className={`px-4 py-3 text-right font-bold tabular-nums ${avail <= 5 ? 'text-[#D92D20]' : 'text-[#16834A]'}`}>
                            {avail}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => onAdjustStock(p.id, v.id, -1, 'Koreksi stok keluar manual')}
                                className="rounded border border-[#E5E5E5] px-2 py-1 hover:border-[#111111]"
                              >
                                -1
                              </button>
                              <button
                                type="button"
                                onClick={() => onAdjustStock(p.id, v.id, 5, 'Restock gudang pusat')}
                                className="rounded border border-[#E5E5E5] px-2 py-1 hover:border-[#111111]"
                              >
                                +5
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="rounded-lg border border-[#E5E5E5] bg-white p-5">
                <h3 className="mb-3 text-sm font-semibold text-[#111111]">Riwayat Pergerakan Stok</h3>
                <ul className="divide-y divide-[#EFEFEF] text-xs">
                  {stockMovements.slice(0, 8).map((mv) => (
                    <li key={mv.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                      <div>
                        <span className="font-mono text-[#555555]">{mv.sku}</span> ·{' '}
                        <span className="font-medium text-[#111111]">{mv.reason}</span>{' '}
                        <span className="text-[#777777]">({mv.channel})</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[#777777]">{mv.timestamp}</span>
                        <span className={`font-mono font-bold tabular-nums ${mv.delta >= 0 ? 'text-[#16834A]' : 'text-[#D92D20]'}`}>
                          {mv.delta >= 0 ? `+${mv.delta}` : mv.delta}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#111111]">Manajemen Pesanan &amp; Verifikasi Transfer</h2>
                <p className="text-xs text-[#666666]">
                  Setujui atau tolak pembayaran transfer manual dan perbarui status pengiriman.
                </p>
              </div>
              <div className="space-y-4">
                {orders.map((order) => (
                  <article key={order.id} className="rounded-lg border border-[#E5E5E5] bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFEFEF] pb-3">
                      <div>
                        <p className="font-mono text-sm font-bold text-[#111111]">
                          #{order.orderNumber} · {order.channel}
                        </p>
                        <p className="text-xs text-[#666666]">
                          {order.customerName} ({order.city}) · {order.createdAt}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#111111] tabular-nums">
                          {formatIdr(order.totalIdr)}
                        </span>
                        <select
                          aria-label={`Ubah status pesanan ${order.orderNumber}`}
                          value={order.orderStatus}
                          onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                          className="h-8 rounded border border-[#E5E5E5] bg-white px-2 text-xs font-medium"
                        >
                          {(['Menunggu Pembayaran', 'Menunggu Verifikasi Admin', 'Diproses', 'Dikirim', 'Selesai', 'Dibatalkan'] as const).map(
                            (st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <p className="text-[#555555]">
                        Pembayaran:{' '}
                        <span className="font-semibold text-[#111111]">
                          {PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}
                        </span>{' '}
                        · Status:{' '}
                        <span
                          className={`font-semibold ${
                            order.paymentStatus === 'Verified'
                              ? 'text-[#16834A]'
                              : order.paymentStatus === 'Rejected'
                                ? 'text-[#D92D20]'
                                : 'text-[#FF6B00]'
                          }`}
                        >
                          {PAYMENT_STATUS_LABELS[order.paymentStatus] || order.paymentStatus}
                        </span>
                        {order.paymentProofRef ? ` (Ref: ${order.paymentProofRef})` : ''}
                      </p>

                      {order.paymentStatus === 'Pending Verification' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => onVerifyManualPayment(order.id, true)}
                            className="rounded-md bg-[#16834A] px-3 py-1.5 font-semibold text-white"
                          >
                            Setujui Pembayaran
                          </button>
                          <button
                            type="button"
                            onClick={() => onVerifyManualPayment(order.id, false)}
                            className="rounded-md border border-[#D92D20] px-3 py-1.5 font-semibold text-[#D92D20]"
                          >
                            Tolak
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {tab === 'quotations' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#111111]">Manajemen Quotation B2B</h2>
                <p className="text-xs text-[#666666]">
                  Review permintaan RFQ, sesuaikan harga grosir, lalu kirim penawaran ke portal perusahaan.
                </p>
              </div>
              <div className="space-y-4">
                {quotations.map((q) => {
                  const firstItem = q.items[0];
                  const draft = quoteDrafts[q.id] ?? {
                    price: String(firstItem?.proposedUnitPriceIdr ?? 0),
                    note: q.revisionNote || 'Harga spesial volume korporat termasuk faktur pajak.',
                  };
                  return (
                    <div key={q.id} className="space-y-3 rounded-lg border border-[#E5E5E5] bg-white p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-mono text-sm font-bold text-[#111111]">
                            {q.quoteNumber} — {q.companyName}
                          </p>
                          <p className="text-xs text-[#666666]">
                            {firstItem?.name} × {firstItem?.quantity} unit · PIC: {q.picName}
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#FF6B00]">
                          {QUOTE_STATUS_LABELS[q.status] || q.status}
                        </span>
                      </div>

                      {q.status !== 'Accepted' && (
                        <div className="grid gap-3 border-t border-[#EFEFEF] pt-3 sm:grid-cols-[180px_1fr_auto]">
                          <input
                            type="number"
                            aria-label="Harga penawaran per unit"
                            value={draft.price}
                            onChange={(e) =>
                              setQuoteDrafts({ ...quoteDrafts, [q.id]: { ...draft, price: e.target.value } })
                            }
                            className="h-9 rounded-md border border-[#E5E5E5] px-3 font-mono text-xs tabular-nums"
                          />
                          <input
                            type="text"
                            aria-label="Catatan revisi sales"
                            value={draft.note}
                            onChange={(e) =>
                              setQuoteDrafts({ ...quoteDrafts, [q.id]: { ...draft, note: e.target.value } })
                            }
                            className="h-9 rounded-md border border-[#E5E5E5] px-3 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onSendQuotationOffer(q.id, Number(draft.price) || firstItem.proposedUnitPriceIdr, draft.note)
                            }
                            className="h-9 rounded-md bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#FF6B00]"
                          >
                            Kirim Penawaran
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'pagebuilder' && (
            <PageBuilderPanel
              blocks={pageBlocks}
              onChangeBlocks={onChangePageBlocks}
              onPreviewStorefront={onPreviewStorefront}
            />
          )}

          {tab === 'marketplace' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#111111]">Marketplace Control Center</h2>
                <p className="text-xs text-[#666666]">
                  Sinkronisasi kanal penjualan eksternal melalui arsitektur API resmi (single-store, bukan multi-vendor).
                </p>
              </div>
              <div className="grid gap-5 md:grid-cols-3">
                {marketplaceChannels.map((ch) => (
                  <div key={ch.id} className="flex flex-col rounded-lg border border-[#E5E5E5] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-[#111111]">{ch.name}</h3>
                      <span
                        className={`text-xs font-semibold ${
                          ch.apiStatus === 'Connected' ? 'text-[#16834A]' : 'text-[#D98A00]'
                        }`}
                      >
                        {ch.apiStatus}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#666666]">{ch.storeName}</p>
                    <dl className="mt-4 space-y-1.5 border-y border-[#EFEFEF] py-3 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-[#666666]">SKU Terpetakan</dt>
                        <dd className="font-mono font-semibold tabular-nums">{ch.mappedSkus}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#666666]">SKU Belum Map</dt>
                        <dd className="font-mono font-semibold text-[#D98A00] tabular-nums">
                          {ch.unmappedSkus}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#666666]">Omzet Bulanan</dt>
                        <dd className="font-mono font-semibold tabular-nums">
                          {formatIdr(ch.monthlyRevenueIdr)}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#666666]">Sinkron Terakhir</dt>
                        <dd className="text-[#555555]">{ch.lastSyncAt}</dd>
                      </div>
                    </dl>
                    {ch.syncError && (
                      <p className="mt-3 rounded bg-[#D98A00]/10 p-2 text-[11px] text-[#9A6200]">
                        {ch.syncError}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => onSyncChannel(ch.id)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#111111] py-2 text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      {ch.syncError ? 'Retry Sinkronisasi' : 'Sinkronkan Stok & Harga'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'pos' && (
            <PosTerminalPanel
              products={products}
              shiftCashIdr={posShiftCashIdr}
              onCompletePosSale={onCompletePosSale}
            />
          )}

          {tab === 'ai' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-[#111111]">AI Commerce Console</h2>
                <p className="text-xs text-[#666666]">
                  Generator deskripsi produk dan metadata SEO terhubung ke katalog terverifikasi melalui server.
                </p>
              </div>
              <div className="max-w-3xl space-y-4 rounded-lg border border-[#E5E5E5] bg-white p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ai-copy-product" className="mb-1 block text-xs font-medium text-[#555555]">
                      Pilih Produk
                    </label>
                    <select
                      id="ai-copy-product"
                      value={copyProductId}
                      onChange={(e) => setCopyProductId(e.target.value)}
                      className="h-10 w-full rounded-md border border-[#E5E5E5] bg-white px-3 text-sm"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ai-copy-tone" className="mb-1 block text-xs font-medium text-[#555555]">
                      Gaya Bahasa
                    </label>
                    <input
                      id="ai-copy-tone"
                      type="text"
                      value={copyTone}
                      onChange={(e) => setCopyTone(e.target.value)}
                      className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  disabled={copyLoading}
                  onClick={handleGenerateCopy}
                  className="inline-flex items-center gap-2 rounded-md bg-[#FF6B00] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#E55E00] disabled:bg-[#CCCCCC]"
                >
                  {copyLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Generate Deskripsi &amp; SEO
                </button>

                {copyError && (
                  <p className="rounded-md bg-[#D92D20]/10 px-4 py-3 text-xs text-[#991B1B]">
                    {copyError}
                  </p>
                )}

                {copyResult && (
                  <div className="space-y-3 rounded-md border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-sm">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16834A]">
                      <CheckCircle2 className="h-4 w-4" />
                      Hasil Copy &amp; Metadata SEO
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#666666]">SEO Title</p>
                      <p className="font-semibold text-[#111111]">{copyResult.seoTitle}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#666666]">Ringkasan Singkat</p>
                      <p className="text-[#333333]">{copyResult.shortDescription}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#666666]">Deskripsi Lengkap</p>
                      <p className="whitespace-pre-line text-xs leading-relaxed text-[#444444]">
                        {copyResult.fullDescription}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#666666]">Meta Description</p>
                      <p className="text-xs text-[#555555]">{copyResult.seoDescription}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
