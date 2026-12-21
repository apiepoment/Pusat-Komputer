/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Bot, Check } from 'lucide-react';
import type {
  AppView,
  B2BQuotation,
  CatalogFilters,
  CategoryId,
  CompanyProfile,
  DataGovernanceStatus,
  OrderRecord,
  OrderStatus,
  PageBuilderBlock,
  PaymentMethodType,
  Product,
  StoreState,
} from './types';
import { IMG_ZENBOOK, INITIAL_STORE_STATE } from './data/seedData';
import {
  calculateCartSummary,
  calculateEarnedPoints,
  getAvailableStock,
  parseCsvProducts,
} from './utils/commerce';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomepageView } from './components/HomepageView';
import { CatalogView } from './components/CatalogView';
import { ProductDetailView } from './components/ProductDetailView';
import { CompareView } from './components/CompareView';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutView } from './components/CheckoutView';
import { AccountView } from './components/AccountView';
import { B2BPortalView } from './components/B2BPortalView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';

const STORAGE_KEY = 'pusat_komputer_state_v2';

function loadInitialState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STORE_STATE;
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    return {
      ...INITIAL_STORE_STATE,
      ...parsed,
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : INITIAL_STORE_STATE.products,
      pageBlocks: Array.isArray(parsed.pageBlocks) && parsed.pageBlocks.length > 0 ? parsed.pageBlocks : INITIAL_STORE_STATE.pageBlocks,
    };
  } catch {
    return INITIAL_STORE_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<StoreState>(loadInitialState);
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [filters, setFilters] = useState<CatalogFilters>({
    category: 'all',
    search: '',
    brands: [],
    families: [],
    availability: 'all',
    maxPriceIdr: 150000000,
    specFilters: {},
    sortBy: 'popular',
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const compareParam = params.get('compare');
    if (compareParam) {
      const ids = compareParam
        .split(',')
        .map((id) => id.trim())
        .filter((id) => state.products.some((p) => p.id === id))
        .slice(0, 4);
      if (ids.length > 0) {
        setState((prev) => ({ ...prev, compareIds: ids }));
        setActiveView('compare');
      }
    }
    // Run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const navigateTo = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (category: CategoryId, family?: string) => {
    setFilters({
      category,
      search: '',
      brands: [],
      families: family ? [family] : [],
      availability: 'all',
      maxPriceIdr: 150000000,
      specFilters: {},
      sortBy: 'popular',
    });
    navigateTo('catalog');
  };

  const handleQuickSearch = (query: string) => {
    setFilters({
      category: 'all',
      search: query,
      brands: [],
      families: [],
      availability: 'all',
      maxPriceIdr: 150000000,
      specFilters: {},
      sortBy: 'popular',
    });
    navigateTo('catalog');
  };

  const handleViewDetail = (productId: string) => {
    setSelectedProductId(productId);
    navigateTo('product');
  };

  const handleAddToCart = (productId: string, variantId: string, quantity = 1) => {
    const product = state.products.find((p) => p.id === productId);
    const variant = product?.variants.find((v) => v.id === variantId);
    if (!product || !variant) return;
    const maxAvail = getAvailableStock(variant);
    if (maxAvail <= 0) {
      showToast('Maaf, stok varian ini sedang kosong.');
      return;
    }

    setState((prev) => {
      const idx = prev.cart.findIndex((i) => i.productId === productId && i.variantId === variantId);
      const nextCart = [...prev.cart];
      if (idx >= 0) {
        nextCart[idx] = {
          ...nextCart[idx],
          quantity: Math.min(maxAvail, nextCart[idx].quantity + quantity),
        };
      } else {
        nextCart.push({ productId, variantId, quantity: Math.min(maxAvail, quantity) });
      }
      return { ...prev, cart: nextCart };
    });
    showToast(`${product.name} ditambahkan ke keranjang.`);
  };

  const handleBuyNow = (productId: string, variantId: string, quantity: number) => {
    handleAddToCart(productId, variantId, quantity);
    navigateTo('checkout');
  };

  const handleUpdateCartQty = (productId: string, variantId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((item) => {
          if (item.productId !== productId || item.variantId !== variantId) return item;
          const product = prev.products.find((p) => p.id === productId);
          const variant = product?.variants.find((v) => v.id === variantId);
          const maxAvail = variant ? getAvailableStock(variant) : 1;
          const nextQty = Math.min(maxAvail, item.quantity + delta);
          return { ...item, quantity: nextQty };
        })
        .filter((i) => i.quantity > 0),
    }));
  };

  const handleRemoveCartItem = (productId: string, variantId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((i) => !(i.productId === productId && i.variantId === variantId)),
    }));
  };

  const handleToggleCompare = (productId: string) => {
    const product = state.products.find((p) => p.id === productId);
    if (!product) return;
    setState((prev) => {
      if (prev.compareIds.includes(productId)) {
        return { ...prev, compareIds: prev.compareIds.filter((id) => id !== productId) };
      }
      if (prev.compareIds.length >= 4) {
        showToast('Maksimal 4 produk dalam satu sesi perbandingan.');
        return prev;
      }
      showToast(`${product.name} masuk daftar perbandingan.`);
      return { ...prev, compareIds: [...prev.compareIds, productId] };
    });
  };

  const handleToggleWishlist = (productId: string) => {
    setState((prev) => {
      const exists = prev.wishlist.includes(productId);
      const next = exists
        ? prev.wishlist.filter((id) => id !== productId)
        : [...prev.wishlist, productId];
      showToast(exists ? 'Dihapus dari wishlist.' : 'Disimpan ke wishlist.');
      return { ...prev, wishlist: next };
    });
  };

  const handlePlaceOrder = (orderData: {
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
  }): OrderRecord => {
    const summary = calculateCartSummary(state.cart, state.products, orderData.voucherCode);
    const totalIdr = Math.max(0, summary.subtotalIdr - summary.discountIdr) + orderData.shippingCostIdr;
    const isManual = orderData.paymentMethod === 'manual_transfer';
    const orderNum = `PK-2026-${1044 + state.orders.length}`;
    const nowLabel = '20 Des 2026 · Baru saja';

    const orderItems = state.cart
      .map((item) => {
        const p = state.products.find((prod) => prod.id === item.productId);
        const v = p?.variants.find((vr) => vr.id === item.variantId) ?? p?.variants[0];
        if (!p || !v) return null;
        return {
          productId: p.id,
          variantId: v.id,
          name: p.name,
          sku: v.sku,
          variantLabel: v.label,
          unitPriceIdr: v.priceIdr,
          quantity: item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      channel: 'Web Storefront',
      createdAt: nowLabel,
      ...orderData,
      paymentStatus: isManual ? 'Pending Verification' : 'Unpaid',
      orderStatus: isManual ? 'Menunggu Verifikasi Admin' : 'Menunggu Pembayaran',
      discountIdr: summary.discountIdr,
      subtotalIdr: summary.subtotalIdr,
      totalIdr,
      items: orderItems,
      timeline: [
        { label: 'Pesanan Dibuat', timestamp: nowLabel, done: true },
        {
          label: isManual ? 'Bukti Transfer Diunggah' : 'Menunggu Pembayaran Gateway',
          timestamp: nowLabel,
          done: isManual,
        },
        {
          label: isManual ? 'Verifikasi Admin' : 'Pemrosesan Gudang',
          timestamp: 'Menunggu',
          done: false,
        },
      ],
    };

    const earnedPoints = calculateEarnedPoints(totalIdr);

    setState((prev) => {
      const nextProducts = prev.products.map((p) => {
        const orderedForProd = orderItems.filter((oi) => oi.productId === p.id);
        if (orderedForProd.length === 0) return p;
        return {
          ...p,
          variants: p.variants.map((v) => {
            const match = orderedForProd.find((oi) => oi.variantId === v.id);
            if (!match) return v;
            return { ...v, reservedStock: v.reservedStock + match.quantity };
          }),
        };
      });

      const nextMovements = [
        ...orderItems.map((oi) => ({
          id: `mv-${Date.now()}-${oi.sku}`,
          timestamp: nowLabel,
          sku: oi.sku,
          productName: oi.name,
          channel: 'Web Storefront',
          delta: -oi.quantity,
          reason: `Reservasi pesanan #${orderNum}`,
        })),
        ...prev.stockMovements,
      ];

      return {
        ...prev,
        products: nextProducts,
        cart: [],
        orders: [newOrder, ...prev.orders],
        stockMovements: nextMovements,
        loyaltyPoints: prev.loyaltyPoints + earnedPoints,
        loyaltyHistory: [
          {
            id: `ly-${Date.now()}`,
            date: '20 Des 2026',
            description: `Poin pesanan #${orderNum}`,
            points: earnedPoints,
          },
          ...prev.loyaltyHistory,
        ],
      };
    });

    return newOrder;
  };

  const handleRedeemPoints = (pointsToSpend: number, label: string) => {
    setState((prev) => ({
      ...prev,
      loyaltyPoints: Math.max(0, prev.loyaltyPoints - pointsToSpend),
      loyaltyHistory: [
        {
          id: `ly-${Date.now()}`,
          date: '20 Des 2026',
          description: `Penukaran ${label}`,
          points: -pointsToSpend,
        },
        ...prev.loyaltyHistory,
      ],
    }));
  };

  const handleUpdateCompany = (companyProfile: CompanyProfile) => {
    setState((prev) => ({ ...prev, companyProfile }));
  };

  const handleSubmitQuotation = (
    payload: Omit<B2BQuotation, 'id' | 'quoteNumber' | 'status' | 'createdAt' | 'validUntil'>
  ) => {
    const newQuote: B2BQuotation = {
      ...payload,
      id: `qt-${Date.now()}`,
      quoteNumber: `QT-2026-00${85 + state.quotations.length}`,
      status: 'Submitted',
      createdAt: '2026-12-20',
      validUntil: '2027-01-05',
    };
    setState((prev) => ({ ...prev, quotations: [newQuote, ...prev.quotations] }));
    showToast(`Quotation ${newQuote.quoteNumber} terkirim.`);
  };

  const handleApproveQuotation = (quoteId: string) => {
    const poNumber = `PO-2026-${400 + state.quotations.length}`;
    setState((prev) => ({
      ...prev,
      quotations: prev.quotations.map((q) =>
        q.id === quoteId ? { ...q, status: 'Accepted', poNumber } : q
      ),
    }));
    showToast(`Quotation disetujui dan dikonversi ke ${poNumber}.`);
  };

  // Admin Handlers
  const handleUpdateProductStatus = (productId: string, dataStatus: DataGovernanceStatus) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, dataStatus } : p)),
    }));
    showToast(`Status katalog diperbarui menjadi ${dataStatus}.`);
  };

  const handleUpdateProductPrice = (productId: string, variantId: string, priceIdr: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              variants: p.variants.map((v) =>
                v.id === variantId ? { ...v, priceIdr } : v
              ),
            }
          : p
      ),
    }));
    showToast('Harga jual produk diperbarui.');
  };

  const handleAdjustStock = (productId: string, variantId: string, delta: number, reason: string) => {
    const prod = state.products.find((p) => p.id === productId);
    const vr = prod?.variants.find((v) => v.id === variantId);
    if (!prod || !vr) return;
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              variants: p.variants.map((v) =>
                v.id === variantId
                  ? { ...v, physicalStock: Math.max(v.reservedStock, v.physicalStock + delta) }
                  : v
              ),
            }
          : p
      ),
      stockMovements: [
        {
          id: `mv-${Date.now()}`,
          timestamp: '20 Des 2026 · Baru saja',
          sku: vr.sku,
          productName: prod.name,
          channel: 'Admin Gudang',
          delta,
          reason,
        },
        ...prev.stockMovements,
      ],
    }));
  };

  const handleImportProducts = (rows: ReturnType<typeof parseCsvProducts>) => {
    const newProducts: Product[] = rows.map((row, idx) => ({
      id: `imp-${Date.now()}-${idx}`,
      slug: row.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      brand: 'ASUS',
      family: row.family,
      category: row.category,
      subcategory: 'Hasil Import CSV',
      name: row.name,
      modelCode: row.sku,
      shortSpecs: 'Data hasil import CSV — menunggu verifikasi spesifikasi lengkap',
      description: 'Draft produk hasil import CSV massal. Lengkapi detail teknis sebelum dipublikasikan.',
      image: IMG_ZENBOOK,
      gallery: [IMG_ZENBOOK],
      weightKg: 1.5,
      rating: 0,
      reviewCount: 0,
      availability: 'Ready Stock',
      dataStatus: 'Needs Verification',
      sourceDoc: 'CSV Bulk Import',
      sourcePage: `Baris ${idx + 1}`,
      variants: [
        {
          id: `imp-v-${Date.now()}-${idx}`,
          label: 'Konfigurasi Standar',
          sku: row.sku,
          priceIdr: row.priceIdr,
          b2bUnitPriceIdr: Math.round(row.priceIdr * 0.92),
          physicalStock: row.stock,
          reservedStock: 0,
        },
      ],
      specs: { SKU: row.sku, Seri: row.family },
      reviews: [],
      faqs: [],
      updatedAt: '2026-12-20',
    }));

    setState((prev) => ({ ...prev, products: [...newProducts, ...prev.products] }));
  };

  const handleUpdateOrderStatus = (orderId: string, orderStatus: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              orderStatus,
              timeline: [
                ...o.timeline,
                { label: `Status: ${orderStatus}`, timestamp: '20 Des 2026 · Admin', done: true },
              ],
            }
          : o
      ),
    }));
  };

  const handleVerifyManualPayment = (orderId: string, approved: boolean) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentStatus: approved ? 'Verified' : 'Rejected',
              orderStatus: approved ? 'Diproses' : 'Dibatalkan',
              timeline: [
                ...o.timeline,
                {
                  label: approved ? 'Transfer Diverifikasi Admin' : 'Transfer Ditolak Admin',
                  timestamp: '20 Des 2026 · Baru saja',
                  done: approved,
                },
              ],
            }
          : o
      ),
    }));
    showToast(approved ? 'Pembayaran transfer manual disetujui.' : 'Pembayaran transfer ditolak.');
  };

  const handleSendQuotationOffer = (quoteId: string, unitPriceIdr: number, note: string) => {
    setState((prev) => ({
      ...prev,
      quotations: prev.quotations.map((q) =>
        q.id === quoteId
          ? {
              ...q,
              status: 'Sent',
              revisionNote: note,
              items: q.items.map((item) => ({ ...item, proposedUnitPriceIdr: unitPriceIdr })),
            }
          : q
      ),
    }));
    showToast('Penawaran quotation dikirim ke portal perusahaan.');
  };

  const handleChangePageBlocks = (pageBlocks: PageBuilderBlock[]) => {
    setState((prev) => ({ ...prev, pageBlocks }));
  };

  const handleSyncChannel = (channelId: string) => {
    setState((prev) => ({
      ...prev,
      marketplaceChannels: prev.marketplaceChannels.map((ch) =>
        ch.id === channelId
          ? {
              ...ch,
              apiStatus: 'Connected',
              syncError: undefined,
              unmappedSkus: 0,
              lastSyncAt: '2026-12-20 22:05',
            }
          : ch
      ),
    }));
    showToast('Sinkronisasi stok & harga marketplace selesai.');
  };

  const handleCompletePosSale = (params: {
    items: Array<{ productId: string; variantId: string; quantity: number }>;
    paymentMethod: 'cash' | 'qris' | 'transfer';
    customerName: string;
  }): OrderRecord => {
    const orderNum = `POS-2026-${200 + state.orders.length}`;
    const orderItems = params.items
      .map((item) => {
        const p = state.products.find((prod) => prod.id === item.productId);
        const v = p?.variants.find((vr) => vr.id === item.variantId);
        if (!p || !v) return null;
        return {
          productId: p.id,
          variantId: v.id,
          name: p.name,
          sku: v.sku,
          variantLabel: v.label,
          unitPriceIdr: v.priceIdr,
          quantity: item.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const totalIdr = orderItems.reduce((acc, i) => acc + i.unitPriceIdr * i.quantity, 0);
    const posOrder: OrderRecord = {
      id: `pos-${Date.now()}`,
      orderNumber: orderNum,
      channel: 'POS Toko',
      createdAt: '20 Des 2026 · Kasir',
      customerName: params.customerName,
      customerEmail: '-',
      customerPhone: '-',
      address: 'Transaksi Langsung di Toko',
      city: 'Jakarta Selatan',
      postalCode: '-',
      courier: 'Ambil di Toko',
      shippingCostIdr: 0,
      paymentMethod: params.paymentMethod === 'transfer' ? 'manual_transfer' : 'qris',
      paymentStatus: 'Verified',
      orderStatus: 'Selesai',
      discountIdr: 0,
      subtotalIdr: totalIdr,
      totalIdr,
      items: orderItems,
      timeline: [{ label: 'Transaksi POS Lunas', timestamp: '20 Des 2026 · Kasir', done: true }],
    };

    setState((prev) => ({
      ...prev,
      orders: [posOrder, ...prev.orders],
      posShiftCashIdr:
        params.paymentMethod === 'cash' ? prev.posShiftCashIdr + totalIdr : prev.posShiftCashIdr,
      products: prev.products.map((p) => {
        const sold = orderItems.filter((oi) => oi.productId === p.id);
        if (sold.length === 0) return p;
        return {
          ...p,
          variants: p.variants.map((v) => {
            const match = sold.find((oi) => oi.variantId === v.id);
            if (!match) return v;
            return { ...v, physicalStock: Math.max(0, v.physicalStock - match.quantity) };
          }),
        };
      }),
      stockMovements: [
        ...orderItems.map((oi) => ({
          id: `mv-pos-${Date.now()}-${oi.sku}`,
          timestamp: '20 Des 2026 · Kasir',
          sku: oi.sku,
          productName: oi.name,
          channel: 'POS Toko',
          delta: -oi.quantity,
          reason: `Penjualan kasir #${orderNum}`,
        })),
        ...prev.stockMovements,
      ],
    }));

    return posOrder;
  };

  const cartSummary = calculateCartSummary(state.cart, state.products);
  const selectedProduct =
    state.products.find((p) => p.id === selectedProductId) ?? state.products[0];
  const relatedProducts = state.products.filter(
    (p) => p.id !== selectedProduct?.id && (p.category === selectedProduct?.category || p.family === selectedProduct?.family)
  );

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111111]">
      <Header
        activeView={activeView}
        cartCount={cartSummary.itemCount}
        onNavigate={navigateTo}
        onSelectCategory={handleSelectCategory}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomepageView
            blocks={state.pageBlocks}
            products={state.products}
            compareIds={state.compareIds}
            wishlist={state.wishlist}
            onQuickSearch={handleQuickSearch}
            onSelectCategory={handleSelectCategory}
            onViewDetail={handleViewDetail}
            onAddToCart={handleAddToCart}
            onToggleCompare={handleToggleCompare}
            onToggleWishlist={handleToggleWishlist}
            onNavigate={navigateTo}
          />
        )}

        {activeView === 'catalog' && (
          <CatalogView
            products={state.products}
            filters={filters}
            compareIds={state.compareIds}
            wishlist={state.wishlist}
            onChangeFilters={setFilters}
            onViewDetail={handleViewDetail}
            onAddToCart={handleAddToCart}
            onToggleCompare={handleToggleCompare}
            onToggleWishlist={handleToggleWishlist}
            onOpenCompare={() => navigateTo('compare')}
          />
        )}

        {activeView === 'product' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            relatedProducts={relatedProducts}
            isCompared={state.compareIds.includes(selectedProduct.id)}
            isWishlisted={state.wishlist.includes(selectedProduct.id)}
            onBack={() => navigateTo('catalog')}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onToggleCompare={handleToggleCompare}
            onToggleWishlist={handleToggleWishlist}
            onViewDetail={handleViewDetail}
          />
        )}

        {activeView === 'compare' && (
          <CompareView
            products={state.products}
            compareIds={state.compareIds}
            onToggleCompare={handleToggleCompare}
            onAddToCart={handleAddToCart}
            onViewDetail={handleViewDetail}
            onBrowseCatalog={() => navigateTo('catalog')}
          />
        )}

        {activeView === 'checkout' && (
          <CheckoutView
            cart={state.cart}
            products={state.products}
            savedAddress={state.savedAddresses.find((a) => a.isDefault)}
            onPlaceOrder={handlePlaceOrder}
            onGoToOrders={() => navigateTo('account')}
            onBrowseCatalog={() => navigateTo('catalog')}
          />
        )}

        {activeView === 'account' && (
          <AccountView
            orders={state.orders}
            wishlist={state.wishlist}
            products={state.products}
            loyaltyPoints={state.loyaltyPoints}
            loyaltyHistory={state.loyaltyHistory}
            savedAddresses={state.savedAddresses}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onViewDetail={handleViewDetail}
            onRedeemPoints={handleRedeemPoints}
          />
        )}

        {activeView === 'b2b' && (
          <B2BPortalView
            products={state.products}
            companyProfile={state.companyProfile}
            quotations={state.quotations}
            onUpdateCompany={handleUpdateCompany}
            onSubmitQuotation={handleSubmitQuotation}
            onApproveQuotation={handleApproveQuotation}
          />
        )}

        {activeView === 'admin' && (
          <AdminDashboardView
            products={state.products}
            orders={state.orders}
            quotations={state.quotations}
            pageBlocks={state.pageBlocks}
            marketplaceChannels={state.marketplaceChannels}
            stockMovements={state.stockMovements}
            posShiftCashIdr={state.posShiftCashIdr}
            onUpdateProductStatus={handleUpdateProductStatus}
            onUpdateProductPrice={handleUpdateProductPrice}
            onAdjustStock={handleAdjustStock}
            onImportProducts={handleImportProducts}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onVerifyManualPayment={handleVerifyManualPayment}
            onSendQuotationOffer={handleSendQuotationOffer}
            onChangePageBlocks={handleChangePageBlocks}
            onPreviewStorefront={() => navigateTo('home')}
            onSyncChannel={handleSyncChannel}
            onCompletePosSale={handleCompletePosSale}
          />
        )}
      </main>

      {activeView !== 'admin' && (
        <Footer onNavigate={navigateTo} onSelectCategory={handleSelectCategory} />
      )}

      <CartDrawer
        open={cartOpen}
        cart={state.cart}
        products={state.products}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => navigateTo('checkout')}
        onBrowseCatalog={() => navigateTo('catalog')}
      />

      <AiAssistantDrawer
        open={aiOpen}
        products={state.products}
        onClose={() => setAiOpen(false)}
        onViewDetail={handleViewDetail}
      />

      {/* Non-intrusive AI Assistant floating button */}
      {activeView !== 'product' && activeView !== 'admin' && (
        <button
          type="button"
          onClick={() => setAiOpen(true)}
          aria-label="Buka Asisten Belanja AI"
          className="fixed bottom-5 right-5 z-30 inline-flex h-11 items-center gap-2 rounded-md bg-[#111111] px-4 text-xs font-semibold text-white shadow-lg transition-colors hover:bg-[#FF6B00]"
        >
          <Bot className="h-4 w-4" />
          <span>Asisten AI</span>
        </button>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-md bg-[#111111] px-4 py-2.5 text-xs font-medium text-white shadow-xl"
        >
          <Check className="h-4 w-4 text-[#FF6B00]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
