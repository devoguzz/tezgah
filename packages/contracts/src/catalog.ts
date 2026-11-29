import { z } from 'zod';
import {
  AddressSchema,
  AdminInventoryItemSchema,
  AdminOrderDetailSchema,
  AdminProductListItemSchema,
  AdminStockReservationItemSchema,
  AuditEventSchema,
  AuthSessionSchema,
  CarrierCodeSchema,
  CartSchema,
  CategorySchema,
  CustomerSchema,
  DashboardPeriodSchema,
  DashboardSummarySchema,
  DemoAccountItemSchema,
  MembershipSchema,
  OrderSchema,
  OrderStatusSchema,
  PaymentProviderSchema,
  PaymentSchema,
  ProductImageSchema,
  ProductOptionSchema,
  ProductSchema,
  ProductStatusSchema,
  RefundReasonSchema,
  RefundSchema,
  ShipmentSchema,
  TenantSchema,
  TenantThemeConfigSchema,
  TenantVatSettingsSchema,
} from './domain';
import {
  CustomerIdSchema,
  OrderIdSchema,
  PaymentIdSchema,
  ProductIdSchema,
  TenantIdSchema,
  VariantIdSchema,
} from './ids';
import { MoneySchema } from './money';
import { CursorPaginationQuerySchema, createCursorPageSchema } from './pagination';
import { ProblemDetailsSchema } from './problem';

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export interface EndpointDefinition<
  TParams extends z.ZodType = z.ZodType,
  TQuery extends z.ZodType = z.ZodType,
  TBody extends z.ZodType = z.ZodType,
  TResponse extends z.ZodType = z.ZodType,
> {
  id: string;
  group: 'auth' | 'admin' | 'storefront';
  method: HttpMethod;
  path: string;
  summary: string;
  requiresIdempotencyKey: boolean;
  requiresSessionCookie?: boolean;
  params?: TParams;
  query?: TQuery;
  body?: TBody;
  response: TResponse;
  responseStatus: 200 | 201;
  errorStatuses: readonly (400 | 401 | 403 | 404 | 409 | 422 | 500)[];
}

/* Auth Request & Response Schemas */
export const AuthLoginBodySchema = z.object({
  email: z.email(),
  password: z.string().min(4).max(128),
});
export type AuthLoginBody = z.infer<typeof AuthLoginBodySchema>;

export const AuthSwitchTenantBodySchema = z.object({
  tenantId: TenantIdSchema,
});
export type AuthSwitchTenantBody = z.infer<typeof AuthSwitchTenantBodySchema>;

export const AuthLogoutResponseSchema = z.object({
  ok: z.boolean(),
});
export type AuthLogoutResponse = z.infer<typeof AuthLogoutResponseSchema>;

export const DemoAccountsResponseSchema = z.object({
  items: z.array(DemoAccountItemSchema),
});
export type DemoAccountsResponse = z.infer<typeof DemoAccountsResponseSchema>;

/* Admin Request & Response Schemas */
export const DashboardQuerySchema = z.object({
  period: DashboardPeriodSchema.default('30d'),
});
export type DashboardQuery = z.infer<typeof DashboardQuerySchema>;

export const OrderTransitionBodySchema = z.object({
  toStatus: OrderStatusSchema,
  carrier: CarrierCodeSchema.optional(),
  trackingNumber: z.string().min(6).max(40).optional(),
  note: z.string().max(400).optional(),
});
export type OrderTransitionBody = z.infer<typeof OrderTransitionBodySchema>;

export const BulkOrderTransitionBodySchema = z.object({
  orderIds: z.array(OrderIdSchema).min(1).max(100),
  toStatus: OrderStatusSchema,
});
export type BulkOrderTransitionBody = z.infer<typeof BulkOrderTransitionBodySchema>;

export const BulkOrderTransitionResponseSchema = z.object({
  toStatus: OrderStatusSchema,
  processedIds: z.array(OrderIdSchema),
  skipped: z.array(
    z.object({
      orderId: OrderIdSchema,
      orderNumber: z.string(),
      fromStatus: OrderStatusSchema,
      reason: z.string(),
    }),
  ),
});
export type BulkOrderTransitionResponse = z.infer<typeof BulkOrderTransitionResponseSchema>;

export const VariantPriceUpdateBodySchema = z.object({
  price: MoneySchema,
  compareAtPrice: MoneySchema.optional(),
});
export type VariantPriceUpdateBody = z.infer<typeof VariantPriceUpdateBodySchema>;

export const UpsertVariantInputSchema = z.object({
  id: VariantIdSchema.optional(),
  sku: z.string().trim().min(3).max(48),
  title: z.string().trim().min(1).max(120),
  optionValues: z.record(z.string(), z.string()).optional(),
  price: MoneySchema,
  compareAtPrice: MoneySchema.optional(),
  weightGrams: z.number().int().min(1).max(250000),
  barcode: z.string().regex(/^[0-9]{8,14}$/, 'Barcode must be 8-14 digits (EAN/GTIN)'),
});
export type UpsertVariantInput = z.infer<typeof UpsertVariantInputSchema>;

export const UpsertProductBodySchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  description: z.string().trim().min(10).max(2000),
  categoryId: z.string().min(2),
  status: ProductStatusSchema,
  vatRatePercent: z.number().min(0).max(100).default(20),
  originRegion: z.string().trim().min(2).max(100).default('Anadolu / Türkiye'),
  images: z.array(ProductImageSchema).default([]),
  options: z.array(ProductOptionSchema).default([]),
  variants: z.array(UpsertVariantInputSchema).min(1),
});
export type UpsertProductBody = z.infer<typeof UpsertProductBodySchema>;

export const CheckProductSlugQuerySchema = z.object({
  slug: z.string().trim().min(1),
  excludeProductId: ProductIdSchema.optional(),
});
export type CheckProductSlugQuery = z.infer<typeof CheckProductSlugQuerySchema>;

export const CheckProductSlugResponseSchema = z.object({
  slug: z.string(),
  available: z.boolean(),
});
export type CheckProductSlugResponse = z.infer<typeof CheckProductSlugResponseSchema>;

export const BulkProductStatusBodySchema = z.object({
  productIds: z.array(ProductIdSchema).min(1).max(100),
  status: z.enum(['active', 'archived']),
});
export type BulkProductStatusBody = z.infer<typeof BulkProductStatusBodySchema>;

export const BulkProductStatusResponseSchema = z.object({
  status: z.enum(['active', 'archived']),
  updatedIds: z.array(ProductIdSchema),
});
export type BulkProductStatusResponse = z.infer<typeof BulkProductStatusResponseSchema>;

export const DeleteProductResponseSchema = z.object({
  deletedId: ProductIdSchema,
});
export type DeleteProductResponse = z.infer<typeof DeleteProductResponseSchema>;

export const InventoryAdjustmentModeSchema = z.enum(['increase', 'decrease', 'set']);
export type InventoryAdjustmentMode = z.infer<typeof InventoryAdjustmentModeSchema>;

export const InventoryAdjustmentReasonCodeSchema = z.enum([
  'recount',
  'damage',
  'return',
  'restock',
]);
export type InventoryAdjustmentReasonCode = z.infer<typeof InventoryAdjustmentReasonCodeSchema>;

export const InventoryAdjustBodySchema = z.object({
  variantId: VariantIdSchema,
  deltaOnHand: z.number().int().optional(),
  mode: InventoryAdjustmentModeSchema.optional(),
  quantity: z.number().int().min(0).optional(),
  reasonCode: InventoryAdjustmentReasonCodeSchema.optional(),
  reason: z.string().min(3).max(200),
});
export type InventoryAdjustBody = z.infer<typeof InventoryAdjustBodySchema>;

export const UpdateInventoryThresholdBodySchema = z.object({
  lowStockThreshold: z.number().int().min(0).max(100000),
});
export type UpdateInventoryThresholdBody = z.infer<typeof UpdateInventoryThresholdBodySchema>;

export const CreateRefundBodySchema = z.object({
  orderId: OrderIdSchema,
  paymentId: PaymentIdSchema,
  amount: MoneySchema,
  reason: RefundReasonSchema,
  note: z.string().max(400).optional(),
});
export type CreateRefundBody = z.infer<typeof CreateRefundBodySchema>;

export const UpdateTenantSettingsBodySchema = z.object({
  name: z.string().min(2).max(120).optional(),
  theme: TenantThemeConfigSchema.optional(),
  vatSettings: TenantVatSettingsSchema.optional(),
});
export type UpdateTenantSettingsBody = z.infer<typeof UpdateTenantSettingsBodySchema>;

/* Storefront Request & Response Schemas */
export const StorefrontCartAddItemBodySchema = z.object({
  cartId: z.string().min(4).optional(),
  variantId: VariantIdSchema,
  quantity: z.number().int().min(1).max(99),
});
export type StorefrontCartAddItemBody = z.infer<typeof StorefrontCartAddItemBodySchema>;

export const StorefrontCreateOrderBodySchema = z.object({
  cartId: z.string().min(4),
  customerFullName: z.string().min(2).max(120),
  customerEmail: z.email(),
  customerPhone: z.string().min(7).max(24),
  shippingAddress: AddressSchema,
  note: z.string().max(400).optional(),
});
export type StorefrontCreateOrderBody = z.infer<typeof StorefrontCreateOrderBodySchema>;

export const StorefrontInitiatePaymentBodySchema = z.object({
  orderId: OrderIdSchema,
  provider: PaymentProviderSchema,
});
export type StorefrontInitiatePaymentBody = z.infer<typeof StorefrontInitiatePaymentBodySchema>;

export const StorefrontOrderTrackResponseSchema = z.object({
  order: OrderSchema,
  shipment: ShipmentSchema.nullable(),
});
export type StorefrontOrderTrackResponse = z.infer<typeof StorefrontOrderTrackResponseSchema>;

export const API_CATALOG = {
  // =========================================================================
  // AUTH & SESSION ENDPOINTS (/api/auth/...)
  // =========================================================================
  authLogin: {
    id: 'authLogin',
    group: 'auth',
    method: 'POST',
    path: '/api/auth/login',
    summary: 'Authenticate user and issue tezgah_session cookie with active tenant membership',
    requiresIdempotencyKey: false,
    body: AuthLoginBodySchema,
    response: AuthSessionSchema,
    responseStatus: 200,
    errorStatuses: [401, 422, 500],
  },
  authLogout: {
    id: 'authLogout',
    group: 'auth',
    method: 'POST',
    path: '/api/auth/logout',
    summary: 'Invalidate current session and clear tezgah_session cookie',
    requiresIdempotencyKey: false,
    response: AuthLogoutResponseSchema,
    responseStatus: 200,
    errorStatuses: [500],
  },
  authGetSession: {
    id: 'authGetSession',
    group: 'auth',
    method: 'GET',
    path: '/api/auth/session',
    summary: 'Resolve current authenticated user, active tenant, and role from session cookie',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    response: AuthSessionSchema,
    responseStatus: 200,
    errorStatuses: [401, 500],
  },
  authSwitchTenant: {
    id: 'authSwitchTenant',
    group: 'auth',
    method: 'POST',
    path: '/api/auth/switch-tenant',
    summary:
      'Switch active tenant in session (permitted only to tenants where user has membership)',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    body: AuthSwitchTenantBodySchema,
    response: AuthSessionSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 422, 500],
  },
  authListDemoAccounts: {
    id: 'authListDemoAccounts',
    group: 'auth',
    method: 'GET',
    path: '/api/auth/demo-accounts',
    summary: 'List demo accounts across all 3 tenants (owner, admin, staff) for quick login',
    requiresIdempotencyKey: false,
    response: DemoAccountsResponseSchema,
    responseStatus: 200,
    errorStatuses: [500],
  },

  // =========================================================================
  // ADMIN ENDPOINTS (/api/admin/... — tenant & role derived strictly from session)
  // =========================================================================
  adminDashboardSummary: {
    id: 'adminDashboardSummary',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/dashboard',
    summary: 'Get tenant operations dashboard summary and period comparisons',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    query: DashboardQuerySchema,
    response: DashboardSummarySchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 500],
  },
  adminListOrders: {
    id: 'adminListOrders',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/orders',
    summary: 'List tenant orders with cursor pagination, status filter, date range, and search',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    query: CursorPaginationQuerySchema,
    response: createCursorPageSchema(OrderSchema),
    responseStatus: 200,
    errorStatuses: [401, 403, 422, 500],
  },
  adminGetOrder: {
    id: 'adminGetOrder',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/orders/:orderId',
    summary:
      'Get order details with payments, refunds, shipments, and audit events (tenant-isolated)',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    params: z.object({ orderId: OrderIdSchema }),
    response: AdminOrderDetailSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 500],
  },
  adminTransitionOrder: {
    id: 'adminTransitionOrder',
    group: 'admin',
    method: 'POST',
    path: '/api/admin/orders/:orderId/transition',
    summary: 'Transition an order to its next state in the order state machine',
    requiresIdempotencyKey: true,
    requiresSessionCookie: true,
    params: z.object({ orderId: OrderIdSchema }),
    body: OrderTransitionBodySchema,
    response: AdminOrderDetailSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 409, 422, 500],
  },
  adminBulkTransitionOrders: {
    id: 'adminBulkTransitionOrders',
    group: 'admin',
    method: 'POST',
    path: '/api/admin/orders/bulk-transition',
    summary: 'Bulk transition selected orders that satisfy the order state machine rules',
    requiresIdempotencyKey: true,
    requiresSessionCookie: true,
    body: BulkOrderTransitionBodySchema,
    response: BulkOrderTransitionResponseSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 422, 500],
  },
  adminListCategories: {
    id: 'adminListCategories',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/categories',
    summary: 'List product categories for the active tenant',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    response: z.object({ items: z.array(CategorySchema) }),
    responseStatus: 200,
    errorStatuses: [401, 403, 500],
  },
  adminCheckProductSlug: {
    id: 'adminCheckProductSlug',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/products/check-slug',
    summary: 'Check whether a product URL slug is unique within the active tenant',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    query: CheckProductSlugQuerySchema,
    response: CheckProductSlugResponseSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 422, 500],
  },
  adminListProducts: {
    id: 'adminListProducts',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/products',
    summary: 'List tenant products and variants with cursor pagination, filters, and stock status',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    query: CursorPaginationQuerySchema,
    response: createCursorPageSchema(AdminProductListItemSchema),
    responseStatus: 200,
    errorStatuses: [401, 403, 422, 500],
  },
  adminCreateProduct: {
    id: 'adminCreateProduct',
    group: 'admin',
    method: 'POST',
    path: '/api/admin/products',
    summary: 'Create a new tenant product with options, variants, and initial inventory levels',
    requiresIdempotencyKey: true,
    requiresSessionCookie: true,
    body: UpsertProductBodySchema,
    response: AdminProductListItemSchema,
    responseStatus: 201,
    errorStatuses: [401, 403, 409, 422, 500],
  },
  adminBulkUpdateProductStatus: {
    id: 'adminBulkUpdateProductStatus',
    group: 'admin',
    method: 'POST',
    path: '/api/admin/products/bulk-status',
    summary: 'Archive or activate selected tenant products in bulk',
    requiresIdempotencyKey: true,
    requiresSessionCookie: true,
    body: BulkProductStatusBodySchema,
    response: BulkProductStatusResponseSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 422, 500],
  },
  adminGetProduct: {
    id: 'adminGetProduct',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/products/:productId',
    summary: 'Get single product details by product ID (tenant-isolated)',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    params: z.object({ productId: ProductIdSchema }),
    response: ProductSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 500],
  },
  adminUpdateProduct: {
    id: 'adminUpdateProduct',
    group: 'admin',
    method: 'PUT',
    path: '/api/admin/products/:productId',
    summary:
      'Update product details and variants (enforces slug/SKU uniqueness and staff price immutability)',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    params: z.object({ productId: ProductIdSchema }),
    body: UpsertProductBodySchema,
    response: AdminProductListItemSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 409, 422, 500],
  },
  adminDeleteProduct: {
    id: 'adminDeleteProduct',
    group: 'admin',
    method: 'DELETE',
    path: '/api/admin/products/:productId',
    summary: 'Delete a tenant product and its inventory levels (restricted to owner role)',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    params: z.object({ productId: ProductIdSchema }),
    response: DeleteProductResponseSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 500],
  },
  adminUpdateVariantPrice: {
    id: 'adminUpdateVariantPrice',
    group: 'admin',
    method: 'PATCH',
    path: '/api/admin/products/:productId/variants/:variantId/price',
    summary: 'Update variant price (restricted to owner and admin roles; staff receives 403)',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    params: z.object({ productId: ProductIdSchema, variantId: VariantIdSchema }),
    body: VariantPriceUpdateBodySchema,
    response: ProductSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 422, 500],
  },
  adminListInventory: {
    id: 'adminListInventory',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/inventory',
    summary: 'List inventory levels (onHand, reserved, available) for tenant variants',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    query: CursorPaginationQuerySchema,
    response: createCursorPageSchema(AdminInventoryItemSchema),
    responseStatus: 200,
    errorStatuses: [401, 403, 422, 500],
  },
  adminAdjustInventory: {
    id: 'adminAdjustInventory',
    group: 'admin',
    method: 'POST',
    path: '/api/admin/inventory/adjust',
    summary: 'Adjust on-hand inventory quantity and record audit event',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    body: InventoryAdjustBodySchema,
    response: AdminInventoryItemSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 422, 500],
  },
  adminUpdateInventoryThreshold: {
    id: 'adminUpdateInventoryThreshold',
    group: 'admin',
    method: 'PATCH',
    path: '/api/admin/inventory/:variantId/threshold',
    summary: 'Update low-stock threshold for a variant and record audit event',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    params: z.object({ variantId: VariantIdSchema }),
    body: UpdateInventoryThresholdBodySchema,
    response: AdminInventoryItemSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 422, 500],
  },
  adminListStockReservations: {
    id: 'adminListStockReservations',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/inventory/reservations',
    summary: 'List active cart stock reservations with variant details and expiration timestamps',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    response: z.object({ items: z.array(AdminStockReservationItemSchema) }),
    responseStatus: 200,
    errorStatuses: [401, 403, 500],
  },
  adminListCustomers: {
    id: 'adminListCustomers',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/customers',
    summary: 'List tenant customers with cursor pagination and search',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    query: CursorPaginationQuerySchema,
    response: createCursorPageSchema(CustomerSchema),
    responseStatus: 200,
    errorStatuses: [401, 403, 422, 500],
  },
  adminGetCustomer: {
    id: 'adminGetCustomer',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/customers/:customerId',
    summary: 'Get customer details by ID (tenant-isolated)',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    params: z.object({ customerId: CustomerIdSchema }),
    response: CustomerSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 500],
  },
  adminListPayments: {
    id: 'adminListPayments',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/payments',
    summary: 'List tenant payments with cursor pagination',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    query: CursorPaginationQuerySchema,
    response: createCursorPageSchema(PaymentSchema),
    responseStatus: 200,
    errorStatuses: [401, 403, 422, 500],
  },
  adminListRefunds: {
    id: 'adminListRefunds',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/refunds',
    summary: 'List tenant refunds with cursor pagination',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    query: CursorPaginationQuerySchema,
    response: createCursorPageSchema(RefundSchema),
    responseStatus: 200,
    errorStatuses: [401, 403, 422, 500],
  },
  adminCreateRefund: {
    id: 'adminCreateRefund',
    group: 'admin',
    method: 'POST',
    path: '/api/admin/refunds',
    summary: 'Create an order refund (requires Idempotency-Key header)',
    requiresIdempotencyKey: true,
    requiresSessionCookie: true,
    body: CreateRefundBodySchema,
    response: RefundSchema,
    responseStatus: 201,
    errorStatuses: [400, 401, 403, 404, 409, 422, 500],
  },
  adminListTeam: {
    id: 'adminListTeam',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/team',
    summary: 'List tenant team memberships and roles',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    response: z.object({ items: z.array(MembershipSchema) }),
    responseStatus: 200,
    errorStatuses: [401, 403, 500],
  },
  adminGetSettings: {
    id: 'adminGetSettings',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/settings',
    summary: 'Get tenant configuration, theme, and VAT settings',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    response: TenantSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 404, 500],
  },
  adminUpdateSettings: {
    id: 'adminUpdateSettings',
    group: 'admin',
    method: 'PATCH',
    path: '/api/admin/settings',
    summary: 'Update tenant configuration (owner only)',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    body: UpdateTenantSettingsBodySchema,
    response: TenantSchema,
    responseStatus: 200,
    errorStatuses: [401, 403, 422, 500],
  },
  adminListAuditEvents: {
    id: 'adminListAuditEvents',
    group: 'admin',
    method: 'GET',
    path: '/api/admin/audit',
    summary: 'List tenant audit log events with cursor pagination',
    requiresIdempotencyKey: false,
    requiresSessionCookie: true,
    query: CursorPaginationQuerySchema,
    response: createCursorPageSchema(AuditEventSchema),
    responseStatus: 200,
    errorStatuses: [401, 403, 422, 500],
  },

  // =========================================================================
  // STOREFRONT ENDPOINTS (/api/store/:tenantSlug/...)
  // =========================================================================
  storefrontGetCatalog: {
    id: 'storefrontGetCatalog',
    group: 'storefront',
    method: 'GET',
    path: '/api/store/:tenantSlug/catalog',
    summary: 'Get storefront tenant info, categories, and paginated active products',
    requiresIdempotencyKey: false,
    params: z.object({ tenantSlug: z.string().min(2) }),
    query: CursorPaginationQuerySchema,
    response: z.object({
      tenant: TenantSchema,
      categories: z.array(CategorySchema),
      products: createCursorPageSchema(ProductSchema),
    }),
    responseStatus: 200,
    errorStatuses: [404, 422, 500],
  },
  storefrontGetProduct: {
    id: 'storefrontGetProduct',
    group: 'storefront',
    method: 'GET',
    path: '/api/store/:tenantSlug/products/:productSlug',
    summary: 'Get storefront product details and live variant availability by slug',
    requiresIdempotencyKey: false,
    params: z.object({ tenantSlug: z.string().min(2), productSlug: z.string().min(2) }),
    response: z.object({
      product: ProductSchema,
      availability: z.record(z.string(), z.number().int().min(0)),
    }),
    responseStatus: 200,
    errorStatuses: [404, 500],
  },
  storefrontAddCartItem: {
    id: 'storefrontAddCartItem',
    group: 'storefront',
    method: 'POST',
    path: '/api/store/:tenantSlug/cart/items',
    summary: 'Reserve stock with timed reservation (expiresAt) and add item to storefront cart',
    requiresIdempotencyKey: false,
    params: z.object({ tenantSlug: z.string().min(2) }),
    body: StorefrontCartAddItemBodySchema,
    response: CartSchema,
    responseStatus: 200,
    errorStatuses: [404, 409, 422, 500],
  },
  storefrontCreateOrder: {
    id: 'storefrontCreateOrder',
    group: 'storefront',
    method: 'POST',
    path: '/api/store/:tenantSlug/orders',
    summary: 'Create a customer order from cart (requires Idempotency-Key header)',
    requiresIdempotencyKey: true,
    params: z.object({ tenantSlug: z.string().min(2) }),
    body: StorefrontCreateOrderBodySchema,
    response: OrderSchema,
    responseStatus: 201,
    errorStatuses: [400, 404, 409, 422, 500],
  },
  storefrontInitiatePayment: {
    id: 'storefrontInitiatePayment',
    group: 'storefront',
    method: 'POST',
    path: '/api/store/:tenantSlug/payments',
    summary: 'Initiate and capture order payment (requires Idempotency-Key header)',
    requiresIdempotencyKey: true,
    params: z.object({ tenantSlug: z.string().min(2) }),
    body: StorefrontInitiatePaymentBodySchema,
    response: PaymentSchema,
    responseStatus: 201,
    errorStatuses: [400, 404, 409, 422, 500],
  },
  storefrontTrackOrder: {
    id: 'storefrontTrackOrder',
    group: 'storefront',
    method: 'GET',
    path: '/api/store/:tenantSlug/orders/:orderId',
    summary: 'Track order status and shipment details on the storefront',
    requiresIdempotencyKey: false,
    params: z.object({ tenantSlug: z.string().min(2), orderId: OrderIdSchema }),
    response: StorefrontOrderTrackResponseSchema,
    responseStatus: 200,
    errorStatuses: [404, 500],
  },
} as const satisfies Record<string, EndpointDefinition>;

export type ApiCatalogKey = keyof typeof API_CATALOG;

export interface OpenApiDocument {
  openapi: string;
  info: {
    title: string;
    version: string;
    description: string;
  };
  servers: Array<{ url: string; description: string }>;
  tags: Array<{ name: string; description: string }>;
  paths: Record<string, Record<string, unknown>>;
  components: Record<string, unknown>;
}

/**
 * Generates an OpenAPI 3.1.0 specification object directly from API_CATALOG.
 */
export function buildOpenApiDocument(): OpenApiDocument {
  const paths: Record<string, Record<string, unknown>> = {};

  for (const endpoint of Object.values(API_CATALOG) as EndpointDefinition[]) {
    const openApiPath = endpoint.path.replace(/:([a-zA-Z0-9_]+)/g, '{$1}');
    if (!paths[openApiPath]) {
      paths[openApiPath] = {};
    }

    const parameters: Array<Record<string, unknown>> = [];
    const pathParamMatches = [...endpoint.path.matchAll(/:([a-zA-Z0-9_]+)/g)];
    for (const match of pathParamMatches) {
      parameters.push({
        name: match[1],
        in: 'path',
        required: true,
        schema: { type: 'string' },
      });
    }

    if (endpoint.requiresIdempotencyKey) {
      parameters.push({
        name: 'Idempotency-Key',
        in: 'header',
        required: true,
        description: 'Unique client idempotency key to prevent duplicate write operations',
        schema: { type: 'string', minLength: 8, maxLength: 128 },
      });
    }

    const responses: Record<string, unknown> = {
      [String(endpoint.responseStatus)]: {
        description: endpoint.summary,
        content: {
          'application/json': {
            schema: { type: 'object' },
          },
        },
      },
    };

    for (const status of endpoint.errorStatuses) {
      responses[String(status)] = {
        description: `HTTP ${status} Problem Details (RFC 9457)`,
        content: {
          'application/problem+json': {
            schema: { $ref: '#/components/schemas/ProblemDetails' },
          },
        },
      };
    }

    const operation: Record<string, unknown> = {
      operationId: endpoint.id,
      tags: [endpoint.group],
      summary: endpoint.summary,
      parameters,
      responses,
      ...(endpoint.requiresSessionCookie ? { security: [{ cookieAuth: [] }] } : {}),
      ...(endpoint.body
        ? {
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  schema: { type: 'object' },
                },
              },
            },
          }
        : {}),
    };

    paths[openApiPath][endpoint.method.toLowerCase()] = operation;
  }

  return {
    openapi: '3.1.0',
    info: {
      title: 'Tezgah Multi-Tenant Commerce API',
      version: '0.3.0',
      description: `Single-source-of-truth OpenAPI 3.1 contract generated from @tezgah/contracts Zod catalog (error schema: ${ProblemDetailsSchema.description ?? 'RFC9457'}).`,
    },
    servers: [{ url: 'https://api.tezgah.app', description: 'Production & MSW Contract Base' }],
    tags: [
      {
        name: 'auth',
        description: 'Session Cookie Authentication & Tenant Switching (/api/auth/...)',
      },
      { name: 'admin', description: 'Tenant Admin Operations API (/api/admin/...)' },
      { name: 'storefront', description: 'Customer Storefront API (/api/store/:tenantSlug/...)' },
    ],
    paths,
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'tezgah_session',
          description: 'Session token resolving active user and tenant membership on server',
        },
      },
      schemas: {
        Money: {
          type: 'object',
          required: ['amount', 'currency'],
          properties: {
            amount: {
              type: 'integer',
              description: 'Integer amount in minor units (kuruş / cents)',
            },
            currency: { type: 'string', enum: ['TRY', 'EUR', 'USD'] },
          },
        },
        ProblemDetails: {
          type: 'object',
          required: ['type', 'title', 'status', 'detail', 'instance'],
          properties: {
            type: { type: 'string' },
            title: { type: 'string' },
            status: { type: 'integer' },
            detail: { type: 'string' },
            instance: { type: 'string' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                required: ['field', 'message'],
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                  code: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
  };
}
