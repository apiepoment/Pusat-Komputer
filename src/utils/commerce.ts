import type {
  CartItem,
  CatalogFilters,
  CategoryId,
  Product,
  ProductVariant,
  ShippingQuote,
} from '../types';
import { SHIPPING_ZONES, VOUCHERS } from '../data/seedData';

export function formatIdr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp${safe.toLocaleString('id-ID')}`;
}

export function getAvailableStock(variant: Pick<ProductVariant, 'physicalStock' | 'reservedStock'>): number {
  return Math.max(0, variant.physicalStock - variant.reservedStock);
}

export function getEffectiveSpecs(product: Product, variant?: ProductVariant): Record<string, string> {
  return {
    ...product.specs,
    ...(variant?.specOverrides ?? {}),
  };
}

export function getDefaultVariant(product: Product): ProductVariant {
  return product.variants[0];
}

export function getLowestPrice(product: Product): number {
  return Math.min(...product.variants.map((v) => v.priceIdr));
}

export function calculateCartSummary(
  cart: CartItem[],
  products: Product[],
  voucherCode?: string
): {
  subtotalIdr: number;
  discountIdr: number;
  totalWeightKg: number;
  itemCount: number;
  voucherError?: string;
  appliedVoucher?: string;
} {
  let subtotalIdr = 0;
  let totalWeightKg = 0;
  let itemCount = 0;

  for (const item of cart) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    const variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
    if (!variant || item.quantity <= 0) continue;
    subtotalIdr += variant.priceIdr * item.quantity;
    totalWeightKg += product.weightKg * item.quantity;
    itemCount += item.quantity;
  }

  let discountIdr = 0;
  let appliedVoucher: string | undefined;
  let voucherError: string | undefined;

  const cleanCode = (voucherCode ?? '').trim().toUpperCase();
  if (cleanCode) {
    const voucher = VOUCHERS[cleanCode];
    if (!voucher) {
      voucherError = 'Kode voucher tidak ditemukan.';
    } else if (subtotalIdr < voucher.minSubtotalIdr) {
      voucherError = `Minimal belanja ${formatIdr(voucher.minSubtotalIdr)} untuk ${cleanCode}.`;
    } else {
      discountIdr = Math.min(subtotalIdr, voucher.discountIdr);
      appliedVoucher = cleanCode;
    }
  }

  return {
    subtotalIdr,
    discountIdr,
    totalWeightKg: Math.max(0.5, Number(totalWeightKg.toFixed(2))),
    itemCount,
    voucherError,
    appliedVoucher,
  };
}

export function calculateShippingQuotes(city: string, weightKg: number): ShippingQuote[] {
  const multiplier = SHIPPING_ZONES[city] ?? 1.6;
  const billedKg = Math.max(1, Math.ceil(weightKg));
  const roundToThousand = (v: number) => Math.ceil(v / 1000) * 1000;

  return [
    {
      id: 'sicepat-reg',
      courier: 'SiCepat',
      service: 'REG',
      eta: multiplier <= 1.2 ? '1–2 hari kerja' : '2–4 hari kerja',
      costIdr: roundToThousand(14000 * billedKg * multiplier),
    },
    {
      id: 'jne-yes',
      courier: 'JNE',
      service: 'YES / Express',
      eta: multiplier <= 1.5 ? 'Besok sampai' : '1–2 hari kerja',
      costIdr: roundToThousand(26000 * billedKg * multiplier),
    },
    {
      id: 'jnt-cargo',
      courier: 'J&T',
      service: 'EZ Standar',
      eta: '2–4 hari kerja',
      costIdr: roundToThousand(12000 * billedKg * multiplier),
    },
    {
      id: 'instant-kurir',
      courier: 'Kurir Instan',
      service: 'Same-Day (Jabodetabek)',
      eta: '3–6 jam',
      costIdr: multiplier === 1 ? 45000 : 120000,
    },
  ];
}

export function filterAndSortProducts(products: Product[], filters: CatalogFilters): Product[] {
  const query = filters.search.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (p.dataStatus === 'Archived') return false;
    if (filters.category !== 'all' && p.category !== filters.category) return false;
    if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false;
    if (filters.families.length > 0 && !filters.families.includes(p.family)) return false;
    if (filters.availability !== 'all' && p.availability !== filters.availability) return false;
    if (getLowestPrice(p) > filters.maxPriceIdr) return false;

    if (query) {
      const haystack = [
        p.name,
        p.brand,
        p.family,
        p.category,
        p.subcategory,
        p.modelCode,
        p.shortSpecs,
        ...Object.values(p.specs),
        ...p.variants.map((v) => v.sku),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    for (const [specKey, allowedValues] of Object.entries(filters.specFilters)) {
      if (allowedValues.length === 0) continue;
      const specVal = p.specs[specKey] ?? '';
      const variantVals = p.variants.map((v) => v.specOverrides?.[specKey] ?? '');
      const candidates = [specVal, ...variantVals].filter(Boolean);
      const matches = allowedValues.some((target) =>
        candidates.some((c) => c.toLowerCase().includes(target.toLowerCase()))
      );
      if (!matches) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => getLowestPrice(a) - getLowestPrice(b));
      break;
    case 'price_desc':
      sorted.sort((a, b) => getLowestPrice(b) - getLowestPrice(a));
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'popular':
    default:
      sorted.sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)) || b.reviewCount - a.reviewCount);
      break;
  }
  return sorted;
}

export function extractSpecOptions(products: Product[], category: CategoryId, specKeys: string[]): Record<string, string[]> {
  const pool = category === 'all' ? products : products.filter((p) => p.category === category);
  const result: Record<string, string[]> = {};

  for (const key of specKeys) {
    const unique = new Set<string>();
    for (const p of pool) {
      if (p.specs[key]) unique.add(p.specs[key]);
      for (const v of p.variants) {
        if (v.specOverrides?.[key]) unique.add(v.specOverrides[key]);
      }
    }
    if (unique.size > 0) {
      result[key] = Array.from(unique).slice(0, 6);
    }
  }
  return result;
}

export function hasSpecDifference(values: string[]): boolean {
  const normalized = values.map((v) => (v || '—').trim().toLowerCase());
  return new Set(normalized).size > 1;
}

export function getLoyaltyTier(points: number): {
  tier: 'Member' | 'Silver' | 'Gold' | 'Platinum';
  nextThreshold: number | null;
  progressPct: number;
} {
  if (points >= 10000) return { tier: 'Platinum', nextThreshold: null, progressPct: 100 };
  if (points >= 5000) return { tier: 'Gold', nextThreshold: 10000, progressPct: Math.min(100, Math.round(((points - 5000) / 5000) * 100)) };
  if (points >= 2000) return { tier: 'Silver', nextThreshold: 5000, progressPct: Math.min(100, Math.round(((points - 2000) / 3000) * 100)) };
  return { tier: 'Member', nextThreshold: 2000, progressPct: Math.min(100, Math.round((points / 2000) * 100)) };
}

export function calculateEarnedPoints(totalIdr: number): number {
  return Math.max(0, Math.floor(totalIdr / 10000));
}

export function buildWhatsAppUrl(message: string): string {
  const phone = '6281234567890';
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function parseCsvProducts(rawCsv: string): Array<{
  name: string;
  family: string;
  category: Exclude<CategoryId, 'all'>;
  sku: string;
  priceIdr: number;
  stock: number;
}> {
  const lines = rawCsv
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const startIdx = lines[0].toLowerCase().includes('sku') || lines[0].toLowerCase().includes('name') ? 1 : 0;
  const rows: Array<{
    name: string;
    family: string;
    category: Exclude<CategoryId, 'all'>;
    sku: string;
    priceIdr: number;
    stock: number;
  }> = [];

  const validCategories: Array<Exclude<CategoryId, 'all'>> = [
    'laptop',
    'desktop',
    'monitor',
    'tablet',
    'components',
    'networking',
    'accessories',
  ];

  for (let i = startIdx; i < lines.length; i += 1) {
    const cols = lines[i].split(',').map((c) => c.trim());
    if (cols.length < 4) continue;
    const rawCat = (cols[2] || 'laptop').toLowerCase() as Exclude<CategoryId, 'all'>;
    rows.push({
      name: cols[0] || 'Produk ASUS Baru',
      family: cols[1] || 'Vivobook',
      category: validCategories.includes(rawCat) ? rawCat : 'laptop',
      sku: cols[3] || `AS-IMP-${i}`,
      priceIdr: Math.max(0, Number(cols[4] || 0)),
      stock: Math.max(0, Number(cols[5] || 0)),
    });
  }
  return rows;
}
