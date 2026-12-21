import { useState } from 'react';
import { Building2, CheckCircle2, FileText, MessageCircle } from 'lucide-react';
import type { B2BQuotation, CompanyProfile, Product } from '../types';
import { buildWhatsAppUrl, formatIdr, getDefaultVariant } from '../utils/commerce';

interface B2BPortalViewProps {
  products: Product[];
  companyProfile: CompanyProfile;
  quotations: B2BQuotation[];
  onUpdateCompany: (profile: CompanyProfile) => void;
  onSubmitQuotation: (quote: Omit<B2BQuotation, 'id' | 'quoteNumber' | 'status' | 'createdAt' | 'validUntil'>) => void;
  onApproveQuotation: (quoteId: string) => void;
}

export function B2BPortalView({
  products,
  companyProfile,
  quotations,
  onUpdateCompany,
  onSubmitQuotation,
  onApproveQuotation,
}: B2BPortalViewProps) {
  const [tab, setTab] = useState<'catalog' | 'rfq' | 'quotations' | 'profile'>('rfq');
  const [selectedProductId, setSelectedProductId] = useState(
    products.find((p) => p.family === 'ExpertBook')?.id || products[0]?.id || ''
  );
  const [quantity, setQuantity] = useState(5);
  const [targetBudget, setTargetBudget] = useState('');
  const [deliveryCity, setDeliveryCity] = useState(companyProfile.city || 'Jakarta Selatan');
  const [notes, setNotes] = useState('');
  const [rfqMessage, setRfqMessage] = useState('');
  const [profileForm, setProfileForm] = useState(companyProfile);
  const [profileSaved, setProfileSaved] = useState(false);

  const selectedProduct = products.find((p) => p.id === selectedProductId) ?? products[0];
  const selectedVariant = getDefaultVariant(selectedProduct);

  const handleSubmitRfq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || quantity < 1) return;

    onSubmitQuotation({
      companyName: companyProfile.companyName,
      picName: companyProfile.picName,
      picEmail: companyProfile.email,
      picPhone: companyProfile.phone,
      deliveryCity,
      targetBudgetIdr: targetBudget ? Number(targetBudget) : undefined,
      notes: notes.trim() || 'Mohon penawaran resmi B2B dan ketersediaan pengiriman.',
      items: [
        {
          productId: selectedProduct.id,
          variantId: selectedVariant.id,
          name: selectedProduct.name,
          sku: selectedVariant.sku,
          quantity,
          retailUnitPriceIdr: selectedVariant.priceIdr,
          proposedUnitPriceIdr: selectedVariant.b2bUnitPriceIdr,
        },
      ],
    });
    setRfqMessage(`Permintaan quotation untuk ${quantity} unit ${selectedProduct.name} berhasil dikirim.`);
    setNotes('');
    setTargetBudget('');
    setTab('quotations');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCompany(profileForm);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  return (
    <div className="bg-white">
      {/* Hero Banner */}
      <section className="bg-[#111111] text-white">
        <div className="mx-auto max-w-[1280px] px-4 py-12 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium text-[#FF6B00]">Portal Pengadaan Korporat B2B</p>
              <h1 className="headline-balance text-3xl font-bold leading-tight sm:text-4xl">
                Pengadaan teknologi terstruktur untuk perusahaan Anda.
              </h1>
              <p className="text-sm leading-relaxed text-white/75 sm:text-base">
                Akses harga grosir khusus akun terverifikasi, ajukan Request for Quotation (RFQ),
                kelola negosiasi, dan konversi penawaran langsung menjadi Purchase Order (PO).
              </p>
            </div>
            <a
              href={buildWhatsAppUrl('Halo Tim Sales B2B Pusat Komputer, saya ingin berkonsultasi pengadaan perangkat kantor.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-md bg-white px-5 text-sm font-semibold text-[#111111] hover:bg-[#F5F5F5] lg:self-auto"
            >
              <MessageCircle className="h-4 w-4 text-[#16834A]" />
              Hubungi Sales B2B
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 py-8 lg:px-8 lg:py-10">
        {/* Tabs */}
        <div className="mb-8 flex gap-2 overflow-x-auto border-b border-[#E5E5E5] pb-4">
          {[
            { id: 'rfq', label: 'Ajukan Quotation (RFQ)' },
            { id: 'quotations', label: `Daftar Quotation (${quotations.length})` },
            { id: 'catalog', label: 'Katalog Grosir B2B' },
            { id: 'profile', label: 'Profil Perusahaan' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#F5F5F5] text-[#444444] hover:text-[#111111]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {rfqMessage && (
          <div className="mb-6 flex items-center gap-2 rounded-md border border-[#16834A]/30 bg-[#16834A]/10 px-4 py-3 text-xs font-medium text-[#16834A]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{rfqMessage}</span>
          </div>
        )}

        {tab === 'rfq' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form onSubmit={handleSubmitRfq} className="space-y-5 rounded-lg border border-[#E5E5E5] p-6 lg:col-span-8">
              <h2 className="text-lg font-semibold text-[#111111]">Formulir Permintaan Penawaran</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="rfq-product" className="mb-1.5 block text-xs font-medium text-[#444444]">
                    Pilih Perangkat
                  </label>
                  <select
                    id="rfq-product"
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="h-10 w-full rounded-md border border-[#E5E5E5] bg-white px-3 text-sm"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {p.family} ({formatIdr(p.variants[0].b2bUnitPriceIdr)}/unit B2B)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="rfq-qty" className="mb-1.5 block text-xs font-medium text-[#444444]">
                    Jumlah Unit
                  </label>
                  <input
                    id="rfq-qty"
                    type="number"
                    min={1}
                    max={500}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                    className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="rfq-city" className="mb-1.5 block text-xs font-medium text-[#444444]">
                    Kota Pengiriman
                  </label>
                  <input
                    id="rfq-city"
                    type="text"
                    required
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="rfq-budget" className="mb-1.5 block text-xs font-medium text-[#444444]">
                    Target Anggaran Total (Opsional, IDR)
                  </label>
                  <input
                    id="rfq-budget"
                    type="number"
                    value={targetBudget}
                    onChange={(e) => setTargetBudget(e.target.value)}
                    placeholder="Contoh: 120000000"
                    className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="rfq-notes" className="mb-1.5 block text-xs font-medium text-[#444444]">
                    Catatan Pengadaan / Kebutuhan Khusus
                  </label>
                  <textarea
                    id="rfq-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Membutuhkan faktur pajak, garansi on-site, dan pengiriman bertahap."
                    className="w-full rounded-md border border-[#E5E5E5] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="rounded-md bg-[#FF6B00] px-6 py-3 text-sm font-semibold text-white hover:bg-[#E55E00]"
              >
                Kirim Permintaan Quotation
              </button>
            </form>

            <aside className="space-y-4 lg:col-span-4">
              <div className="rounded-lg bg-[#F5F5F5] p-6">
                <p className="text-xs font-medium text-[#666666]">Estimasi Harga Akun B2B</p>
                <p className="mt-1 text-sm font-semibold text-[#111111]">{selectedProduct.name}</p>
                <p className="font-mono text-xs text-[#666666]">SKU: {selectedVariant.sku}</p>
                <div className="mt-4 space-y-2 border-t border-[#E5E5E5] pt-4 text-sm">
                  <div className="flex justify-between text-[#666666]">
                    <span>Harga Retail</span>
                    <span className="line-through tabular-nums">
                      {formatIdr(selectedVariant.priceIdr)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#111111]">
                    <span>Estimasi Grosir</span>
                    <span className="font-bold tabular-nums">
                      {formatIdr(selectedVariant.b2bUnitPriceIdr)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E5E5E5] pt-2 text-base font-bold text-[#111111]">
                    <span>Subtotal ({quantity} unit)</span>
                    <span className="tabular-nums">
                      {formatIdr(selectedVariant.b2bUnitPriceIdr * quantity)}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-[11px] text-[#666666]">
                  Harga akhir ditentukan pada dokumen quotation resmi oleh tim sales setelah review.
                </p>
              </div>
              <div className="rounded-lg border border-[#E5E5E5] p-5 text-xs text-[#555555]">
                <div className="flex items-center gap-2 font-semibold text-[#111111]">
                  <Building2 className="h-4 w-4" />
                  <span>{companyProfile.companyName}</span>
                </div>
                <p className="mt-1">PIC: {companyProfile.picName}</p>
                <p>Termin: {companyProfile.creditTerms}</p>
              </div>
            </aside>
          </div>
        )}

        {tab === 'quotations' && (
          <div className="space-y-4">
            {quotations.map((q) => {
              const total = q.items.reduce((acc, i) => acc + i.proposedUnitPriceIdr * i.quantity, 0);
              return (
                <article key={q.id} className="rounded-lg border border-[#E5E5E5] bg-white p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFEFEF] pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-[#111111]" />
                        <span className="font-mono text-base font-bold text-[#111111]">
                          {q.quoteNumber}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#666666]">
                        {q.companyName} · PIC: {q.picName} · Berlaku s/d {q.validUntil}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#FF6B00]">{q.status}</p>
                      {q.poNumber && (
                        <p className="font-mono text-xs text-[#16834A]">PO: {q.poNumber}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#EFEFEF] text-[#666666]">
                          <th className="py-2 font-medium">Produk</th>
                          <th className="py-2 font-medium">Qty</th>
                          <th className="py-2 font-medium">Harga Retail</th>
                          <th className="py-2 font-medium">Harga Penawaran</th>
                          <th className="py-2 text-right font-medium">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F5F5F5]">
                        {q.items.map((item) => (
                          <tr key={item.sku}>
                            <td className="py-2.5 font-medium text-[#111111]">
                              {item.name}
                              <div className="font-mono text-[11px] text-[#777777]">{item.sku}</div>
                            </td>
                            <td className="py-2.5 tabular-nums">{item.quantity}</td>
                            <td className="py-2.5 text-[#777777] line-through tabular-nums">
                              {formatIdr(item.retailUnitPriceIdr)}
                            </td>
                            <td className="py-2.5 font-semibold text-[#111111] tabular-nums">
                              {formatIdr(item.proposedUnitPriceIdr)}
                            </td>
                            <td className="py-2.5 text-right font-bold text-[#111111] tabular-nums">
                              {formatIdr(item.proposedUnitPriceIdr * item.quantity)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {q.revisionNote && (
                    <p className="mt-3 rounded-md bg-[#F5F5F5] px-3 py-2 text-xs text-[#444444]">
                      Catatan Sales: {q.revisionNote}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFEFEF] pt-4">
                    <p className="text-sm font-bold text-[#111111] tabular-nums">
                      Total Penawaran: {formatIdr(total)}
                    </p>
                    {q.status === 'Sent' && (
                      <button
                        type="button"
                        onClick={() => onApproveQuotation(q.id)}
                        className="rounded-md bg-[#16834A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#136c3d]"
                      >
                        Setujui &amp; Buat Purchase Order (PO)
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {tab === 'catalog' && (
          <div className="overflow-x-auto rounded-lg border border-[#E5E5E5]">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] text-xs font-semibold text-[#666666]">
                  <th className="px-4 py-3">Perangkat</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Harga Retail</th>
                  <th className="px-4 py-3">Harga B2B (≥5 unit)</th>
                  <th className="px-4 py-3">Stok</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFEF]">
                {products.map((p) => {
                  const v = getDefaultVariant(p);
                  return (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-medium text-[#111111]">
                        {p.name}
                        <div className="text-xs font-normal text-[#666666]">{p.family}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#555555]">{v.sku}</td>
                      <td className="px-4 py-3 text-xs text-[#777777] line-through tabular-nums">
                        {formatIdr(v.priceIdr)}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#111111] tabular-nums">
                        {formatIdr(v.b2bUnitPriceIdr)}
                      </td>
                      <td className="px-4 py-3 text-xs tabular-nums">
                        {v.physicalStock - v.reservedStock}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProductId(p.id);
                            setQuantity(5);
                            setTab('rfq');
                          }}
                          className="rounded-md border border-[#111111] px-3 py-1.5 text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white"
                        >
                          Minta Quote
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="max-w-2xl space-y-4 rounded-lg border border-[#E5E5E5] p-6">
            <h2 className="text-lg font-semibold text-[#111111]">Profil Akun Perusahaan</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#555555]">Nama Perusahaan</label>
                <input
                  type="text"
                  value={profileForm.companyName}
                  onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })}
                  className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#555555]">Industri</label>
                <input
                  type="text"
                  value={profileForm.industry}
                  onChange={(e) => setProfileForm({ ...profileForm, industry: e.target.value })}
                  className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#555555]">NPWP</label>
                <input
                  type="text"
                  value={profileForm.npwp}
                  onChange={(e) => setProfileForm({ ...profileForm, npwp: e.target.value })}
                  className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#555555]">Nama PIC</label>
                <input
                  type="text"
                  value={profileForm.picName}
                  onChange={(e) => setProfileForm({ ...profileForm, picName: e.target.value })}
                  className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#555555]">Telepon / WA</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="h-10 w-full rounded-md border border-[#E5E5E5] px-3 text-sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-4 pt-2">
              <button
                type="submit"
                className="rounded-md bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#FF6B00]"
              >
                Simpan Profil
              </button>
              {profileSaved && (
                <span className="text-xs font-medium text-[#16834A]">Profil perusahaan tersimpan.</span>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
