import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSummary,
  calculateEarnedPoints,
  calculateShippingQuotes,
  filterAndSortProducts,
  formatIdr,
  getAvailableStock,
  getLoyaltyTier,
  hasSpecDifference,
  parseCsvProducts,
} from './commerce';
import { SEED_PRODUCTS } from '../data/seedData';

test('formatIdr formats Indonesian Rupiah with thousands separator', () => {
  assert.equal(formatIdr(18499000), 'Rp18.499.000');
  assert.equal(formatIdr(0), 'Rp0');
});

test('getAvailableStock computes physical minus reserved without going negative', () => {
  assert.equal(getAvailableStock({ physicalStock: 10, reservedStock: 3 }), 7);
  assert.equal(getAvailableStock({ physicalStock: 2, reservedStock: 5 }), 0);
});

test('calculateCartSummary computes subtotal, weight, and valid voucher', () => {
  const result = calculateCartSummary(
    [
      { productId: 'zenbook-14-oled-ux3405', variantId: 'ux3405-u5-16', quantity: 2 },
    ],
    SEED_PRODUCTS,
    'HEMAT500'
  );
  assert.equal(result.subtotalIdr, 36998000);
  assert.equal(result.discountIdr, 500000);
  assert.equal(result.itemCount, 2);
  assert.equal(result.appliedVoucher, 'HEMAT500');
  assert.equal(result.totalWeightKg, 2.4);
});

test('calculateCartSummary rejects unknown or unmet voucher threshold', () => {
  const unknown = calculateCartSummary(
    [{ productId: 'asus-u2000-set', variantId: 'u2000-blk', quantity: 1 }],
    SEED_PRODUCTS,
    'TIDAKADA'
  );
  assert.equal(unknown.discountIdr, 0);
  assert.ok(unknown.voucherError);

  const unmet = calculateCartSummary(
    [{ productId: 'asus-u2000-set', variantId: 'u2000-blk', quantity: 1 }],
    SEED_PRODUCTS,
    'HEMAT500'
  );
  assert.equal(unmet.discountIdr, 0);
  assert.ok(unmet.voucherError?.includes('Minimal belanja'));
});

test('calculateShippingQuotes scales cost by city zone and weight', () => {
  const jkt = calculateShippingQuotes('Jakarta Selatan', 1);
  const medan = calculateShippingQuotes('Medan', 3);
  assert.ok(medan[0].costIdr > jkt[0].costIdr);
  assert.equal(jkt.length, 4);
});

test('filterAndSortProducts narrows by category, brand, family, search, and sorts by price', () => {
  const rogLaptops = filterAndSortProducts(SEED_PRODUCTS, {
    category: 'laptop',
    search: '',
    brands: ['ASUS'],
    families: ['ROG'],
    availability: 'all',
    maxPriceIdr: 150000000,
    specFilters: {},
    sortBy: 'price_asc',
  });
  assert.equal(rogLaptops.length, 1);
  assert.equal(rogLaptops[0].id, 'rog-zephyrus-g16');

  const lenovoTablets = filterAndSortProducts(SEED_PRODUCTS, {
    category: 'tablet',
    search: '',
    brands: ['Lenovo'],
    families: [],
    availability: 'all',
    maxPriceIdr: 150000000,
    specFilters: {},
    sortBy: 'price_asc',
  });
  assert.equal(lenovoTablets.length, 7);
  assert.equal(lenovoTablets[0].id, 'lenovo-tab-one-87');

  const lenovoIdeaPad = filterAndSortProducts(SEED_PRODUCTS, {
    category: 'laptop',
    search: '',
    brands: ['Lenovo'],
    families: ['IdeaPad'],
    availability: 'all',
    maxPriceIdr: 150000000,
    specFilters: {},
    sortBy: 'price_asc',
  });
  assert.ok(lenovoIdeaPad.length >= 10);
  assert.ok(lenovoIdeaPad.some((p) => p.id === 'lenovo-ideapad-pro-5i'));

  const sortedLaptops = filterAndSortProducts(SEED_PRODUCTS, {
    category: 'laptop',
    search: '',
    brands: [],
    families: [],
    availability: 'all',
    maxPriceIdr: 150000000,
    specFilters: {},
    sortBy: 'price_asc',
  });
  assert.ok(sortedLaptops.length >= 30);
});

test('hasSpecDifference detects identical vs differing specification rows', () => {
  assert.equal(hasSpecDifference(['16 GB', '16 GB']), false);
  assert.equal(hasSpecDifference(['16 GB', '32 GB']), true);
  assert.equal(hasSpecDifference(['14"', '16"']), true);
});

test('getLoyaltyTier and calculateEarnedPoints compute member progress accurately', () => {
  assert.equal(getLoyaltyTier(500).tier, 'Member');
  assert.equal(getLoyaltyTier(2450).tier, 'Silver');
  assert.equal(getLoyaltyTier(6500).tier, 'Gold');
  assert.equal(getLoyaltyTier(12000).tier, 'Platinum');
  assert.equal(calculateEarnedPoints(18499000), 1849);
});

test('parseCsvProducts parses CSV lines with header row including tablet category', () => {
  const csv = [
    'name,family,category,sku,price,stock',
    'ASUS Zenbook Duo,Zenbook,laptop,AS-UX8406,34999000,5',
    'ROG Harpe Ace,ROG,accessories,AS-MOU-HARPE,1999000,12',
    'Lenovo Idea Tab Mini,Idea Tab,tablet,LN-TAB-MINI,3999000,8',
  ].join('\n');
  const parsed = parseCsvProducts(csv);
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].sku, 'AS-UX8406');
  assert.equal(parsed[1].category, 'accessories');
  assert.equal(parsed[2].category, 'tablet');
  assert.equal(parsed[2].stock, 8);
});
