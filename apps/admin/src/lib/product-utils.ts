import { z } from 'zod';
import {
  ProductOptionSchema,
  ProductStatusSchema,
  VariantIdSchema,
  assertSameCurrency,
  createMoney,
  roundMinorUnit,
  type CurrencyCode,
  type Money,
  type ProductOption,
  type UpsertProductBody,
} from '@tezgah/contracts';

const CHAR_TRANSLITERATION_MAP: Record<string, string> = {
  ç: 'c',
  Ç: 'c',
  ğ: 'g',
  Ğ: 'g',
  ı: 'i',
  I: 'i',
  İ: 'i',
  ö: 'o',
  Ö: 'o',
  ş: 's',
  Ş: 's',
  ü: 'u',
  Ü: 'u',
  ä: 'ae',
  Ä: 'ae',
  ß: 'ss',
};

/**
 * Generates a URL-safe slug (`[a-z0-9-]+`) from Turkish, German, or English product titles.
 */
export function slugifyProductTitle(title: string): string {
  const transliterated = Array.from(title.trim())
    .map((ch) => CHAR_TRANSLITERATION_MAP[ch] ?? ch)
    .join('')
    .toLowerCase();

  return transliterated
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

/**
 * Converts a major currency input (e.g. 149.90 TRY) into integer minor units (14990 kuruş)
 * using deterministic half-up rounding with zero float storage.
 */
export function majorToMinorUnits(majorValue: number): number {
  if (!Number.isFinite(majorValue) || majorValue < 0) return 0;
  return roundMinorUnit(majorValue * 100);
}

/**
 * Converts integer minor units (e.g. 14990 kuruş) to major display number (149.9) for NumberField.
 */
export function minorToMajorUnits(minorAmount: number): number {
  return Number((minorAmount / 100).toFixed(2));
}

/**
 * Computes minimum and maximum Money across product variants using @tezgah/contracts Money helpers.
 */
export function computeProductPriceRange(
  variants: ReadonlyArray<{ price: Money }>,
  fallbackCurrency: CurrencyCode,
): { min: Money; max: Money; isRange: boolean } {
  const first = variants[0];
  if (!first) {
    const zero = createMoney(0, fallbackCurrency);
    return { min: zero, max: zero, isRange: false };
  }

  let min = first.price;
  let max = first.price;

  for (const v of variants.slice(1)) {
    assertSameCurrency(min, v.price);
    if (v.price.amount < min.amount) min = v.price;
    if (v.price.amount > max.amount) max = v.price;
  }

  return {
    min,
    max,
    isRange: min.amount !== max.amount,
  };
}

export interface VariantFormRow {
  id?: string;
  sku: string;
  title: string;
  optionValues?: Record<string, string>;
  priceMinor: number;
  compareAtPriceMinor: number | null;
  barcode: string;
  weightGrams: number;
}

function toSkuCodeSegment(raw: string): string {
  return slugifyProductTitle(raw).replace(/-/g, '').toUpperCase().slice(0, 6) || 'VAR';
}

function deterministicBarcode(index: number, sku: string): string {
  let hash = 0;
  for (let i = 0; i < sku.length; i += 1) {
    hash = (hash * 31 + sku.charCodeAt(i)) % 100000;
  }
  const middle = String(Math.abs(hash)).padStart(5, '0');
  const seq = String((index + 1) % 10000).padStart(4, '0');
  return `8690${middle}${seq}`;
}

/**
 * Generates Cartesian-product variant rows from option definitions (e.g. Volume × Packaging),
 * preserving user-entered SKU, integer minor-unit prices, barcode, and weight for matching combinations.
 */
export function generateVariantCombinations(
  options: readonly ProductOption[],
  existingVariants: readonly VariantFormRow[],
  skuPrefix = 'PRD',
): VariantFormRow[] {
  const cleanOptions = options
    .map((opt) => ({
      name: opt.name.trim(),
      values: Array.from(new Set(opt.values.map((v) => v.trim()).filter(Boolean))),
    }))
    .filter((opt) => opt.name.length > 0 && opt.values.length > 0);

  if (cleanOptions.length === 0) {
    if (existingVariants.length > 0) {
      return [...existingVariants];
    }
    const baseSku = `${toSkuCodeSegment(skuPrefix)}-STD-1`;
    return [
      {
        sku: baseSku,
        title: 'Standart',
        priceMinor: 10000,
        compareAtPriceMinor: null,
        barcode: deterministicBarcode(0, baseSku),
        weightGrams: 500,
      },
    ];
  }

  let combinations: Array<Array<{ optionName: string; value: string }>> = [[]];
  for (const opt of cleanOptions) {
    const next: Array<Array<{ optionName: string; value: string }>> = [];
    for (const prefix of combinations) {
      for (const val of opt.values) {
        next.push([...prefix, { optionName: opt.name, value: val }]);
      }
    }
    combinations = next;
  }

  const normalizedPrefix = toSkuCodeSegment(skuPrefix);
  const templatePriceMinor = existingVariants[0]?.priceMinor ?? 10000;
  const templateCompareMinor = existingVariants[0]?.compareAtPriceMinor ?? null;
  const templateWeight = existingVariants[0]?.weightGrams ?? 500;
  const usedSkus = new Set<string>();

  return combinations.map((combo, idx) => {
    const title = combo.map((c) => c.value).join(' / ');
    const optionValues: Record<string, string> = {};
    for (const c of combo) {
      optionValues[c.optionName] = c.value;
    }

    const existingMatch = existingVariants.find(
      (ev) => ev.title.toLowerCase() === title.toLowerCase(),
    );

    if (existingMatch && !usedSkus.has(existingMatch.sku.toLowerCase())) {
      usedSkus.add(existingMatch.sku.toLowerCase());
      return {
        ...existingMatch,
        title,
        optionValues,
      };
    }

    const valueCode = combo.map((c) => toSkuCodeSegment(c.value).slice(0, 4)).join('-');
    let candidateSku = `${normalizedPrefix}-${valueCode}-${idx + 1}`.slice(0, 48);
    let suffix = 2;
    while (usedSkus.has(candidateSku.toLowerCase())) {
      candidateSku = `${normalizedPrefix}-${valueCode}-${idx + 1}-${suffix}`.slice(0, 48);
      suffix += 1;
    }
    usedSkus.add(candidateSku.toLowerCase());

    return {
      sku: candidateSku,
      title,
      optionValues,
      priceMinor: templatePriceMinor,
      compareAtPriceMinor: templateCompareMinor,
      barcode: deterministicBarcode(idx, candidateSku),
      weightGrams: templateWeight,
    };
  });
}

export const ProductFormVariantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(3).max(48),
  title: z.string().trim().min(1).max(120),
  optionValues: z.record(z.string(), z.string()).optional(),
  priceMinor: z.number().int().min(1),
  compareAtPriceMinor: z.number().int().min(1).nullable(),
  barcode: z.string().regex(/^[0-9]{8,14}$/),
  weightGrams: z.number().int().min(1).max(250000),
});

export const ProductFormImageSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  alt: z.string().min(1).max(200),
  isPrimary: z.boolean(),
  position: z.number().int().nonnegative(),
});

export const ProductFormValuesSchema = z
  .object({
    title: z.string().trim().min(2).max(160),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(140)
      .regex(/^[a-z0-9-]+$/),
    description: z.string().trim().min(10).max(2000),
    categoryId: z.string().min(2),
    status: ProductStatusSchema,
    vatRatePercent: z.number().min(0).max(100),
    originRegion: z.string().trim().min(2).max(100),
    images: z.array(ProductFormImageSchema),
    options: z.array(ProductOptionSchema),
    variants: z.array(ProductFormVariantSchema).min(1),
  })
  .superRefine((val, ctx) => {
    const seenSkus = new Map<string, number>();
    val.variants.forEach((v, idx) => {
      const lower = v.sku.trim().toLowerCase();
      if (seenSkus.has(lower)) {
        ctx.addIssue({
          code: 'custom',
          path: ['variants', idx, 'sku'],
          message: 'duplicate_sku',
        });
      } else {
        seenSkus.set(lower, idx);
      }

      if (v.compareAtPriceMinor !== null && v.compareAtPriceMinor < v.priceMinor) {
        ctx.addIssue({
          code: 'custom',
          path: ['variants', idx, 'compareAtPriceMinor'],
          message: 'compare_below_price',
        });
      }
    });
  });

export type ProductFormValues = z.infer<typeof ProductFormValuesSchema>;

export function toUpsertProductBody(
  values: ProductFormValues,
  currency: CurrencyCode,
): UpsertProductBody {
  return {
    title: values.title.trim(),
    slug: values.slug.trim().toLowerCase(),
    description: values.description.trim(),
    categoryId: values.categoryId,
    status: values.status,
    vatRatePercent: values.vatRatePercent,
    originRegion: values.originRegion.trim(),
    images: values.images.map((img, idx) => ({
      ...img,
      position: idx,
      isPrimary: values.images.some((i) => i.isPrimary) ? img.isPrimary : idx === 0,
    })),
    options: values.options
      .map((o) => ({
        name: o.name.trim(),
        values: o.values.map((v) => v.trim()).filter(Boolean),
      }))
      .filter((o) => o.name.length > 0 && o.values.length > 0),
    variants: values.variants.map((v) => ({
      ...(v.id ? { id: VariantIdSchema.parse(v.id) } : {}),
      sku: v.sku.trim(),
      title: v.title.trim(),
      ...(v.optionValues ? { optionValues: v.optionValues } : {}),
      price: createMoney(v.priceMinor, currency),
      ...(v.compareAtPriceMinor !== null && v.compareAtPriceMinor > 0
        ? { compareAtPrice: createMoney(v.compareAtPriceMinor, currency) }
        : {}),
      barcode: v.barcode.trim(),
      weightGrams: v.weightGrams,
    })),
  };
}
