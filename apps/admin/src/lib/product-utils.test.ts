import { describe, expect, it } from 'vitest';
import { createMoney } from '@tezgah/contracts';
import {
  ProductFormValuesSchema,
  computeProductPriceRange,
  generateVariantCombinations,
  majorToMinorUnits,
  minorToMajorUnits,
  slugifyProductTitle,
  toUpsertProductBody,
} from './product-utils';

describe('Product Form Schema, Money Conversion & Variant Combination Generator', () => {
  it('transliterates Turkish and German characters into valid URL slugs', () => {
    expect(slugifyProductTitle('Cunda Soğuk Sıkım Zeytinyağı (Özel Seri)!')).toBe(
      'cunda-soguk-sikim-zeytinyagi-ozel-seri',
    );
    expect(slugifyProductTitle('Spreewald Käse & Öl Straße')).toBe('spreewald-kaese-ol-strasse');
  });

  it('converts major units to integer minor units (kuruş/cents) without IEEE-754 float drift', () => {
    expect(majorToMinorUnits(19.99)).toBe(1999);
    expect(majorToMinorUnits(680)).toBe(68000);
    expect(majorToMinorUnits(149.95)).toBe(14995);
    expect(minorToMajorUnits(14995)).toBe(149.95);
  });

  it('computes product price range using @tezgah/contracts Money helpers', () => {
    const range = computeProductPriceRange(
      [{ price: createMoney(68000, 'TRY') }, { price: createMoney(240000, 'TRY') }],
      'TRY',
    );
    expect(range.isRange).toBe(true);
    expect(range.min.amount).toBe(68000);
    expect(range.max.amount).toBe(240000);

    const single = computeProductPriceRange([{ price: createMoney(50000, 'TRY') }], 'TRY');
    expect(single.isRange).toBe(false);
  });

  it('generates Cartesian variant combinations (2 options x 2 values = 4 variants) and preserves existing edits', () => {
    const initial = generateVariantCombinations(
      [
        { name: 'Hacim', values: ['500 ml', '2 L'] },
        { name: 'Ambalaj', values: ['Cam Şişe', 'Teneke'] },
      ],
      [],
      'Cunda Zeytinyağı',
    );

    expect(initial).toHaveLength(4);
    expect(initial.map((v) => v.title)).toEqual([
      '500 ml / Cam Şişe',
      '500 ml / Teneke',
      '2 L / Cam Şişe',
      '2 L / Teneke',
    ]);
    expect(new Set(initial.map((v) => v.sku)).size).toBe(4);
    expect(initial.every((v) => /^[0-9]{8,14}$/.test(v.barcode))).toBe(true);

    // Customize first variant price & SKU, then add a 3rd value -> customized fields must be preserved
    const edited = initial.map((v, idx) =>
      idx === 0 ? { ...v, sku: 'CUSTOM-500-CAM', priceMinor: 89500 } : v,
    );

    const expanded = generateVariantCombinations(
      [
        { name: 'Hacim', values: ['500 ml', '2 L', '5 L'] },
        { name: 'Ambalaj', values: ['Cam Şişe', 'Teneke'] },
      ],
      edited,
      'Cunda Zeytinyağı',
    );

    expect(expanded).toHaveLength(6);
    expect(expanded[0]?.sku).toBe('CUSTOM-500-CAM');
    expect(expanded[0]?.priceMinor).toBe(89500);
  });

  it('validates ProductFormValuesSchema and rejects duplicate SKUs, invalid slugs, floats, or compareAtPrice < price', () => {
    const valid = {
      title: 'Avanos El Tornası Seramik Kupa',
      slug: 'avanos-el-tornasi-seramik-kupa',
      description: 'Kızılırmak kiliyle elde şekillendirilmiş yüksek fırın seramik kupa.',
      categoryId: 'cat-seramik-kupa',
      status: 'active' as const,
      vatRatePercent: 20,
      originRegion: 'Avanos / Nevşehir',
      images: [],
      options: [{ name: 'Renk', values: ['Kobalt', 'Toprak'] }],
      variants: [
        {
          sku: 'AVN-KUP-01',
          title: 'Kobalt',
          optionValues: { Renk: 'Kobalt' },
          priceMinor: 42000,
          compareAtPriceMinor: 48000,
          barcode: '8690111222001',
          weightGrams: 380,
        },
        {
          sku: 'AVN-KUP-02',
          title: 'Toprak',
          optionValues: { Renk: 'Toprak' },
          priceMinor: 42000,
          compareAtPriceMinor: null,
          barcode: '8690111222002',
          weightGrams: 380,
        },
      ],
    };

    const parsed = ProductFormValuesSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      const body = toUpsertProductBody(parsed.data, 'TRY');
      expect(body.variants[0]?.price).toEqual({ amount: 42000, currency: 'TRY' });
      expect(body.variants[0]?.compareAtPrice).toEqual({ amount: 48000, currency: 'TRY' });
      expect(body.variants[1]?.compareAtPrice).toBeUndefined();
    }

    const firstVar = valid.variants[0];
    const secondVar = valid.variants[1];
    if (!firstVar || !secondVar) throw new Error('Expected two variants');

    // Duplicate SKU inside form -> fails at variants.1.sku
    const dupSku = ProductFormValuesSchema.safeParse({
      ...valid,
      variants: [firstVar, { ...secondVar, sku: 'avn-kup-01' }],
    });
    expect(dupSku.success).toBe(false);
    if (!dupSku.success) {
      expect(dupSku.error.issues[0]?.path).toEqual(['variants', 1, 'sku']);
    }

    // Compare-at price below selling price -> fails
    const badCompare = ProductFormValuesSchema.safeParse({
      ...valid,
      variants: [{ ...firstVar, compareAtPriceMinor: 30000 }],
    });
    expect(badCompare.success).toBe(false);

    // Floating-point priceMinor -> rejected
    const floatPrice = ProductFormValuesSchema.safeParse({
      ...valid,
      variants: [{ ...firstVar, priceMinor: 420.5 }],
    });
    expect(floatPrice.success).toBe(false);
  });
});
