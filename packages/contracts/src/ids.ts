import { z } from 'zod';

/**
 * Crockford's Base32 alphabet (excludes I, L, O, U) used by ULID (26 chars).
 */
export const CROCKFORD_BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const ULID_BODY_REGEX = /^[0-9A-HJKMNP-TV-Z]{26}$/;

export const ID_PREFIXES = [
  'ten',
  'usr',
  'prd',
  'var',
  'ord',
  'cus',
  'pay',
  'ref',
  'shp',
  'evt',
] as const;

export type IdPrefix = (typeof ID_PREFIXES)[number];

function createBrandedIdSchema<TPrefix extends IdPrefix>(prefix: TPrefix) {
  const pattern = new RegExp(`^${prefix}_[0-9A-HJKMNP-TV-Z]{26}$`);
  return z
    .string()
    .regex(
      pattern,
      `Invalid ${prefix}_ ULID identifier (expected ${prefix}_<26 Crockford Base32 chars>)`,
    )
    .brand<`${TPrefix}_id`>();
}

export const TenantIdSchema = createBrandedIdSchema('ten');
export type TenantId = z.infer<typeof TenantIdSchema>;

export const UserIdSchema = createBrandedIdSchema('usr');
export type UserId = z.infer<typeof UserIdSchema>;

export const ProductIdSchema = createBrandedIdSchema('prd');
export type ProductId = z.infer<typeof ProductIdSchema>;

export const VariantIdSchema = createBrandedIdSchema('var');
export type VariantId = z.infer<typeof VariantIdSchema>;

export const OrderIdSchema = createBrandedIdSchema('ord');
export type OrderId = z.infer<typeof OrderIdSchema>;

export const CustomerIdSchema = createBrandedIdSchema('cus');
export type CustomerId = z.infer<typeof CustomerIdSchema>;

export const PaymentIdSchema = createBrandedIdSchema('pay');
export type PaymentId = z.infer<typeof PaymentIdSchema>;

export const RefundIdSchema = createBrandedIdSchema('ref');
export type RefundId = z.infer<typeof RefundIdSchema>;

export const ShipmentIdSchema = createBrandedIdSchema('shp');
export type ShipmentId = z.infer<typeof ShipmentIdSchema>;

export const AuditEventIdSchema = createBrandedIdSchema('evt');
export type AuditEventId = z.infer<typeof AuditEventIdSchema>;

export type BrandedIdMap = {
  ten: TenantId;
  usr: UserId;
  prd: ProductId;
  var: VariantId;
  ord: OrderId;
  cus: CustomerId;
  pay: PaymentId;
  ref: RefundId;
  shp: ShipmentId;
  evt: AuditEventId;
};

const SCHEMA_BY_PREFIX = {
  ten: TenantIdSchema,
  usr: UserIdSchema,
  prd: ProductIdSchema,
  var: VariantIdSchema,
  ord: OrderIdSchema,
  cus: CustomerIdSchema,
  pay: PaymentIdSchema,
  ref: RefundIdSchema,
  shp: ShipmentIdSchema,
  evt: AuditEventIdSchema,
} as const;

export function encodeTimeBase32(timestampMs: number, length = 10): string {
  let value = Math.floor(Math.max(0, timestampMs));
  let out = '';
  for (let i = 0; i < length; i += 1) {
    const mod = value % 32;
    out = CROCKFORD_BASE32.charAt(mod) + out;
    value = Math.floor(value / 32);
  }
  return out;
}

/**
 * Generates a prefixed, branded ULID string. Accepts an optional deterministic random generator
 * and timestamp for reproducible seed generation.
 */
export function createPrefixedUlid<TPrefix extends IdPrefix>(
  prefix: TPrefix,
  options?: { timestampMs?: number; random?: () => number },
): BrandedIdMap[TPrefix] {
  const ts = options?.timestampMs ?? Date.now();
  const rand = options?.random ?? Math.random;
  const timePart = encodeTimeBase32(ts, 10);
  let randomPart = '';
  for (let i = 0; i < 16; i += 1) {
    const idx = Math.floor(rand() * 32) % 32;
    randomPart += CROCKFORD_BASE32.charAt(idx);
  }
  const raw = `${prefix}_${timePart}${randomPart}`;
  return SCHEMA_BY_PREFIX[prefix].parse(raw) as BrandedIdMap[TPrefix];
}

/**
 * Parses and brands a known prefixed ULID string.
 */
export function parsePrefixedId<TPrefix extends IdPrefix>(
  prefix: TPrefix,
  raw: string,
): BrandedIdMap[TPrefix] {
  return SCHEMA_BY_PREFIX[prefix].parse(raw) as BrandedIdMap[TPrefix];
}
