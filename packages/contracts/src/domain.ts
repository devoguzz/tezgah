import { z } from 'zod';
import {
  AuditEventIdSchema,
  CustomerIdSchema,
  OrderIdSchema,
  PaymentIdSchema,
  ProductIdSchema,
  RefundIdSchema,
  ShipmentIdSchema,
  TenantIdSchema,
  UserIdSchema,
  VariantIdSchema,
  parsePrefixedId,
} from './ids';
import { CurrencyCodeSchema, MoneySchema } from './money';
import { IsoUtcTimestampSchema, LocaleSchema } from './time';

/* ==========================================================================
   1. TENANT (MAĞAZA)
   ========================================================================== */
export const TenantAccentThemeSchema = z.enum([
  'navy',
  'slate',
  'forest',
  'terracotta',
  'teal',
  'plum',
]);
export type TenantAccentTheme = z.infer<typeof TenantAccentThemeSchema>;

export const TenantHeadingFontSchema = z.enum(['sans', 'serif']);
export type TenantHeadingFont = z.infer<typeof TenantHeadingFontSchema>;

export const TenantThemeConfigSchema = z.object({
  accent: TenantAccentThemeSchema,
  headingFont: TenantHeadingFontSchema,
});
export type TenantThemeConfig = z.infer<typeof TenantThemeConfigSchema>;

export const TenantVatSettingsSchema = z.object({
  pricesIncludeVat: z.boolean(),
  defaultRatePercent: z.number().min(0).max(100),
  foodRatePercent: z.number().min(0).max(100),
  taxOffice: z.string().min(2),
  taxNumber: z.string().min(8),
});
export type TenantVatSettings = z.infer<typeof TenantVatSettingsSchema>;

export const TenantSchema = z.object({
  id: TenantIdSchema,
  slug: z.string().regex(/^[a-z0-9-]+$/, 'Tenant slug must be lowercase alphanumeric with hyphens'),
  name: z.string().min(2).max(120),
  defaultCurrency: CurrencyCodeSchema,
  supportedCurrencies: z.array(CurrencyCodeSchema).min(1),
  defaultLocale: LocaleSchema,
  supportedLocales: z.array(LocaleSchema).min(1),
  theme: TenantThemeConfigSchema,
  vatSettings: TenantVatSettingsSchema,
  createdAt: IsoUtcTimestampSchema,
});
export type Tenant = z.infer<typeof TenantSchema>;

/* ==========================================================================
   2. USER, MEMBERSHIP & RBAC PERMISSIONS
   ========================================================================== */
export const RoleSchema = z.enum(['owner', 'admin', 'staff']);
export type Role = z.infer<typeof RoleSchema>;

export const PermissionActionSchema = z.enum([
  'product:read',
  'product:write',
  'product:price:update',
  'product:delete',
  'inventory:read',
  'inventory:adjust',
  'order:read',
  'order:transition',
  'order:cancel',
  'payment:refund',
  'customer:read',
  'customer:write',
  'team:manage',
  'tenant:settings:update',
  'audit:read',
]);
export type PermissionAction = z.infer<typeof PermissionActionSchema>;

export const ROLE_PERMISSION_TABLE: Record<Role, ReadonlySet<PermissionAction>> = {
  owner: new Set<PermissionAction>([
    'product:read',
    'product:write',
    'product:price:update',
    'product:delete',
    'inventory:read',
    'inventory:adjust',
    'order:read',
    'order:transition',
    'order:cancel',
    'payment:refund',
    'customer:read',
    'customer:write',
    'team:manage',
    'tenant:settings:update',
    'audit:read',
  ]),
  admin: new Set<PermissionAction>([
    'product:read',
    'product:write',
    'product:price:update',
    'inventory:read',
    'inventory:adjust',
    'order:read',
    'order:transition',
    'order:cancel',
    'payment:refund',
    'customer:read',
    'customer:write',
    'audit:read',
  ]),
  staff: new Set<PermissionAction>([
    'product:read',
    'product:write',
    'inventory:read',
    'inventory:adjust',
    'order:read',
    'order:transition',
    'customer:read',
  ]),
};

/**
 * Checks whether a given membership role is permitted to perform an action.
 * e.g., can('staff', 'product:price:update') === false
 */
export function can(role: Role, action: PermissionAction): boolean {
  return ROLE_PERMISSION_TABLE[role].has(action);
}

export const UserSchema = z.object({
  id: UserIdSchema,
  email: z.email(),
  fullName: z.string().min(2).max(120),
  locale: LocaleSchema,
  createdAt: IsoUtcTimestampSchema,
});
export type User = z.infer<typeof UserSchema>;

export const MembershipSchema = z.object({
  userId: UserIdSchema,
  tenantId: TenantIdSchema,
  role: RoleSchema,
  title: z.string().min(2).max(80),
  joinedAt: IsoUtcTimestampSchema,
});
export type Membership = z.infer<typeof MembershipSchema>;

/* ==========================================================================
   3. CATEGORY, PRODUCT & VARIANT
   ========================================================================== */
export const CategorySchema = z.object({
  id: z.string().min(2).max(64),
  tenantId: TenantIdSchema,
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(2).max(80),
  description: z.string().max(300).optional(),
});
export type Category = z.infer<typeof CategorySchema>;

export const ProductImageSchema = z.object({
  id: z.string().min(2),
  url: z.string().min(1),
  alt: z.string().min(1).max(200),
  isPrimary: z.boolean().default(false),
  position: z.number().int().min(0).default(0),
});
export type ProductImage = z.infer<typeof ProductImageSchema>;

export const ProductOptionSchema = z.object({
  name: z.string().min(1).max(60),
  values: z.array(z.string().min(1).max(60)).min(1).max(20),
});
export type ProductOption = z.infer<typeof ProductOptionSchema>;

export const VariantSchema = z.object({
  id: VariantIdSchema,
  tenantId: TenantIdSchema,
  productId: ProductIdSchema,
  sku: z.string().min(3).max(48),
  title: z.string().min(1).max(120),
  optionValues: z.record(z.string(), z.string()).optional(),
  price: MoneySchema,
  compareAtPrice: MoneySchema.optional(),
  secondaryPrice: MoneySchema.optional(),
  weightGrams: z.number().int().min(1).max(250000),
  barcode: z.string().regex(/^[0-9]{8,14}$/, 'Barcode must be 8-14 digits (EAN/GTIN)'),
});
export type Variant = z.infer<typeof VariantSchema>;

export const ProductStatusSchema = z.enum(['active', 'draft', 'archived']);
export type ProductStatus = z.infer<typeof ProductStatusSchema>;

export const StockStatusSchema = z.enum(['in_stock', 'low', 'out_of_stock']);
export type StockStatus = z.infer<typeof StockStatusSchema>;

export function computeVariantStockStatus(
  available: number,
  lowStockThreshold: number,
): StockStatus {
  if (available <= 0) return 'out_of_stock';
  if (available <= lowStockThreshold) return 'low';
  return 'in_stock';
}

export function computeProductStockStatus(
  levels: ReadonlyArray<{ available: number; lowStockThreshold: number }>,
): { totalAvailable: number; stockStatus: StockStatus } {
  const totalAvailable = levels.reduce((sum, lvl) => sum + lvl.available, 0);
  if (levels.length === 0 || totalAvailable <= 0) {
    return { totalAvailable: 0, stockStatus: 'out_of_stock' };
  }
  const hasLowVariant = levels.some((lvl) => lvl.available <= lvl.lowStockThreshold);
  return {
    totalAvailable,
    stockStatus: hasLowVariant ? 'low' : 'in_stock',
  };
}

export const ProductSchema = z.object({
  id: ProductIdSchema,
  tenantId: TenantIdSchema,
  categoryId: z.string().min(2),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(2).max(160),
  description: z.string().min(10).max(2000),
  status: ProductStatusSchema,
  vatRatePercent: z.number().min(0).max(100),
  originRegion: z.string().min(2).max(100),
  images: z.array(ProductImageSchema).default([]),
  options: z.array(ProductOptionSchema).default([]),
  variants: z.array(VariantSchema).min(1),
  createdAt: IsoUtcTimestampSchema,
  updatedAt: IsoUtcTimestampSchema,
});
export type Product = z.infer<typeof ProductSchema>;

export const AdminProductListItemSchema = ProductSchema.extend({
  categoryName: z.string().optional(),
  totalAvailable: z.number().int().min(0).default(0),
  stockStatus: StockStatusSchema.default('in_stock'),
});
export type AdminProductListItem = z.infer<typeof AdminProductListItemSchema>;

/* ==========================================================================
   4. INVENTORY LEVEL & STOCK RESERVATION
   ========================================================================== */
export const BaseInventoryLevelSchema = z.object({
  tenantId: TenantIdSchema,
  variantId: VariantIdSchema,
  sku: z.string().min(3),
  onHand: z.number().int().min(0),
  reserved: z.number().int().min(0),
  available: z.number().int().min(0),
  lowStockThreshold: z.number().int().min(0),
  updatedAt: IsoUtcTimestampSchema,
});

export const InventoryLevelSchema = BaseInventoryLevelSchema.refine(
  (lvl) => lvl.available === lvl.onHand - lvl.reserved,
  {
    error: 'Inventory available count must equal onHand minus reserved',
    path: ['available'],
  },
);
export type InventoryLevel = z.infer<typeof InventoryLevelSchema>;

export const AdminInventoryItemSchema = BaseInventoryLevelSchema.extend({
  productId: ProductIdSchema.optional(),
  productTitle: z.string().optional(),
  variantTitle: z.string().optional(),
  stockStatus: StockStatusSchema.default('in_stock'),
}).refine((lvl) => lvl.available === lvl.onHand - lvl.reserved, {
  error: 'Inventory available count must equal onHand minus reserved',
  path: ['available'],
});
export type AdminInventoryItem = z.infer<typeof AdminInventoryItemSchema>;

export const StockReservationSchema = z.object({
  id: z.string().min(4),
  tenantId: TenantIdSchema,
  cartId: z.string().min(4),
  variantId: VariantIdSchema,
  quantity: z.number().int().min(1),
  expiresAt: IsoUtcTimestampSchema,
  createdAt: IsoUtcTimestampSchema,
});
export type StockReservation = z.infer<typeof StockReservationSchema>;

export const AdminStockReservationItemSchema = StockReservationSchema.extend({
  sku: z.string().min(2),
  productId: ProductIdSchema,
  productTitle: z.string().min(1),
  variantTitle: z.string().min(1),
});
export type AdminStockReservationItem = z.infer<typeof AdminStockReservationItemSchema>;

/* ==========================================================================
   5. CUSTOMER & ADDRESS (TR & EU SUPPORT)
   ========================================================================== */
export const AddressCountrySchema = z.enum(['TR', 'DE', 'AT', 'NL', 'FR']);
export type AddressCountry = z.infer<typeof AddressCountrySchema>;

export const AddressSchema = z
  .object({
    country: AddressCountrySchema,
    recipientName: z.string().min(2).max(120),
    phone: z.string().min(7).max(24),
    line1: z.string().min(4).max(200),
    postalCode: z.string().min(4).max(12),
    city: z.string().min(2).max(80),
    district: z.string().min(2).max(80).optional(),
    neighborhood: z.string().min(2).max(80).optional(),
  })
  .superRefine((addr, ctx) => {
    if (addr.country === 'TR') {
      if (!addr.district) {
        ctx.addIssue({
          code: 'custom',
          path: ['district'],
          message: 'Turkish addresses require district (ilçe)',
        });
      }
      if (!addr.neighborhood) {
        ctx.addIssue({
          code: 'custom',
          path: ['neighborhood'],
          message: 'Turkish addresses require neighborhood (mahalle)',
        });
      }
    }
  });
export type Address = z.infer<typeof AddressSchema>;

export const CustomerSchema = z.object({
  id: CustomerIdSchema,
  tenantId: TenantIdSchema,
  fullName: z.string().min(2).max(120),
  companyName: z.string().min(2).max(140).optional(),
  email: z.email(),
  phone: z.string().min(7).max(24),
  defaultAddress: AddressSchema,
  totalOrdersCount: z.number().int().min(0),
  totalSpent: MoneySchema,
  createdAt: IsoUtcTimestampSchema,
});
export type Customer = z.infer<typeof CustomerSchema>;

/* ==========================================================================
   6. CART & CART LINE
   ========================================================================== */
export const CartLineSchema = z.object({
  variantId: VariantIdSchema,
  productId: ProductIdSchema,
  sku: z.string().min(3),
  productTitle: z.string().min(2),
  variantTitle: z.string().min(1),
  quantity: z.number().int().min(1),
  unitPrice: MoneySchema,
  lineTotal: MoneySchema,
  reservationExpiresAt: IsoUtcTimestampSchema,
});
export type CartLine = z.infer<typeof CartLineSchema>;

export const CartSchema = z.object({
  id: z.string().min(4),
  tenantId: TenantIdSchema,
  currency: CurrencyCodeSchema,
  lines: z.array(CartLineSchema),
  subtotal: MoneySchema,
  vatTotal: MoneySchema,
  shippingTotal: MoneySchema,
  grandTotal: MoneySchema,
  updatedAt: IsoUtcTimestampSchema,
});
export type Cart = z.infer<typeof CartSchema>;

/* ==========================================================================
   7. ORDER, ORDER LINE & ORDER STATE MACHINE
   ========================================================================== */
export const OrderStatusSchema = z.enum([
  'pending',
  'paid',
  'fulfilled',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

/**
 * Valid transitions table:
 * - pending   -> paid, cancelled
 * - paid      -> fulfilled, cancelled, refunded
 * - fulfilled -> shipped
 * - shipped   -> delivered
 * - delivered -> refunded
 * - cancelled -> (terminal)
 * - refunded  -> (terminal)
 */
export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ['paid', 'cancelled'],
  paid: ['fulfilled', 'cancelled', 'refunded'],
  fulfilled: ['shipped'],
  shipped: ['delivered'],
  delivered: ['refunded'],
  cancelled: [],
  refunded: [],
} as const;

export class InvalidOrderTransitionError extends Error {
  public readonly from: OrderStatus;
  public readonly to: OrderStatus;

  constructor(from: OrderStatus, to: OrderStatus) {
    super(`Invalid order status transition from '${from}' to '${to}'`);
    this.name = 'InvalidOrderTransitionError';
    this.from = from;
    this.to = to;
  }
}

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_STATUS_TRANSITIONS[from].includes(to);
}

export function assertOrderTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransition(from, to)) {
    throw new InvalidOrderTransitionError(from, to);
  }
}

export const OrderLineSchema = z.object({
  variantId: VariantIdSchema,
  productId: ProductIdSchema,
  sku: z.string().min(3),
  productTitleSnapshot: z.string().min(2),
  variantTitleSnapshot: z.string().min(1),
  quantity: z.number().int().min(1),
  unitPriceSnapshot: MoneySchema,
  vatRatePercent: z.number().min(0).max(100),
  lineSubtotal: MoneySchema,
  lineVat: MoneySchema,
  lineTotal: MoneySchema,
});
export type OrderLine = z.infer<typeof OrderLineSchema>;

export const OrderSchema = z.object({
  id: OrderIdSchema,
  tenantId: TenantIdSchema,
  orderNumber: z.string().regex(/^[A-Z]{3}-\d{4,6}$/),
  customerId: CustomerIdSchema,
  customerNameSnapshot: z.string().min(2),
  customerEmailSnapshot: z.email(),
  shippingAddress: AddressSchema,
  status: OrderStatusSchema,
  lines: z.array(OrderLineSchema).min(1),
  subtotal: MoneySchema,
  vatTotal: MoneySchema,
  shippingTotal: MoneySchema,
  grandTotal: MoneySchema,
  note: z.string().max(500).optional(),
  createdAt: IsoUtcTimestampSchema,
  updatedAt: IsoUtcTimestampSchema,
});
export type Order = z.infer<typeof OrderSchema>;

/* ==========================================================================
   8. PAYMENT, REFUND & SHIPMENT
   ========================================================================== */
export const PaymentProviderSchema = z.enum(['iyzico', 'sepa_transfer', 'stripe_eu', 'cod']);
export type PaymentProvider = z.infer<typeof PaymentProviderSchema>;

export const PaymentStatusSchema = z.enum([
  'pending',
  'Authorized',
  'captured',
  'failed',
  'refunded',
]);
export const NormalizedPaymentStatusSchema = z.enum([
  'pending',
  'authorized',
  'captured',
  'failed',
  'refunded',
]);
export type PaymentStatus = z.infer<typeof NormalizedPaymentStatusSchema>;

export const PaymentSchema = z.object({
  id: PaymentIdSchema,
  tenantId: TenantIdSchema,
  orderId: OrderIdSchema,
  provider: PaymentProviderSchema,
  status: NormalizedPaymentStatusSchema,
  amount: MoneySchema,
  idempotencyKey: z.string().min(8).max(128),
  providerReference: z.string().min(4),
  createdAt: IsoUtcTimestampSchema,
});
export type Payment = z.infer<typeof PaymentSchema>;

export const RefundReasonSchema = z.enum([
  'damaged_in_transit',
  'customer_withdrawal',
  'out_of_stock',
  'wrong_item_sent',
]);
export type RefundReason = z.infer<typeof RefundReasonSchema>;

export const RefundSchema = z.object({
  id: RefundIdSchema,
  tenantId: TenantIdSchema,
  orderId: OrderIdSchema,
  paymentId: PaymentIdSchema,
  amount: MoneySchema,
  reason: RefundReasonSchema,
  note: z.string().max(400).optional(),
  idempotencyKey: z.string().min(8).max(128),
  createdAt: IsoUtcTimestampSchema,
});
export type Refund = z.infer<typeof RefundSchema>;

export const CarrierCodeSchema = z.enum([
  'yurtici_kargo',
  'aras_kargo',
  'mng_kargo',
  'dhl_paket_de',
  'dpd_de',
]);
export type CarrierCode = z.infer<typeof CarrierCodeSchema>;

export const ShipmentSchema = z.object({
  id: ShipmentIdSchema,
  tenantId: TenantIdSchema,
  orderId: OrderIdSchema,
  carrier: CarrierCodeSchema,
  trackingNumber: z.string().min(6).max(40),
  shippedAt: IsoUtcTimestampSchema,
  deliveredAt: IsoUtcTimestampSchema.optional(),
});
export type Shipment = z.infer<typeof ShipmentSchema>;

/* ==========================================================================
   9. AUDIT EVENT & DASHBOARD SUMMARY
   ========================================================================== */
export const AuditEntityTypeSchema = z.enum([
  'order',
  'product',
  'variant',
  'inventory',
  'payment',
  'refund',
  'tenant',
]);
export type AuditEntityType = z.infer<typeof AuditEntityTypeSchema>;

export const AuditEventSchema = z.object({
  id: AuditEventIdSchema,
  tenantId: TenantIdSchema,
  actorUserId: UserIdSchema,
  actorName: z.string().min(2),
  actorRole: RoleSchema,
  entityType: AuditEntityTypeSchema,
  entityId: z.string().min(4),
  action: z.string().min(3).max(80),
  before: z.record(z.string(), z.unknown()).nullable(),
  after: z.record(z.string(), z.unknown()).nullable(),
  createdAt: IsoUtcTimestampSchema,
});
export type AuditEvent = z.infer<typeof AuditEventSchema>;

export const MetricComparisonSchema = z.object({
  current: z.number(),
  previous: z.number(),
  changePercent: z.number(),
});
export type MetricComparison = z.infer<typeof MetricComparisonSchema>;

export const DashboardPeriodSchema = z.enum(['7d', '30d', '90d', '12m']);
export type DashboardPeriod = z.infer<typeof DashboardPeriodSchema>;

export const DashboardRevenuePointSchema = z.object({
  label: z.string().min(1),
  amountMinor: z.number().int().min(0),
});
export type DashboardRevenuePoint = z.infer<typeof DashboardRevenuePointSchema>;

export const DashboardLowStockItemSchema = z.object({
  variantId: VariantIdSchema,
  productId: ProductIdSchema,
  productTitle: z.string().min(1),
  variantTitle: z.string().min(1),
  sku: z.string().min(2),
  available: z.number().int().min(0),
  lowStockThreshold: z.number().int().min(0),
});
export type DashboardLowStockItem = z.infer<typeof DashboardLowStockItemSchema>;

export const DashboardSummarySchema = z.object({
  tenantId: TenantIdSchema,
  period: DashboardPeriodSchema.default('30d'),
  periodLabel: z.string().min(2),
  currency: CurrencyCodeSchema,
  revenue: z.object({
    current: MoneySchema,
    previous: MoneySchema,
    changePercent: z.number(),
  }),
  ordersCount: MetricComparisonSchema,
  averageOrderValue: z.object({
    current: MoneySchema,
    previous: MoneySchema,
    changePercent: z.number(),
  }),
  lowStockCount: MetricComparisonSchema,
  statusBreakdown: z.record(OrderStatusSchema, z.number().int().min(0)),
  revenueSeries: z.array(DashboardRevenuePointSchema).default([]),
  recentOrders: z.array(OrderSchema).default([]),
  lowStockItems: z.array(DashboardLowStockItemSchema).default([]),
  totalOrdersCount: z.number().int().min(0).default(0),
  totalProductsCount: z.number().int().min(0).default(0),
  totalVariantsCount: z.number().int().min(0).default(0),
});
export type DashboardSummary = z.infer<typeof DashboardSummarySchema>;

/* ==========================================================================
   9.5. AUTHENTICATION & SESSION (COOKIE-BASED MULTI-TENANT MEMBERSHIP)
   ========================================================================== */
export const SessionMembershipItemSchema = z.object({
  tenantId: TenantIdSchema,
  tenantSlug: z.string().min(2),
  tenantName: z.string().min(2),
  role: RoleSchema,
  title: z.string().min(2),
  defaultCurrency: CurrencyCodeSchema,
  defaultLocale: LocaleSchema,
  theme: TenantThemeConfigSchema,
});
export type SessionMembershipItem = z.infer<typeof SessionMembershipItemSchema>;

export const AuthSessionSchema = z.object({
  user: UserSchema,
  activeTenant: TenantSchema,
  role: RoleSchema,
  title: z.string().min(2),
  memberships: z.array(SessionMembershipItemSchema).min(1),
});
export type AuthSession = z.infer<typeof AuthSessionSchema>;

export const DemoAccountItemSchema = z.object({
  email: z.email(),
  fullName: z.string().min(2),
  passwordHint: z.string().min(4),
  tenantId: TenantIdSchema,
  tenantName: z.string().min(2),
  tenantSlug: z.string().min(2),
  role: RoleSchema,
  title: z.string().min(2),
});
export type DemoAccountItem = z.infer<typeof DemoAccountItemSchema>;

export const AdminOrderDetailSchema = OrderSchema.extend({
  payments: z.array(PaymentSchema).default([]),
  refunds: z.array(RefundSchema).default([]),
  shipments: z.array(ShipmentSchema).default([]),
  auditEvents: z.array(AuditEventSchema).default([]),
});
export type AdminOrderDetail = z.infer<typeof AdminOrderDetailSchema>;

/* ==========================================================================
   10. REALISTIC DOMAIN EXAMPLES (NO LOREM IPSUM / NO JOHN DOE)
   ========================================================================== */
export const DOMAIN_EXAMPLES = {
  tenant: TenantSchema.parse({
    id: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    slug: 'ayvalik-zeytin-evi',
    name: 'Ayvalık Zeytin & Sabun Evi',
    defaultCurrency: 'TRY',
    supportedCurrencies: ['TRY'],
    defaultLocale: 'tr',
    supportedLocales: ['tr', 'en'],
    theme: { accent: 'forest', headingFont: 'serif' },
    vatSettings: {
      pricesIncludeVat: true,
      defaultRatePercent: 20,
      foodRatePercent: 1,
      taxOffice: 'Ayvalık Vergi Dairesi',
      taxNumber: '1240589312',
    },
    createdAt: '2025-11-01T08:00:00.000Z',
  }),
  user: UserSchema.parse({
    id: parsePrefixedId('usr', 'usr_01JDF8R6K9M2N4P6Q8R0S2T4V7'),
    email: 'sinan.kurtulus@ayvalikzeytinevi.com.tr',
    fullName: 'Sinan Kurtuluş',
    locale: 'tr',
    createdAt: '2025-11-01T08:05:00.000Z',
  }),
  membership: MembershipSchema.parse({
    userId: parsePrefixedId('usr', 'usr_01JDF8R6K9M2N4P6Q8R0S2T4V7'),
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    role: 'owner',
    title: 'Kurucu & Üretim Sorumlusu',
    joinedAt: '2025-11-01T08:05:00.000Z',
  }),
  category: CategorySchema.parse({
    id: 'cat-erken-hasat',
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    slug: 'erken-hasat-zeytinyagi',
    name: 'Erken Hasat Soğuk Sıkım Zeytinyağı',
    description: 'Ekim hasadı, 21°C soğuk sıkım yüksek polifenollü natürel sızma zeytinyağları.',
  }),
  product: ProductSchema.parse({
    id: parsePrefixedId('prd', 'prd_01JDF8R6K9M2N4P6Q8R0S2T4V8'),
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    categoryId: 'cat-erken-hasat',
    slug: 'cunda-erken-hasat-soguk-sikim',
    title: 'Cunda Tek Bahçe Erken Hasat Soğuk Sıkım Zeytinyağı',
    description:
      'Cunda Adası asırlık ağaçlarından Ekim başında elle toplanan ve 4 saat içinde sıkılan filtresiz zeytinyağı.',
    status: 'active',
    vatRatePercent: 1,
    originRegion: 'Ayvalık / Balıkesir',
    variants: [
      {
        id: parsePrefixedId('var', 'var_01JDF8R6K9M2N4P6Q8R0S2T4V9'),
        tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
        productId: parsePrefixedId('prd', 'prd_01JDF8R6K9M2N4P6Q8R0S2T4V8'),
        sku: 'AYV-EH-500',
        title: '500 ml Koyu Cam Şişe',
        price: { amount: 68000, currency: 'TRY' },
        compareAtPrice: { amount: 75000, currency: 'TRY' },
        weightGrams: 920,
        barcode: '8690123456001',
      },
    ],
    createdAt: '2025-11-10T09:00:00.000Z',
    updatedAt: '2026-10-15T11:30:00.000Z',
  }),
  inventoryLevel: InventoryLevelSchema.parse({
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    variantId: parsePrefixedId('var', 'var_01JDF8R6K9M2N4P6Q8R0S2T4V9'),
    sku: 'AYV-EH-500',
    onHand: 120,
    reserved: 8,
    available: 112,
    lowStockThreshold: 15,
    updatedAt: '2026-11-27T14:00:00.000Z',
  }),
  stockReservation: StockReservationSchema.parse({
    id: 'res_01JDF8R6K9M2N4P6Q8',
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    cartId: 'crt_01JDF8R6K9M2N4P6Q8',
    variantId: parsePrefixedId('var', 'var_01JDF8R6K9M2N4P6Q8R0S2T4V9'),
    quantity: 2,
    expiresAt: '2026-11-28T12:15:00.000Z',
    createdAt: '2026-11-28T12:00:00.000Z',
  }),
  customer: CustomerSchema.parse({
    id: parsePrefixedId('cus', 'cus_01JDF8R6K9M2N4P6Q8R0S2T4VA'),
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    fullName: 'Zeynep Karahan',
    email: 'zeynep.karahan@modaateliers.com.tr',
    phone: '+90 532 418 72 91',
    defaultAddress: {
      country: 'TR',
      recipientName: 'Zeynep Karahan',
      phone: '+90 532 418 72 91',
      line1: 'Caferağa Mah. Moda Cad. No: 84 Daire: 5',
      neighborhood: 'Caferağa Mahallesi',
      district: 'Kadıköy',
      city: 'İstanbul',
      postalCode: '34710',
    },
    totalOrdersCount: 4,
    totalSpent: { amount: 785000, currency: 'TRY' },
    createdAt: '2026-01-12T10:20:00.000Z',
  }),
  cart: CartSchema.parse({
    id: 'crt_01JDF8R6K9M2N4P6Q8',
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    currency: 'TRY',
    lines: [
      {
        variantId: parsePrefixedId('var', 'var_01JDF8R6K9M2N4P6Q8R0S2T4V9'),
        productId: parsePrefixedId('prd', 'prd_01JDF8R6K9M2N4P6Q8R0S2T4V8'),
        sku: 'AYV-EH-500',
        productTitle: 'Cunda Tek Bahçe Erken Hasat Soğuk Sıkım Zeytinyağı',
        variantTitle: '500 ml Koyu Cam Şişe',
        quantity: 2,
        unitPrice: { amount: 68000, currency: 'TRY' },
        lineTotal: { amount: 136000, currency: 'TRY' },
        reservationExpiresAt: '2026-11-28T12:15:00.000Z',
      },
    ],
    subtotal: { amount: 136000, currency: 'TRY' },
    vatTotal: { amount: 1360, currency: 'TRY' },
    shippingTotal: { amount: 0, currency: 'TRY' },
    grandTotal: { amount: 137360, currency: 'TRY' },
    updatedAt: '2026-11-28T12:00:00.000Z',
  }),
  order: OrderSchema.parse({
    id: parsePrefixedId('ord', 'ord_01JDF8R6K9M2N4P6Q8R0S2T4VB'),
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    orderNumber: 'AYV-1042',
    customerId: parsePrefixedId('cus', 'cus_01JDF8R6K9M2N4P6Q8R0S2T4VA'),
    customerNameSnapshot: 'Zeynep Karahan',
    customerEmailSnapshot: 'zeynep.karahan@modaateliers.com.tr',
    shippingAddress: {
      country: 'TR',
      recipientName: 'Zeynep Karahan',
      phone: '+90 532 418 72 91',
      line1: 'Caferağa Mah. Moda Cad. No: 84 Daire: 5',
      neighborhood: 'Caferağa Mahallesi',
      district: 'Kadıköy',
      city: 'İstanbul',
      postalCode: '34710',
    },
    status: 'paid',
    lines: [
      {
        variantId: parsePrefixedId('var', 'var_01JDF8R6K9M2N4P6Q8R0S2T4V9'),
        productId: parsePrefixedId('prd', 'prd_01JDF8R6K9M2N4P6Q8R0S2T4V8'),
        sku: 'AYV-EH-500',
        productTitleSnapshot: 'Cunda Tek Bahçe Erken Hasat Soğuk Sıkım Zeytinyağı',
        variantTitleSnapshot: '500 ml Koyu Cam Şişe',
        quantity: 2,
        unitPriceSnapshot: { amount: 68000, currency: 'TRY' },
        vatRatePercent: 1,
        lineSubtotal: { amount: 136000, currency: 'TRY' },
        lineVat: { amount: 1360, currency: 'TRY' },
        lineTotal: { amount: 137360, currency: 'TRY' },
      },
    ],
    subtotal: { amount: 136000, currency: 'TRY' },
    vatTotal: { amount: 1360, currency: 'TRY' },
    shippingTotal: { amount: 0, currency: 'TRY' },
    grandTotal: { amount: 137360, currency: 'TRY' },
    createdAt: '2026-11-27T16:40:00.000Z',
    updatedAt: '2026-11-27T16:41:00.000Z',
  }),
  payment: PaymentSchema.parse({
    id: parsePrefixedId('pay', 'pay_01JDF8R6K9M2N4P6Q8R0S2T4VC'),
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    orderId: parsePrefixedId('ord', 'ord_01JDF8R6K9M2N4P6Q8R0S2T4VB'),
    provider: 'iyzico',
    status: 'captured',
    amount: { amount: 137360, currency: 'TRY' },
    idempotencyKey: 'idem-ayv-1042-pay-01',
    providerReference: 'iyz-trx-99481204',
    createdAt: '2026-11-27T16:41:00.000Z',
  }),
  refund: RefundSchema.parse({
    id: parsePrefixedId('ref', 'ref_01JDF8R6K9M2N4P6Q8R0S2T4VD'),
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    orderId: parsePrefixedId('ord', 'ord_01JDF8R6K9M2N4P6Q8R0S2T4VB'),
    paymentId: parsePrefixedId('pay', 'pay_01JDF8R6K9M2N4P6Q8R0S2T4VC'),
    amount: { amount: 68680, currency: 'TRY' },
    reason: 'damaged_in_transit',
    note: 'Kargo paketinde 1 şişe hasar gördüğü için kısmi iade yapıldı.',
    idempotencyKey: 'idem-ayv-1042-ref-01',
    createdAt: '2026-11-28T09:15:00.000Z',
  }),
  shipment: ShipmentSchema.parse({
    id: parsePrefixedId('shp', 'shp_01JDF8R6K9M2N4P6Q8R0S2T4VE'),
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    orderId: parsePrefixedId('ord', 'ord_01JDF8R6K9M2N4P6Q8R0S2T4VB'),
    carrier: 'yurtici_kargo',
    trackingNumber: 'YK9048271652',
    shippedAt: '2026-11-28T10:00:00.000Z',
  }),
  auditEvent: AuditEventSchema.parse({
    id: parsePrefixedId('evt', 'evt_01JDF8R6K9M2N4P6Q8R0S2T4VF'),
    tenantId: parsePrefixedId('ten', 'ten_01JDF8R6K9M2N4P6Q8R0S2T4V6'),
    actorUserId: parsePrefixedId('usr', 'usr_01JDF8R6K9M2N4P6Q8R0S2T4V7'),
    actorName: 'Sinan Kurtuluş',
    actorRole: 'owner',
    entityType: 'order',
    entityId: 'ord_01JDF8R6K9M2N4P6Q8R0S2T4VB',
    action: 'order.status.transition',
    before: { status: 'pending' },
    after: { status: 'paid' },
    createdAt: '2026-11-27T16:41:00.000Z',
  }),
};
