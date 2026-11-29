import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  AdminOrderDetailSchema,
  AuthSessionSchema,
  BulkOrderTransitionResponseSchema,
  CartSchema,
  CustomerSchema,
  DashboardSummarySchema,
  DemoAccountsResponseSchema,
  InventoryLevelSchema,
  OrderSchema,
  PaymentSchema,
  ProblemDetailsSchema,
  ProductSchema,
  RefundSchema,
  TenantSchema,
} from '@tezgah/contracts';
import {
  DEMO_DEFAULT_PASSWORD,
  SESSION_COOKIE_NAME,
  generateDeterministicSeed,
  mockStore,
  server,
} from './index';

const BASE = 'https://api.tezgah.app';

function sessionCookieHeader(token: string): Record<string, string> {
  return {
    Cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Content-Type': 'application/json',
  };
}

describe('@tezgah/mocks (Focused Business Rule & Session Isolation Tests)', () => {
  beforeAll(() => {
    server.listen();
  });

  afterEach(() => {
    server.resetHandlers();
    mockStore.reset();
  });

  afterAll(() => {
    server.close();
  });

  describe('1. Deterministic Seed Generator', () => {
    it('generates identical IDs and records across invocations with seed 20261128', () => {
      const runA = generateDeterministicSeed(20261128);
      const runB = generateDeterministicSeed(20261128);
      expect(runA.tenants.map((t) => t.id)).toEqual(runB.tenants.map((t) => t.id));
      expect(runA.orders[0]?.id).toBe(runB.orders[0]?.id);
    });

    it('creates 3 tenants with 40-60 products, 250-400 customers, and 1500+ orders each', () => {
      const snap = generateDeterministicSeed(20261128);
      expect(snap.tenants).toHaveLength(3);
      for (const stat of snap.stats) {
        expect(stat.productsCount).toBeGreaterThanOrEqual(40);
        expect(stat.productsCount).toBeLessThanOrEqual(60);
        expect(stat.customersCount).toBeGreaterThanOrEqual(250);
        expect(stat.customersCount).toBeLessThanOrEqual(400);
        expect(stat.ordersCount).toBeGreaterThanOrEqual(1500);
      }
    });

    it('models Nov-Jan olive harvest seasonality (>45% of annual orders) for Ayvalık tenant', () => {
      const snap = generateDeterministicSeed(20261128);
      const ayvalik = snap.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const ayvalikOrders = snap.orders.filter((o) => o.tenantId === ayvalik.id);
      const harvestOrders = ayvalikOrders.filter((o) => {
        const m = new Date(o.createdAt).getUTCMonth();
        return m === 10 || m === 11 || m === 0;
      });
      expect(harvestOrders.length / ayvalikOrders.length).toBeGreaterThan(0.45);
    });
  });

  describe('2. Session Cookie Authentication & Tenant Switching (ADR 0006)', () => {
    it('lists demo accounts for all 3 tenants and roles', async () => {
      const res = await fetch(`${BASE}/api/auth/demo-accounts`);
      expect(res.status).toBe(200);
      const body = DemoAccountsResponseSchema.parse(await res.json());
      expect(body.items.length).toBeGreaterThanOrEqual(9);
    });

    it('logs in with valid credentials, returns Set-Cookie tezgah_session, and resolves active session', async () => {
      const loginRes = await fetch(`${BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'sinan@ayvalikzeytinevi.com.tr',
          password: DEMO_DEFAULT_PASSWORD,
        }),
      });
      expect(loginRes.status).toBe(200);
      expect(loginRes.headers.get('set-cookie')).toContain(`${SESSION_COOKIE_NAME}=`);
      const session = AuthSessionSchema.parse(await loginRes.json());
      expect(session.activeTenant.slug).toBe('ayvalik-zeytin-evi');
      expect(session.role).toBe('owner');

      const sessionRes = await fetch(`${BASE}/api/auth/session`);
      expect(sessionRes.status).toBe(200);
      expect(AuthSessionSchema.parse(await sessionRes.json()).user.email).toBe(
        'sinan@ayvalikzeytinevi.com.tr',
      );
    });

    it('rejects login with invalid credentials (401) or malformed email (422)', async () => {
      const badPassRes = await fetch(`${BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'sinan@ayvalikzeytinevi.com.tr',
          password: 'WrongPassword!',
        }),
      });
      expect(badPassRes.status).toBe(401);

      const badShapeRes = await fetch(`${BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'not-an-email', password: '12' }),
      });
      expect(badShapeRes.status).toBe(422);
    });

    it('rejects unauthenticated requests to /api/auth/session, /api/auth/switch-tenant, and /api/admin/* with 401', async () => {
      expect((await fetch(`${BASE}/api/auth/session`)).status).toBe(401);
      expect(
        (
          await fetch(`${BASE}/api/auth/switch-tenant`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          })
        ).status,
      ).toBe(401);
      expect((await fetch(`${BASE}/api/admin/dashboard`)).status).toBe(401);
    });

    it('never trusts client X-Tenant-Id header when no valid session cookie exists', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const res = await fetch(`${BASE}/api/admin/orders`, {
        headers: { 'X-Tenant-Id': ayvalik.id },
      });
      expect(res.status).toBe(401);
    });

    it('switches active tenant via POST /api/auth/switch-tenant when user is a member, and rejects non-member tenant with 403', async () => {
      const ayvalik = mockStore.db.tenants[0];
      const avanos = mockStore.db.tenants[1];
      const berlin = mockStore.db.tenants[2];
      if (!ayvalik || !avanos || !berlin) throw new Error('Missing tenants');

      // Sinan has membership in Ayvalık, Avanos, and Berlin
      const ownerSession = mockStore.loginAsRole(ayvalik.id, 'owner');
      const switchOk = await fetch(`${BASE}/api/auth/switch-tenant`, {
        method: 'POST',
        headers: sessionCookieHeader(ownerSession.token),
        body: JSON.stringify({ tenantId: avanos.id }),
      });
      expect(switchOk.status).toBe(200);
      const switchedSession = AuthSessionSchema.parse(await switchOk.json());
      expect(switchedSession.activeTenant.id).toBe(avanos.id);

      // Invalid payload -> 422; non-existent tenant -> 404
      const switchInvalid = await fetch(`${BASE}/api/auth/switch-tenant`, {
        method: 'POST',
        headers: sessionCookieHeader(ownerSession.token),
        body: JSON.stringify({ tenantId: 'invalid' }),
      });
      expect(switchInvalid.status).toBe(422);

      const switchNotFound = await fetch(`${BASE}/api/auth/switch-tenant`, {
        method: 'POST',
        headers: sessionCookieHeader(ownerSession.token),
        body: JSON.stringify({ tenantId: avanos.id.replace(/.$/, 'Z') }),
      });
      expect(switchNotFound.status).toBe(404);

      // Staff user Barış only belongs to Ayvalık -> switching to Berlin returns 403
      const staffSession = mockStore.loginAsRole(ayvalik.id, 'staff');
      const switchForbidden = await fetch(`${BASE}/api/auth/switch-tenant`, {
        method: 'POST',
        headers: sessionCookieHeader(staffSession.token),
        body: JSON.stringify({ tenantId: berlin.id }),
      });
      expect(switchForbidden.status).toBe(403);

      // Logout invalidates session
      const logoutRes = await fetch(`${BASE}/api/auth/logout`, {
        method: 'POST',
        headers: sessionCookieHeader(staffSession.token),
      });
      expect(logoutRes.status).toBe(200);
      expect((await fetch(`${BASE}/api/auth/session`)).status).toBe(401);
    });
  });

  describe('3. Strict Multi-Tenant Data Isolation', () => {
    it('returns 404 Problem Details when querying another tenant order, product, or customer from current session', async () => {
      const ayvalik = mockStore.db.tenants[0];
      const berlin = mockStore.db.tenants[2];
      if (!ayvalik || !berlin) throw new Error('Missing tenants');

      const session = mockStore.loginAsRole(ayvalik.id, 'owner');
      const headers = sessionCookieHeader(session.token);

      const berlinOrder = mockStore.db.orders.find((o) => o.tenantId === berlin.id);
      const berlinProduct = mockStore.db.products.find((p) => p.tenantId === berlin.id);
      const berlinCustomer = mockStore.db.customers.find((c) => c.tenantId === berlin.id);
      if (!berlinOrder || !berlinProduct || !berlinCustomer) {
        throw new Error('Missing Berlin records');
      }

      const ordRes = await fetch(`${BASE}/api/admin/orders/${berlinOrder.id}`, { headers });
      expect(ordRes.status).toBe(404);
      expect(ProblemDetailsSchema.parse(await ordRes.json()).status).toBe(404);

      const prdRes = await fetch(`${BASE}/api/admin/products/${berlinProduct.id}`, { headers });
      expect(prdRes.status).toBe(404);

      const cusRes = await fetch(`${BASE}/api/admin/customers/${berlinCustomer.id}`, { headers });
      expect(cusRes.status).toBe(404);
    });
  });

  describe('4. Cursor Pagination & Order Filtering', () => {
    it('paginates orders across 3 pages without skipping or duplicating any item', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const session = mockStore.loginAsRole(ayvalik.id, 'owner');
      const headers = sessionCookieHeader(session.token);

      const expected75 = mockStore.db.orders
        .filter((o) => o.tenantId === ayvalik.id)
        .slice(0, 75)
        .map((o) => o.id);

      const collected: string[] = [];
      let cursor: string | null = null;
      for (let i = 0; i < 3; i += 1) {
        const qs = new URLSearchParams({ limit: '25' });
        if (cursor) qs.set('cursor', cursor);
        const res = await fetch(`${BASE}/api/admin/orders?${qs.toString()}`, { headers });
        expect(res.status).toBe(200);
        const page = (await res.json()) as {
          items: Array<{ id: string }>;
          nextCursor: string | null;
          hasMore: boolean;
        };
        collected.push(...page.items.map((x) => x.id));
        cursor = page.nextCursor;
      }

      expect(new Set(collected).size).toBe(75);
      expect(collected).toEqual(expected75);
    });

    it('filters orders by multiple statuses, date range, search query, and sortBy amount', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const session = mockStore.loginAsRole(ayvalik.id, 'owner');
      const headers = sessionCookieHeader(session.token);

      const resDesc = await fetch(
        `${BASE}/api/admin/orders?status=paid,fulfilled&dateFrom=2026-01-01&dateTo=2026-12-31&search=AYV&sortBy=amount&sortDir=desc`,
        { headers },
      );
      expect(resDesc.status).toBe(200);
      const pageDesc = (await resDesc.json()) as { items: Array<{ status: string }> };
      expect(pageDesc.items.every((o) => o.status === 'paid' || o.status === 'fulfilled')).toBe(
        true,
      );

      const resAsc = await fetch(`${BASE}/api/admin/orders?sortBy=amount&sortDir=asc&limit=5`, {
        headers,
      });
      expect(resAsc.status).toBe(200);

      const resDateAsc = await fetch(`${BASE}/api/admin/orders?sortDir=asc&limit=5`, { headers });
      expect(resDateAsc.status).toBe(200);

      const badQueryRes = await fetch(`${BASE}/api/admin/orders?limit=999`, { headers });
      expect(badQueryRes.status).toBe(422);
    });
  });

  describe('5. Order State Machine, Bulk Transitions & Optimistic Detail Flow', () => {
    it('transitions order state when valid, records audit event, and rejects invalid transition with 409', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const session = mockStore.loginAsRole(ayvalik.id, 'owner');
      const headers = sessionCookieHeader(session.token);

      const paidOrder = mockStore.db.orders.find(
        (o) => o.tenantId === ayvalik.id && o.status === 'paid',
      );
      if (!paidOrder) throw new Error('Missing paid order');

      const okRes = await fetch(`${BASE}/api/admin/orders/${paidOrder.id}/transition`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ toStatus: 'fulfilled' }),
      });
      expect(okRes.status).toBe(200);
      const detail = AdminOrderDetailSchema.parse(await okRes.json());
      expect(detail.status).toBe('fulfilled');
      expect(detail.auditEvents[0]?.action).toBe('order.status.transition');

      // Invalid transition: fulfilled -> delivered directly -> 409
      const invalidRes = await fetch(`${BASE}/api/admin/orders/${paidOrder.id}/transition`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ toStatus: 'delivered' }),
      });
      expect(invalidRes.status).toBe(409);

      // Invalid body -> 422; unknown order -> 404
      const badBodyRes = await fetch(`${BASE}/api/admin/orders/${paidOrder.id}/transition`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ toStatus: 'not_a_status' }),
      });
      expect(badBodyRes.status).toBe(422);

      const notFoundRes = await fetch(
        `${BASE}/api/admin/orders/${paidOrder.id.replace(/.$/, 'Z')}/transition`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({ toStatus: 'shipped' }),
        },
      );
      expect(notFoundRes.status).toBe(404);
    });

    it('processes valid orders and reports skipped orders during bulk status transition', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const session = mockStore.loginAsRole(ayvalik.id, 'owner');
      const headers = sessionCookieHeader(session.token);

      const paidOrder = mockStore.db.orders.find(
        (o) => o.tenantId === ayvalik.id && o.status === 'paid',
      );
      const deliveredOrder = mockStore.db.orders.find(
        (o) => o.tenantId === ayvalik.id && o.status === 'delivered',
      );
      if (!paidOrder || !deliveredOrder) throw new Error('Missing test orders');

      const bulkRes = await fetch(`${BASE}/api/admin/orders/bulk-transition`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          orderIds: [paidOrder.id, deliveredOrder.id],
          toStatus: 'fulfilled',
        }),
      });
      expect(bulkRes.status).toBe(200);
      const result = BulkOrderTransitionResponseSchema.parse(await bulkRes.json());
      expect(result.processedIds).toEqual([paidOrder.id]);
      expect(result.skipped).toHaveLength(1);
      expect(result.skipped[0]?.orderId).toBe(deliveredOrder.id);

      const invalidBulk = await fetch(`${BASE}/api/admin/orders/bulk-transition`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ orderIds: [], toStatus: 'fulfilled' }),
      });
      expect(invalidBulk.status).toBe(422);
    });
  });

  describe('6. RBAC Role Permissions (owner / admin / staff)', () => {
    it('blocks staff from updating variant prices, cancelling orders, or issuing refunds with 403', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const product = mockStore.db.products.find((p) => p.tenantId === ayvalik.id);
      const variant = product?.variants[0];
      const paidOrder = mockStore.db.orders.find(
        (o) => o.tenantId === ayvalik.id && o.status === 'paid',
      );
      if (!product || !variant || !paidOrder) throw new Error('Missing fixtures');

      const staffSession = mockStore.loginAsRole(ayvalik.id, 'staff');
      const staffHeaders = sessionCookieHeader(staffSession.token);

      // 1. Staff cannot update variant price -> 403
      const priceRes = await fetch(
        `${BASE}/api/admin/products/${product.id}/variants/${variant.id}/price`,
        {
          method: 'PATCH',
          headers: staffHeaders,
          body: JSON.stringify({ price: { amount: 79000, currency: 'TRY' } }),
        },
      );
      expect(priceRes.status).toBe(403);

      // 2. Staff cannot cancel an order -> 403
      const cancelRes = await fetch(`${BASE}/api/admin/orders/${paidOrder.id}/transition`, {
        method: 'POST',
        headers: staffHeaders,
        body: JSON.stringify({ toStatus: 'cancelled' }),
      });
      expect(cancelRes.status).toBe(403);

      // 3. Staff cannot issue a refund -> 403
      const refundRes = await fetch(`${BASE}/api/admin/refunds`, {
        method: 'POST',
        headers: { ...staffHeaders, 'Idempotency-Key': 'idem-staff-ref-01' },
        body: JSON.stringify({}),
      });
      expect(refundRes.status).toBe(403);
    });

    it('allows owner to update variant price and validates integer minor units (422 on float)', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const product = mockStore.db.products.find((p) => p.tenantId === ayvalik.id);
      const variant = product?.variants[0];
      if (!product || !variant) throw new Error('Missing product');

      const ownerSession = mockStore.loginAsRole(ayvalik.id, 'owner');
      const headers = sessionCookieHeader(ownerSession.token);

      const floatRes = await fetch(
        `${BASE}/api/admin/products/${product.id}/variants/${variant.id}/price`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ price: { amount: 790.55, currency: 'TRY' } }),
        },
      );
      expect(floatRes.status).toBe(422);

      const validRes = await fetch(
        `${BASE}/api/admin/products/${product.id}/variants/${variant.id}/price`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({
            price: { amount: 79000, currency: 'TRY' },
            compareAtPrice: { amount: 85000, currency: 'TRY' },
          }),
        },
      );
      expect(validRes.status).toBe(200);
      expect(ProductSchema.parse(await validRes.json()).variants[0]?.price.amount).toBe(79000);

      // Unknown product / variant -> 404
      expect(
        (
          await fetch(
            `${BASE}/api/admin/products/${product.id.replace(/.$/, 'Z')}/variants/${variant.id}/price`,
            {
              method: 'PATCH',
              headers,
              body: JSON.stringify({ price: { amount: 79000, currency: 'TRY' } }),
            },
          )
        ).status,
      ).toBe(404);
      expect(
        (
          await fetch(
            `${BASE}/api/admin/products/${product.id}/variants/${variant.id.replace(/.$/, 'Z')}/price`,
            {
              method: 'PATCH',
              headers,
              body: JSON.stringify({ price: { amount: 79000, currency: 'TRY' } }),
            },
          )
        ).status,
      ).toBe(404);
    });
  });

  describe('7. Stock Reservations, TTL Expiration & Idempotency', () => {
    it('rejects cart items exceeding available stock with 409 and restores stock when reservation TTL expires', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const product = mockStore.db.products.find((p) => p.tenantId === ayvalik.id);
      const variant = product?.variants[0];
      const inv = variant
        ? mockStore.db.inventoryLevels.find((i) => i.variantId === variant.id)
        : undefined;
      if (!product || !variant || !inv) throw new Error('Missing inventory');

      const initialAvailable = inv.available;

      const excessiveRes = await fetch(`${BASE}/api/store/${ayvalik.slug}/cart/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variantId: variant.id, quantity: initialAvailable + 10 }),
      });
      expect(excessiveRes.status).toBe(409);

      const cartRes = await fetch(`${BASE}/api/store/${ayvalik.slug}/cart/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variantId: variant.id, quantity: 3 }),
      });
      expect(cartRes.status).toBe(200);
      const cart = CartSchema.parse(await cartRes.json());
      expect(inv.available).toBe(initialAvailable - 3);

      // Advance clock 20 minutes -> reservation expires and stock returns
      mockStore.advanceTimeMs(20 * 60 * 1000);
      expect(inv.available).toBe(initialAvailable);

      const expiredOrderRes = await fetch(`${BASE}/api/store/${ayvalik.slug}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-exp-ord-01' },
        body: JSON.stringify({
          cartId: cart.id,
          customerFullName: 'Zeynep Karahan',
          customerEmail: 'zeynep@modaateliers.com.tr',
          customerPhone: '+90 532 418 72 91',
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
        }),
      });
      expect(expiredOrderRes.status).toBe(409);
    });

    it('guarantees idempotency on order, payment, and refund creation and validates partial refund bounds', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const product = mockStore.db.products.find((p) => p.tenantId === ayvalik.id);
      const variant = product?.variants[0];
      if (!product || !variant) throw new Error('Missing variant');

      const cartRes = await fetch(`${BASE}/api/store/${ayvalik.slug}/cart/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variantId: variant.id, quantity: 2 }),
      });
      const cart = CartSchema.parse(await cartRes.json());
      const ordersBefore = mockStore.db.orders.length;

      const orderBody = {
        cartId: cart.id,
        customerFullName: 'Zeynep Karahan',
        customerEmail: 'zeynep@modaateliers.com.tr',
        customerPhone: '+90 532 418 72 91',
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
      };

      const ordA = await fetch(`${BASE}/api/store/${ayvalik.slug}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-ord-live-01' },
        body: JSON.stringify(orderBody),
      });
      expect(ordA.status).toBe(201);
      const createdOrd = OrderSchema.parse(await ordA.json());
      expect(mockStore.db.orders.length).toBe(ordersBefore + 1);

      const ordB = await fetch(`${BASE}/api/store/${ayvalik.slug}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-ord-live-01' },
        body: JSON.stringify(orderBody),
      });
      expect(OrderSchema.parse(await ordB.json()).id).toBe(createdOrd.id);
      expect(mockStore.db.orders.length).toBe(ordersBefore + 1);

      const payA = await fetch(`${BASE}/api/store/${ayvalik.slug}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-pay-live-01' },
        body: JSON.stringify({ orderId: createdOrd.id, provider: 'iyzico' }),
      });
      expect(payA.status).toBe(201);
      const payment = PaymentSchema.parse(await payA.json());

      const payB = await fetch(`${BASE}/api/store/${ayvalik.slug}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-pay-live-01' },
        body: JSON.stringify({ orderId: createdOrd.id, provider: 'iyzico' }),
      });
      expect(PaymentSchema.parse(await payB.json()).id).toBe(payment.id);

      // Admin refund tests (exceeding paid amount -> 422; valid partial refund -> 201 & idempotent)
      const ownerSession = mockStore.loginAsRole(ayvalik.id, 'owner');
      const adminHeaders = sessionCookieHeader(ownerSession.token);

      const excessiveRefund = await fetch(`${BASE}/api/admin/refunds`, {
        method: 'POST',
        headers: { ...adminHeaders, 'Idempotency-Key': 'idem-ref-excessive' },
        body: JSON.stringify({
          orderId: createdOrd.id,
          paymentId: payment.id,
          amount: { amount: createdOrd.grandTotal.amount + 5000, currency: 'TRY' },
          reason: 'customer_withdrawal',
        }),
      });
      expect(excessiveRefund.status).toBe(422);

      const refA = await fetch(`${BASE}/api/admin/refunds`, {
        method: 'POST',
        headers: { ...adminHeaders, 'Idempotency-Key': 'idem-ref-live-01' },
        body: JSON.stringify({
          orderId: createdOrd.id,
          paymentId: payment.id,
          amount: { amount: Math.floor(createdOrd.grandTotal.amount / 2), currency: 'TRY' },
          reason: 'damaged_in_transit',
        }),
      });
      expect(refA.status).toBe(201);
      const refund = RefundSchema.parse(await refA.json());

      const refB = await fetch(`${BASE}/api/admin/refunds`, {
        method: 'POST',
        headers: { ...adminHeaders, 'Idempotency-Key': 'idem-ref-live-01' },
        body: JSON.stringify({
          orderId: createdOrd.id,
          paymentId: payment.id,
          amount: { amount: Math.floor(createdOrd.grandTotal.amount / 2), currency: 'TRY' },
          reason: 'damaged_in_transit',
        }),
      });
      expect(RefundSchema.parse(await refB.json()).id).toBe(refund.id);
    });
  });

  describe('8. Dashboard Periods, Admin Endpoints, Storefront & Scenario Injection', () => {
    it('serves dashboard periods (7d, 30d, 90d, 12m), inventory, customers, settings, audit, storefront, and ?__scenario', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const session = mockStore.loginAsRole(ayvalik.id, 'owner');
      const headers = sessionCookieHeader(session.token);

      expect((await fetch(`${BASE}/api/health`)).status).toBe(200);

      for (const period of ['7d', '30d', '90d', '12m']) {
        const dashRes = await fetch(`${BASE}/api/admin/dashboard?period=${period}`, { headers });
        expect(dashRes.status).toBe(200);
        const summary = DashboardSummarySchema.parse(await dashRes.json());
        expect(summary.period).toBe(period);
        expect(summary.revenueSeries).toHaveLength(7);
      }

      // Scenario injection: error, empty, slow
      expect(
        (await fetch(`${BASE}/api/admin/dashboard?__scenario=error`, { headers })).status,
      ).toBe(500);
      const emptyDash = DashboardSummarySchema.parse(
        await (await fetch(`${BASE}/api/admin/dashboard?__scenario=empty`, { headers })).json(),
      );
      expect(emptyDash.recentOrders).toHaveLength(0);

      expect((await fetch(`${BASE}/api/admin/orders?__scenario=empty`, { headers })).status).toBe(
        200,
      );
      expect((await fetch(`${BASE}/api/admin/products?__scenario=empty`, { headers })).status).toBe(
        200,
      );
      expect(
        (await fetch(`${BASE}/api/admin/team?__scenario=slow&__delayMs=5`, { headers })).status,
      ).toBe(200);

      // Products search & detail
      const prdList = await fetch(`${BASE}/api/admin/products?search=AYV&limit=5`, { headers });
      expect(prdList.status).toBe(200);
      const firstPrd = ProductSchema.parse(
        ((await prdList.json()) as { items: unknown[] }).items[0],
      );
      expect((await fetch(`${BASE}/api/admin/products/${firstPrd.id}`, { headers })).status).toBe(
        200,
      );

      // Inventory list & adjust (valid + invalid below reserved + 404)
      const invList = await fetch(`${BASE}/api/admin/inventory?limit=5`, { headers });
      const firstInv = InventoryLevelSchema.parse(
        ((await invList.json()) as { items: unknown[] }).items[0],
      );
      expect(
        (
          await fetch(`${BASE}/api/admin/inventory/adjust`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              variantId: firstInv.variantId,
              deltaOnHand: 5,
              reason: 'Sayım fazlası',
            }),
          })
        ).status,
      ).toBe(200);
      expect(
        (
          await fetch(`${BASE}/api/admin/inventory/adjust`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              variantId: firstInv.variantId,
              deltaOnHand: -99999,
              reason: 'Aşırı düşüm testi',
            }),
          })
        ).status,
      ).toBe(422);

      // Customers, payments, refunds, audit, settings
      const custList = await fetch(`${BASE}/api/admin/customers?search=a&limit=5`, { headers });
      const firstCust = CustomerSchema.parse(
        ((await custList.json()) as { items: unknown[] }).items[0],
      );
      expect((await fetch(`${BASE}/api/admin/customers/${firstCust.id}`, { headers })).status).toBe(
        200,
      );
      expect((await fetch(`${BASE}/api/admin/payments?limit=5`, { headers })).status).toBe(200);
      expect((await fetch(`${BASE}/api/admin/refunds?limit=5`, { headers })).status).toBe(200);
      expect(
        (await fetch(`${BASE}/api/admin/audit?entityId=${ayvalik.id}&limit=5`, { headers })).status,
      ).toBe(200);
      expect((await fetch(`${BASE}/api/admin/settings`, { headers })).status).toBe(200);
      const patchedSettings = await fetch(`${BASE}/api/admin/settings`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          name: 'Ayvalık Zeytin & Sabun Evi Koop.',
          theme: { accent: 'forest', headingFont: 'serif' },
        }),
      });
      expect(TenantSchema.parse(await patchedSettings.json()).name).toBe(
        'Ayvalık Zeytin & Sabun Evi Koop.',
      );

      // Storefront catalog, product, order tracking & missing idempotency keys
      expect((await fetch(`${BASE}/api/store/${ayvalik.slug}/catalog?limit=5`)).status).toBe(200);
      expect(
        (await fetch(`${BASE}/api/store/${ayvalik.slug}/catalog?__scenario=empty`)).status,
      ).toBe(200);
      expect(
        (await fetch(`${BASE}/api/store/${ayvalik.slug}/catalog?__scenario=error`)).status,
      ).toBe(500);
      expect(
        (await fetch(`${BASE}/api/store/${ayvalik.slug}/products/${firstPrd.slug}`)).status,
      ).toBe(200);
      const anyOrder = mockStore.db.orders.find((o) => o.tenantId === ayvalik.id);
      if (!anyOrder) throw new Error('Expected order');
      expect((await fetch(`${BASE}/api/store/${ayvalik.slug}/orders/${anyOrder.id}`)).status).toBe(
        200,
      );

      // Additional validation / 404 / 409 branches in handlers.ts
      expect(
        (
          await fetch(`${BASE}/api/admin/inventory/adjust`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ variantId: 'invalid', deltaOnHand: 1, reason: 'x' }),
          })
        ).status,
      ).toBe(422);
      expect(
        (
          await fetch(`${BASE}/api/admin/inventory/adjust`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              variantId: firstInv.variantId.replace(/.$/, 'Z'),
              deltaOnHand: 1,
              reason: 'Sayım',
            }),
          })
        ).status,
      ).toBe(404);
      expect(
        (
          await fetch(`${BASE}/api/admin/settings`, {
            method: 'PATCH',
            headers,
            body: JSON.stringify({ name: 'A' }),
          })
        ).status,
      ).toBe(422);
      expect(
        (
          await fetch(`${BASE}/api/admin/refunds`, {
            method: 'POST',
            headers: { ...headers, 'Idempotency-Key': 'idem-bad-ref-body' },
            body: JSON.stringify({ orderId: 'invalid' }),
          })
        ).status,
      ).toBe(422);
      expect(
        (
          await fetch(`${BASE}/api/admin/refunds`, {
            method: 'POST',
            headers: { ...headers, 'Idempotency-Key': 'idem-notfound-ref' },
            body: JSON.stringify({
              orderId: anyOrder.id.replace(/.$/, 'Z'),
              paymentId: mockStore.db.payments[0]?.id,
              amount: { amount: 1000, currency: 'TRY' },
              reason: 'customer_withdrawal',
            }),
          })
        ).status,
      ).toBe(404);
      const cancelledOrd = mockStore.db.orders.find(
        (o) => o.tenantId === ayvalik.id && o.status === 'cancelled',
      );
      if (!cancelledOrd) throw new Error('Expected cancelled order');
      expect(
        (
          await fetch(`${BASE}/api/admin/refunds`, {
            method: 'POST',
            headers: { ...headers, 'Idempotency-Key': 'idem-nonrefundable-ord' },
            body: JSON.stringify({
              orderId: cancelledOrd.id,
              paymentId: mockStore.db.payments[0]?.id,
              amount: { amount: 1000, currency: 'TRY' },
              reason: 'customer_withdrawal',
            }),
          })
        ).status,
      ).toBe(409);
      expect(
        (
          await fetch(`${BASE}/api/store/${ayvalik.slug}/cart/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ variantId: 'invalid', quantity: 0 }),
          })
        ).status,
      ).toBe(422);
      expect(
        (
          await fetch(`${BASE}/api/store/${ayvalik.slug}/cart/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              variantId: firstInv.variantId.replace(/.$/, 'Z'),
              quantity: 1,
            }),
          })
        ).status,
      ).toBe(404);
      expect(
        (
          await fetch(`${BASE}/api/store/${ayvalik.slug}/orders`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Idempotency-Key': 'idem-bad-order-shape',
            },
            body: JSON.stringify({ cartId: 'x' }),
          })
        ).status,
      ).toBe(422);
      expect(
        (
          await fetch(`${BASE}/api/store/${ayvalik.slug}/orders`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Idempotency-Key': 'idem-missing-cart-01',
            },
            body: JSON.stringify({
              cartId: 'crt_missing_999',
              customerFullName: 'Zeynep Karahan',
              customerEmail: 'zeynep@modaateliers.com.tr',
              customerPhone: '+90 532 418 72 91',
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
            }),
          })
        ).status,
      ).toBe(404);
      expect(
        (
          await fetch(`${BASE}/api/store/${ayvalik.slug}/payments`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Idempotency-Key': 'idem-bad-pay-shape',
            },
            body: JSON.stringify({ orderId: 'bad' }),
          })
        ).status,
      ).toBe(422);
      expect(
        (
          await fetch(`${BASE}/api/store/${ayvalik.slug}/payments`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Idempotency-Key': 'idem-notfound-pay-ord',
            },
            body: JSON.stringify({
              orderId: anyOrder.id.replace(/.$/, 'Z'),
              provider: 'iyzico',
            }),
          })
        ).status,
      ).toBe(404);

      expect(
        (
          await fetch(`${BASE}/api/store/${ayvalik.slug}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          })
        ).status,
      ).toBe(400);
      expect(
        (
          await fetch(`${BASE}/api/store/${ayvalik.slug}/payments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
          })
        ).status,
      ).toBe(400);
      expect(
        (
          await fetch(`${BASE}/api/admin/refunds`, {
            method: 'POST',
            headers,
            body: JSON.stringify({}),
          })
        ).status,
      ).toBe(400);
      expect((await fetch(`${BASE}/api/store/unknown-slug/catalog`)).status).toBe(404);
      expect((await fetch(`${BASE}/api/store/${ayvalik.slug}/products/unknown-prd`)).status).toBe(
        404,
      );
      expect(
        (await fetch(`${BASE}/api/store/${ayvalik.slug}/orders/${anyOrder.id.replace(/.$/, 'Z')}`))
          .status,
      ).toBe(404);
    });
  });

  describe('9. Products CRUD, Slug/SKU Uniqueness, Staff Price Protection & Inventory Modes', () => {
    it('lists categories, checks slug uniqueness, filters/sorts products, and creates products idempotently with field-level 409 errors', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const ownerSession = mockStore.loginAsRole(ayvalik.id, 'owner');
      const headers = sessionCookieHeader(ownerSession.token);

      const catRes = await fetch(`${BASE}/api/admin/categories`, { headers });
      expect(catRes.status).toBe(200);
      const cats = ((await catRes.json()) as { items: Array<{ id: string }> }).items;
      expect(cats.length).toBeGreaterThan(0);
      const firstCatId = cats[0]?.id ?? '';

      const existingPrd = mockStore.db.products.find((p) => p.tenantId === ayvalik.id);
      if (!existingPrd) throw new Error('Missing seeded product');

      // Slug check: existing is false, excluded self is true, fresh is true, empty is 422
      const takenSlugRes = await fetch(
        `${BASE}/api/admin/products/check-slug?slug=${existingPrd.slug}`,
        { headers },
      );
      expect((await takenSlugRes.json()) as { available: boolean }).toMatchObject({
        available: false,
      });

      const selfSlugRes = await fetch(
        `${BASE}/api/admin/products/check-slug?slug=${existingPrd.slug}&excludeProductId=${existingPrd.id}`,
        { headers },
      );
      expect((await selfSlugRes.json()) as { available: boolean }).toMatchObject({
        available: true,
      });

      expect((await fetch(`${BASE}/api/admin/products/check-slug?slug=`, { headers })).status).toBe(
        422,
      );

      // Product filters & sorts
      for (const qs of [
        `categoryId=${firstCatId}&status=active&stockStatus=in_stock,low&sortBy=title&sortDir=asc`,
        `sortBy=price&sortDir=desc`,
        `sortBy=stock&sortDir=asc`,
        `sortDir=asc`,
      ]) {
        const r = await fetch(`${BASE}/api/admin/products?${qs}`, { headers });
        expect(r.status).toBe(200);
      }

      // Missing Idempotency-Key -> 400
      expect(
        (
          await fetch(`${BASE}/api/admin/products`, {
            method: 'POST',
            headers,
            body: JSON.stringify({}),
          })
        ).status,
      ).toBe(400);

      const validPayload = {
        title: 'Kazdağı Filtresiz Taş Baskı Zeytinyağı',
        slug: 'kazdagi-filtresiz-tas-baski',
        description: 'Kazdağı eteklerinden soğuk sıkım yüksek polifenollü zeytinyağı.',
        categoryId: firstCatId,
        status: 'active',
        vatRatePercent: 1,
        originRegion: 'Ayvalık / Balıkesir',
        images: [
          {
            id: 'img-new-1',
            url: 'blob:mock-kazdagi-1',
            alt: 'Kazdağı Zeytinyağı',
            isPrimary: true,
            position: 0,
          },
        ],
        options: [{ name: 'Hacim', values: ['500 ml', '2 L'] }],
        variants: [
          {
            sku: 'AYV-KZD-500',
            title: '500 ml',
            optionValues: { Hacim: '500 ml' },
            price: { amount: 72000, currency: 'TRY' },
            compareAtPrice: { amount: 80000, currency: 'TRY' },
            weightGrams: 900,
            barcode: '8690999888001',
          },
          {
            sku: 'AYV-KZD-2000',
            title: '2 L',
            optionValues: { Hacim: '2 L' },
            price: { amount: 245000, currency: 'TRY' },
            weightGrams: 2200,
            barcode: '8690999888002',
          },
        ],
      };

      const createA = await fetch(`${BASE}/api/admin/products`, {
        method: 'POST',
        headers: { ...headers, 'Idempotency-Key': 'idem-prd-create-01' },
        body: JSON.stringify(validPayload),
      });
      expect(createA.status).toBe(201);
      const createdPrd = ProductSchema.parse(await createA.json());
      expect(createdPrd.variants).toHaveLength(2);

      // Idempotent replay returns same product
      const createB = await fetch(`${BASE}/api/admin/products`, {
        method: 'POST',
        headers: { ...headers, 'Idempotency-Key': 'idem-prd-create-01' },
        body: JSON.stringify(validPayload),
      });
      expect(ProductSchema.parse(await createB.json()).id).toBe(createdPrd.id);

      // Duplicate slug -> 409 with field: 'slug'
      const dupSlugRes = await fetch(`${BASE}/api/admin/products`, {
        method: 'POST',
        headers: { ...headers, 'Idempotency-Key': 'idem-prd-dup-slug' },
        body: JSON.stringify(validPayload),
      });
      expect(dupSlugRes.status).toBe(409);
      const dupSlugProb = ProblemDetailsSchema.parse(await dupSlugRes.json());
      expect(dupSlugProb.errors?.[0]?.field).toBe('slug');

      // Duplicate SKU -> 409 with field: 'variants.0.sku'
      const dupSkuRes = await fetch(`${BASE}/api/admin/products`, {
        method: 'POST',
        headers: { ...headers, 'Idempotency-Key': 'idem-prd-dup-sku' },
        body: JSON.stringify({ ...validPayload, slug: 'baska-benzersiz-slug' }),
      });
      expect(dupSkuRes.status).toBe(409);
      const dupSkuProb = ProblemDetailsSchema.parse(await dupSkuRes.json());
      expect(dupSkuProb.errors?.[0]?.field).toBe('variants.0.sku');
    });

    it('enforces staff price immutability on PUT, bulk status updates, and owner-only product deletion', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const product = mockStore.db.products.find((p) => p.tenantId === ayvalik.id);
      const otherProduct = mockStore.db.products.filter((p) => p.tenantId === ayvalik.id)[1];
      if (!product || !otherProduct) throw new Error('Missing products');

      const staffSession = mockStore.loginAsRole(ayvalik.id, 'staff');
      const staffHeaders = sessionCookieHeader(staffSession.token);

      // Staff can update title/description when variant prices remain unchanged
      const staffOkPut = await fetch(`${BASE}/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: staffHeaders,
        body: JSON.stringify({
          title: `${product.title} (Güncel)`,
          slug: product.slug,
          description: product.description,
          categoryId: product.categoryId,
          status: product.status,
          vatRatePercent: product.vatRatePercent,
          originRegion: product.originRegion,
          images: product.images,
          options: product.options,
          variants: product.variants,
        }),
      });
      expect(staffOkPut.status).toBe(200);

      // Staff changing price on PUT -> 403
      const staffPricePut = await fetch(`${BASE}/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: staffHeaders,
        body: JSON.stringify({
          title: product.title,
          slug: product.slug,
          description: product.description,
          categoryId: product.categoryId,
          status: product.status,
          vatRatePercent: product.vatRatePercent,
          originRegion: product.originRegion,
          images: product.images,
          options: product.options,
          variants: product.variants.map((v, i) =>
            i === 0 ? { ...v, price: { ...v.price, amount: v.price.amount + 5000 } } : v,
          ),
        }),
      });
      expect(staffPricePut.status).toBe(403);

      // Admin cannot delete product -> 403
      const adminSession = mockStore.loginAsRole(ayvalik.id, 'admin');
      const adminHeaders = sessionCookieHeader(adminSession.token);
      expect(
        (
          await fetch(`${BASE}/api/admin/products/${product.id}`, {
            method: 'DELETE',
            headers: adminHeaders,
          })
        ).status,
      ).toBe(403);

      // Owner can bulk archive/activate and delete product
      const ownerSession = mockStore.loginAsRole(ayvalik.id, 'owner');
      const ownerHeaders = sessionCookieHeader(ownerSession.token);

      // Duplicate slug on PUT -> 409
      const putDupSlug = await fetch(`${BASE}/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: ownerHeaders,
        body: JSON.stringify({
          title: product.title,
          slug: otherProduct.slug,
          description: product.description,
          categoryId: product.categoryId,
          status: product.status,
          vatRatePercent: product.vatRatePercent,
          originRegion: product.originRegion,
          images: product.images,
          options: product.options,
          variants: product.variants,
        }),
      });
      expect(putDupSlug.status).toBe(409);

      const bulkRes = await fetch(`${BASE}/api/admin/products/bulk-status`, {
        method: 'POST',
        headers: { ...ownerHeaders, 'Idempotency-Key': 'idem-bulk-prd-01' },
        body: JSON.stringify({ productIds: [product.id, otherProduct.id], status: 'archived' }),
      });
      expect(bulkRes.status).toBe(200);

      const delRes = await fetch(`${BASE}/api/admin/products/${otherProduct.id}`, {
        method: 'DELETE',
        headers: ownerHeaders,
      });
      expect(delRes.status).toBe(200);
      expect(
        (
          await fetch(`${BASE}/api/admin/products/${otherProduct.id}`, {
            method: 'DELETE',
            headers: ownerHeaders,
          })
        ).status,
      ).toBe(404);
    });

    it('supports inventory increase/decrease/set modes with AuditEvents, threshold updates, and active cart reservations', async () => {
      const ayvalik = mockStore.db.tenants[0];
      if (!ayvalik) throw new Error('Missing Ayvalık tenant');
      const staffSession = mockStore.loginAsRole(ayvalik.id, 'staff');
      const headers = sessionCookieHeader(staffSession.token);

      // Reservations list
      const resList = await fetch(`${BASE}/api/admin/inventory/reservations`, { headers });
      expect(resList.status).toBe(200);
      const resItems = ((await resList.json()) as { items: Array<{ variantId: string }> }).items;
      expect(resItems.length).toBeGreaterThan(0);

      // Filtered inventory list (?status=low)
      const lowInvRes = await fetch(
        `${BASE}/api/admin/inventory?status=low&sortBy=available&sortDir=asc`,
        { headers },
      );
      expect(lowInvRes.status).toBe(200);
      const lowItems = (
        (await lowInvRes.json()) as {
          items: Array<{ variantId: string; sku: string; onHand: number }>;
        }
      ).items;
      const targetVar = lowItems[0];
      if (!targetVar) throw new Error('Expected at least one low stock item');

      // Increase, set, decrease modes + audit trail check
      const incRes = await fetch(`${BASE}/api/admin/inventory/adjust`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          variantId: targetVar.variantId,
          mode: 'increase',
          quantity: 30,
          reasonCode: 'restock',
          reason: 'Yeni hasat tedarik girişi',
        }),
      });
      expect(incRes.status).toBe(200);

      const setRes = await fetch(`${BASE}/api/admin/inventory/adjust`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          variantId: targetVar.variantId,
          mode: 'set',
          quantity: 25,
          reasonCode: 'recount',
          reason: 'Depo sayım eşitlemesi',
        }),
      });
      expect(setRes.status).toBe(200);

      // Decreasing below 0 -> 422
      const negRes = await fetch(`${BASE}/api/admin/inventory/adjust`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          variantId: targetVar.variantId,
          mode: 'decrease',
          quantity: 999,
          reasonCode: 'damage',
          reason: 'Kırık şişe düşümü',
        }),
      });
      expect(negRes.status).toBe(422);

      // Update threshold
      const threshRes = await fetch(
        `${BASE}/api/admin/inventory/${targetVar.variantId}/threshold`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ lowStockThreshold: 18 }),
        },
      );
      expect(threshRes.status).toBe(200);

      // Audit events recorded for variantId (both staff for var_ and owner for tenant-wide)
      const staffVarAudit = await fetch(
        `${BASE}/api/admin/audit?entityId=${targetVar.variantId}&limit=10`,
        { headers },
      );
      expect(staffVarAudit.status).toBe(200);
      expect((await fetch(`${BASE}/api/admin/audit?limit=5`, { headers })).status).toBe(403);

      // Cover 404 & 422 validation branches across new product & inventory endpoints
      expect(
        (
          await fetch(`${BASE}/api/admin/inventory/adjust`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ variantId: targetVar.variantId, reason: 'Eksik miktar' }),
          })
        ).status,
      ).toBe(422);
      expect(
        (
          await fetch(`${BASE}/api/admin/inventory/${targetVar.variantId}/threshold`, {
            method: 'PATCH',
            headers,
            body: JSON.stringify({ lowStockThreshold: -5 }),
          })
        ).status,
      ).toBe(422);
      expect(
        (
          await fetch(
            `${BASE}/api/admin/inventory/${targetVar.variantId.replace(/.$/, 'Z')}/threshold`,
            {
              method: 'PATCH',
              headers,
              body: JSON.stringify({ lowStockThreshold: 10 }),
            },
          )
        ).status,
      ).toBe(404);
      expect(
        (await fetch(`${BASE}/api/admin/inventory?__scenario=empty`, { headers })).status,
      ).toBe(200);
      expect((await fetch(`${BASE}/api/admin/inventory?limit=999`, { headers })).status).toBe(422);
      expect(
        (await fetch(`${BASE}/api/admin/inventory?search=${targetVar.sku}`, { headers })).status,
      ).toBe(200);

      const ownerSession = mockStore.loginAsRole(ayvalik.id, 'owner');
      const ownerHeaders = sessionCookieHeader(ownerSession.token);
      expect(
        (await fetch(`${BASE}/api/admin/products?limit=999`, { headers: ownerHeaders })).status,
      ).toBe(422);
      expect(
        (
          await fetch(`${BASE}/api/admin/products`, {
            method: 'POST',
            headers: { ...ownerHeaders, 'Idempotency-Key': 'idem-bad-prd-body' },
            body: JSON.stringify({ title: 'X' }),
          })
        ).status,
      ).toBe(422);
      expect(
        (
          await fetch(`${BASE}/api/admin/products/bulk-status`, {
            method: 'POST',
            headers: { ...ownerHeaders, 'Idempotency-Key': 'idem-bad-bulk' },
            body: JSON.stringify({ productIds: [] }),
          })
        ).status,
      ).toBe(422);
      const anyPrd = mockStore.db.products.find((p) => p.tenantId === ayvalik.id);
      if (!anyPrd) throw new Error('Expected product');
      expect(
        (
          await fetch(`${BASE}/api/admin/products/${anyPrd.id.replace(/.$/, 'Z')}`, {
            method: 'PUT',
            headers: ownerHeaders,
            body: JSON.stringify({}),
          })
        ).status,
      ).toBe(404);
      expect(
        (
          await fetch(`${BASE}/api/admin/products/${anyPrd.id}`, {
            method: 'PUT',
            headers: ownerHeaders,
            body: JSON.stringify({ title: 'X' }),
          })
        ).status,
      ).toBe(422);
      // Duplicate SKU on PUT -> 409, plus adding a new variant on PUT
      const secondPrd = mockStore.db.products.filter((p) => p.tenantId === ayvalik.id)[1];
      const secondSku = secondPrd?.variants[0]?.sku ?? 'DUP-SKU';
      expect(
        (
          await fetch(`${BASE}/api/admin/products/${anyPrd.id}`, {
            method: 'PUT',
            headers: ownerHeaders,
            body: JSON.stringify({
              title: anyPrd.title,
              slug: anyPrd.slug,
              description: anyPrd.description,
              categoryId: anyPrd.categoryId,
              status: anyPrd.status,
              vatRatePercent: anyPrd.vatRatePercent,
              originRegion: anyPrd.originRegion,
              images: anyPrd.images,
              options: anyPrd.options,
              variants: [{ ...anyPrd.variants[0], sku: secondSku }],
            }),
          })
        ).status,
      ).toBe(409);

      expect(
        (
          await fetch(`${BASE}/api/admin/products/${anyPrd.id}`, {
            method: 'PUT',
            headers: ownerHeaders,
            body: JSON.stringify({
              title: anyPrd.title,
              slug: anyPrd.slug,
              description: anyPrd.description,
              categoryId: anyPrd.categoryId,
              status: anyPrd.status,
              vatRatePercent: anyPrd.vatRatePercent,
              originRegion: anyPrd.originRegion,
              images: anyPrd.images,
              options: anyPrd.options,
              variants: [
                ...anyPrd.variants,
                {
                  sku: 'AYV-NEW-EXTRA-99',
                  title: '5 L Özel Seri',
                  price: { amount: 450000, currency: 'TRY' },
                  weightGrams: 4800,
                  barcode: '8690777666555',
                },
              ],
            }),
          })
        ).status,
      ).toBe(200);

      const auditRes = await fetch(
        `${BASE}/api/admin/audit?entityId=${targetVar.variantId}&limit=10`,
        { headers: ownerHeaders },
      );
      expect(auditRes.status).toBe(200);
      const auditItems = ((await auditRes.json()) as { items: Array<{ action: string }> }).items;
      expect(auditItems.some((e) => e.action === 'inventory.adjusted')).toBe(true);
      expect(auditItems.some((e) => e.action === 'inventory.threshold.updated')).toBe(true);
    });
  });
});
