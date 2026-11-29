import { describe, expect, it } from 'vitest';
import {
  API_CATALOG,
  AddressSchema,
  AuditEventIdSchema,
  AuditEventSchema,
  CartSchema,
  CategorySchema,
  CurrencyCodeSchema,
  CurrencyMismatchError,
  CursorPaginationQuerySchema,
  CustomerIdSchema,
  CustomerSchema,
  DOMAIN_EXAMPLES,
  DashboardSummarySchema,
  ID_PREFIXES,
  InvalidOrderTransitionError,
  InventoryLevelSchema,
  IsoUtcTimestampSchema,
  MembershipSchema,
  MoneySchema,
  ORDER_STATUS_TRANSITIONS,
  OrderIdSchema,
  OrderSchema,
  OrderStatusSchema,
  PaymentIdSchema,
  PaymentSchema,
  ProblemDetailsSchema,
  ProductIdSchema,
  ProductSchema,
  RefundIdSchema,
  RefundSchema,
  ShipmentIdSchema,
  ShipmentSchema,
  StockReservationSchema,
  TenantIdSchema,
  TenantSchema,
  UserIdSchema,
  UserSchema,
  VariantIdSchema,
  VariantSchema,
  addMoney,
  applyDiscountMoney,
  applyVatMoney,
  assertOrderTransition,
  assertSameCurrency,
  buildOpenApiDocument,
  can,
  canTransition,
  computeProductStockStatus,
  computeVariantStockStatus,
  createCursorPageSchema,
  createMoney,
  createPrefixedUlid,
  createProblemDetails,
  formatTimestampForLocale,
  multiplyMoney,
  paginateWithCursor,
  parsePrefixedId,
  percentageMoney,
  roundMinorUnit,
  subtractMoney,
  sumMoney,
  toIsoUtcString,
  zodIssuesToProblemDetails,
  type OrderStatus,
  type ProductId,
  type TenantId,
} from './index';

describe('@tezgah/contracts', () => {
  describe('A.1 Branded ULID Identifiers', () => {
    it('generates and validates prefixed ULIDs for all 10 domain entity types', () => {
      let seed = 1;
      const deterministicRandom = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      for (const prefix of ID_PREFIXES) {
        const id = createPrefixedUlid(prefix, {
          timestampMs: 1764320000000,
          random: deterministicRandom,
        });
        expect(id.startsWith(`${prefix}_`)).toBe(true);
        expect(id.length).toBe(30);
        expect(parsePrefixedId(prefix, id)).toBe(id);
      }
    });

    it('rejects malformed ULIDs or mismatched prefixes at runtime and compile time', () => {
      const tenId: TenantId = createPrefixedUlid('ten', { timestampMs: 1764320000000 });
      const prdId: ProductId = createPrefixedUlid('prd', { timestampMs: 1764320000000 });

      expect(TenantIdSchema.safeParse(tenId).success).toBe(true);
      expect(TenantIdSchema.safeParse(prdId).success).toBe(false);
      expect(ProductIdSchema.safeParse(tenId).success).toBe(false);
      expect(UserIdSchema.safeParse('usr_TOO_SHORT').success).toBe(false);
      expect(VariantIdSchema.safeParse('var_01JDF8R6K9M2N4P6Q8R0S2T4OI').success).toBe(false); // O and I excluded in Crockford Base32
      expect(OrderIdSchema.safeParse('cus_01JDF8R6K9M2N4P6Q8R0S2T4V6').success).toBe(false);
      expect(CustomerIdSchema.safeParse('ord_01JDF8R6K9M2N4P6Q8R0S2T4V6').success).toBe(false);
      expect(PaymentIdSchema.safeParse('ref_01JDF8R6K9M2N4P6Q8R0S2T4V6').success).toBe(false);
      expect(RefundIdSchema.safeParse('pay_01JDF8R6K9M2N4P6Q8R0S2T4V6').success).toBe(false);
      expect(ShipmentIdSchema.safeParse('evt_01JDF8R6K9M2N4P6Q8R0S2T4V6').success).toBe(false);
      expect(AuditEventIdSchema.safeParse('shp_01JDF8R6K9M2N4P6Q8R0S2T4V6').success).toBe(false);

      // Compile-time branded type check: TenantId cannot be assigned to ProductId
      // @ts-expect-error TenantId is branded and incompatible with ProductId
      const _wrongAssignment: ProductId = tenId;
      expect(_wrongAssignment).toBeDefined();
    });
  });

  describe('A.2 Money (Integer Minor Units) & Financial Helpers', () => {
    it('rejects floating point amounts and validates integer minor units', () => {
      expect(MoneySchema.safeParse({ amount: 145000, currency: 'TRY' }).success).toBe(true);
      expect(MoneySchema.safeParse({ amount: 1450.5, currency: 'TRY' }).success).toBe(false);
      expect(CurrencyCodeSchema.safeParse('GBP').success).toBe(false);
      expect(() => createMoney(19.99, 'EUR')).toThrow(TypeError);
      expect(createMoney(1999, 'EUR')).toEqual({ amount: 1999, currency: 'EUR' });
    });

    it('adds, subtracts, sums, multiplies, and calculates VAT/discounts with half-up rounding', () => {
      const a = createMoney(68000, 'TRY');
      const b = createMoney(32000, 'TRY');

      expect(addMoney(a, b)).toEqual({ amount: 100000, currency: 'TRY' });
      expect(subtractMoney(a, b)).toEqual({ amount: 36000, currency: 'TRY' });
      expect(sumMoney([a, b], 'TRY')).toEqual({ amount: 100000, currency: 'TRY' });
      expect(sumMoney([], 'EUR')).toEqual({ amount: 0, currency: 'EUR' });
      expect(multiplyMoney(a, 3)).toEqual({ amount: 204000, currency: 'TRY' });

      expect(() => multiplyMoney(a, -1)).toThrow(RangeError);
      expect(() => multiplyMoney(a, 1.5)).toThrow(RangeError);
      expect(() => percentageMoney(a, -5)).toThrow(RangeError);

      expect(roundMinorUnit(10.5)).toBe(11);
      expect(roundMinorUnit(-10.5)).toBe(-11);

      const discounted = applyDiscountMoney(createMoney(100000, 'TRY'), 15);
      expect(discounted.discount).toEqual({ amount: 15000, currency: 'TRY' });
      expect(discounted.net).toEqual({ amount: 85000, currency: 'TRY' });

      const withVat = applyVatMoney(createMoney(100000, 'TRY'), 20);
      expect(withVat.vat).toEqual({ amount: 20000, currency: 'TRY' });
      expect(withVat.gross).toEqual({ amount: 120000, currency: 'TRY' });
    });

    it('throws CurrencyMismatchError when combining different currencies', () => {
      const tryMoney = createMoney(10000, 'TRY');
      const eurMoney = createMoney(1000, 'EUR');
      expect(() => assertSameCurrency(tryMoney, eurMoney)).toThrow(CurrencyMismatchError);
      expect(() => addMoney(tryMoney, eurMoney)).toThrow(CurrencyMismatchError);
      expect(() => subtractMoney(tryMoney, eurMoney)).toThrow(CurrencyMismatchError);
    });
  });

  describe('A.3 Time, A.4 Cursor Pagination & A.5 RFC 9457 Problem Details', () => {
    it('validates ISO 8601 UTC timestamps and formats for tr/en locales', () => {
      const iso = toIsoUtcString(Date.UTC(2026, 10, 28, 9, 30, 0));
      expect(iso).toBe('2026-11-28T09:30:00.000Z');
      expect(IsoUtcTimestampSchema.safeParse('2026-11-28 09:30:00').success).toBe(false);

      const trFormatted = formatTimestampForLocale(iso, 'tr', 'Europe/Istanbul');
      const enFormatted = formatTimestampForLocale(iso, 'en', 'UTC');
      expect(trFormatted.length).toBeGreaterThan(5);
      expect(enFormatted.length).toBeGreaterThan(5);
    });

    it('paginates deterministically with cursor without skipping or duplicating items', () => {
      const items = Array.from({ length: 7 }, (_, i) => ({ id: `item-${i + 1}`, val: i + 1 }));
      const page1 = paginateWithCursor(items, { limit: 3 });
      expect(page1.items.map((x) => x.id)).toEqual(['item-1', 'item-2', 'item-3']);
      expect(page1.hasMore).toBe(true);
      expect(page1.nextCursor).toBe('item-3');

      const page2 = paginateWithCursor(items, { cursor: page1.nextCursor ?? undefined, limit: 3 });
      expect(page2.items.map((x) => x.id)).toEqual(['item-4', 'item-5', 'item-6']);
      expect(page2.hasMore).toBe(true);

      const page3 = paginateWithCursor(items, { cursor: page2.nextCursor ?? undefined, limit: 3 });
      expect(page3.items.map((x) => x.id)).toEqual(['item-7']);
      expect(page3.hasMore).toBe(false);
      expect(page3.nextCursor).toBeNull();

      const unknownCursorPage = paginateWithCursor(items, { cursor: 'non-existent', limit: 3 });
      expect(unknownCursorPage.items).toEqual([]);
      expect(unknownCursorPage.hasMore).toBe(false);

      const queryParsed = CursorPaginationQuerySchema.parse({ limit: '15' });
      expect(queryParsed.limit).toBe(15);
      expect(queryParsed.sortDir).toBe('desc');

      const PageSchema = createCursorPageSchema(OrderStatusSchema);
      expect(
        PageSchema.safeParse({ items: ['paid'], nextCursor: null, hasMore: false }).success,
      ).toBe(true);
    });

    it('creates RFC 9457 Problem Details and converts Zod issues into 422 Problem Details', () => {
      const notFound = createProblemDetails({
        title: 'Resource Not Found',
        status: 404,
        detail: 'Order was not found for this tenant.',
        instance: '/api/admin/orders/ord_123',
      });
      expect(ProblemDetailsSchema.parse(notFound).status).toBe(404);

      const invalidParse = MoneySchema.safeParse({ amount: 12.34, currency: 'TRY' });
      expect(invalidParse.success).toBe(false);
      if (!invalidParse.success) {
        const problem = zodIssuesToProblemDetails(invalidParse.error.issues, '/api/admin/products');
        expect(problem.status).toBe(422);
        expect(problem.errors?.[0]?.field).toBe('amount');
      }
    });
  });

  describe('B. Domain Models, RBAC Permissions & Order State Machine', () => {
    it('validates all domain schemas with realistic examples and rejects invalid examples', () => {
      expect(TenantSchema.safeParse(DOMAIN_EXAMPLES.tenant).success).toBe(true);
      expect(
        TenantSchema.safeParse({ ...DOMAIN_EXAMPLES.tenant, slug: 'Invalid Slug!' }).success,
      ).toBe(false);

      expect(UserSchema.safeParse(DOMAIN_EXAMPLES.user).success).toBe(true);
      expect(UserSchema.safeParse({ ...DOMAIN_EXAMPLES.user, email: 'not-an-email' }).success).toBe(
        false,
      );

      expect(MembershipSchema.safeParse(DOMAIN_EXAMPLES.membership).success).toBe(true);
      expect(CategorySchema.safeParse(DOMAIN_EXAMPLES.category).success).toBe(true);
      expect(ProductSchema.safeParse(DOMAIN_EXAMPLES.product).success).toBe(true);
      expect(
        VariantSchema.safeParse({
          ...DOMAIN_EXAMPLES.product.variants[0],
          barcode: 'invalid-barcode',
        }).success,
      ).toBe(false);

      expect(InventoryLevelSchema.safeParse(DOMAIN_EXAMPLES.inventoryLevel).success).toBe(true);
      expect(
        InventoryLevelSchema.safeParse({
          ...DOMAIN_EXAMPLES.inventoryLevel,
          available: 999, // onHand(120) - reserved(8) != 999
        }).success,
      ).toBe(false);

      expect(StockReservationSchema.safeParse(DOMAIN_EXAMPLES.stockReservation).success).toBe(true);
      expect(CustomerSchema.safeParse(DOMAIN_EXAMPLES.customer).success).toBe(true);

      // TR address requires district and neighborhood; DE address only requires postalCode + city
      expect(
        AddressSchema.safeParse({
          country: 'TR',
          recipientName: 'Ahmet Demir',
          phone: '+90 532 111 22 33',
          line1: 'Atatürk Cad. No: 10',
          postalCode: '35000',
          city: 'İzmir',
        }).success,
      ).toBe(false);

      expect(
        AddressSchema.safeParse({
          country: 'DE',
          recipientName: 'Lukas Weber',
          phone: '+49 30 1234567',
          line1: 'Oranienstraße 42',
          postalCode: '10999',
          city: 'Berlin',
        }).success,
      ).toBe(true);

      expect(CartSchema.safeParse(DOMAIN_EXAMPLES.cart).success).toBe(true);
      expect(OrderSchema.safeParse(DOMAIN_EXAMPLES.order).success).toBe(true);
      expect(PaymentSchema.safeParse(DOMAIN_EXAMPLES.payment).success).toBe(true);
      expect(RefundSchema.safeParse(DOMAIN_EXAMPLES.refund).success).toBe(true);
      expect(ShipmentSchema.safeParse(DOMAIN_EXAMPLES.shipment).success).toBe(true);
      expect(AuditEventSchema.safeParse(DOMAIN_EXAMPLES.auditEvent).success).toBe(true);

      const summary = DashboardSummarySchema.parse({
        tenantId: DOMAIN_EXAMPLES.tenant.id,
        periodLabel: 'Kasım 2026',
        currency: 'TRY',
        revenue: {
          current: { amount: 28465000, currency: 'TRY' },
          previous: { amount: 24795000, currency: 'TRY' },
          changePercent: 14.8,
        },
        ordersCount: { current: 186, previous: 170, changePercent: 9.4 },
        averageOrderValue: {
          current: { amount: 153038, currency: 'TRY' },
          previous: { amount: 145852, currency: 'TRY' },
          changePercent: 4.9,
        },
        lowStockCount: { current: 4, previous: 6, changePercent: -33.3 },
        statusBreakdown: {
          pending: 12,
          paid: 28,
          fulfilled: 19,
          shipped: 24,
          delivered: 92,
          cancelled: 7,
          refunded: 4,
        },
      });
      expect(summary.ordersCount.current).toBe(186);
    });

    it('enforces RBAC permission matrix via can(role, action)', () => {
      expect(can('owner', 'product:price:update')).toBe(true);
      expect(can('owner', 'product:delete')).toBe(true);
      expect(can('owner', 'tenant:settings:update')).toBe(true);
      expect(can('admin', 'product:price:update')).toBe(true);
      expect(can('admin', 'product:delete')).toBe(false);
      expect(can('admin', 'tenant:settings:update')).toBe(false);
      expect(can('staff', 'product:write')).toBe(true);
      expect(can('staff', 'product:price:update')).toBe(false);
      expect(can('staff', 'product:delete')).toBe(false);
      expect(can('staff', 'payment:refund')).toBe(false);
      expect(can('staff', 'order:transition')).toBe(true);
      expect(can('staff', 'inventory:adjust')).toBe(true);

      expect(computeVariantStockStatus(0, 12)).toBe('out_of_stock');
      expect(computeVariantStockStatus(5, 12)).toBe('low');
      expect(computeVariantStockStatus(25, 12)).toBe('in_stock');

      expect(computeProductStockStatus([])).toEqual({
        totalAvailable: 0,
        stockStatus: 'out_of_stock',
      });
      expect(
        computeProductStockStatus([
          { available: 20, lowStockThreshold: 12 },
          { available: 4, lowStockThreshold: 12 },
        ]),
      ).toEqual({ totalAvailable: 24, stockStatus: 'low' });
      expect(
        computeProductStockStatus([
          { available: 20, lowStockThreshold: 12 },
          { available: 15, lowStockThreshold: 12 },
        ]),
      ).toEqual({ totalAvailable: 35, stockStatus: 'in_stock' });
    });

    it('validates every allowed and disallowed transition in the 7x7 order state machine matrix', () => {
      const allStatuses: OrderStatus[] = [
        'pending',
        'paid',
        'fulfilled',
        'shipped',
        'delivered',
        'cancelled',
        'refunded',
      ];

      for (const from of allStatuses) {
        const allowedTargets = ORDER_STATUS_TRANSITIONS[from];
        for (const to of allStatuses) {
          const expectedAllowed = allowedTargets.includes(to);
          expect(canTransition(from, to), `${from} -> ${to}`).toBe(expectedAllowed);
          if (expectedAllowed) {
            expect(() => assertOrderTransition(from, to)).not.toThrow();
          } else {
            expect(() => assertOrderTransition(from, to)).toThrow(InvalidOrderTransitionError);
          }
        }
      }
    });
  });

  describe('C. API Catalog & OpenAPI 3.1 Generation', () => {
    it('defines typed Admin and Storefront endpoints and builds OpenAPI 3.1 document', () => {
      expect(API_CATALOG.adminCreateRefund.requiresIdempotencyKey).toBe(true);
      expect(API_CATALOG.storefrontCreateOrder.requiresIdempotencyKey).toBe(true);
      expect(API_CATALOG.storefrontInitiatePayment.requiresIdempotencyKey).toBe(true);

      const openApi = buildOpenApiDocument();
      expect(openApi.openapi).toBe('3.1.0');
      expect(Object.keys(openApi.paths as Record<string, unknown>).length).toBeGreaterThanOrEqual(
        18,
      );
    });
  });
});
