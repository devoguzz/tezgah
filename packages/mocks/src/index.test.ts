import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  CartSchema,
  CustomerSchema,
  DashboardSummarySchema,
  InventoryLevelSchema,
  OrderSchema,
  PaymentSchema,
  ProblemDetailsSchema,
  ProductSchema,
  RefundSchema,
  TenantSchema,
} from '@tezgah/contracts';
import { generateDeterministicSeed, mockStore, server } from './index';

const BASE = 'https://api.tezgah.app';

describe('@tezgah/mocks (Deterministic Seed & MSW Node Server)', () => {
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

  it('produces 100% deterministic data across runs with 3 tenants, 40-60 products, 250-400 customers, 1500+ orders, and harvest seasonality', () => {
    const runA = generateDeterministicSeed(20261128);
    const runB = generateDeterministicSeed(20261128);

    expect(runA.tenants.map((t) => t.id)).toEqual(runB.tenants.map((t) => t.id));
    expect(runA.orders[0]?.id).toBe(runB.orders[0]?.id);
    expect(runA.tenants).toHaveLength(3);

    for (const stat of runA.stats) {
      expect(stat.productsCount).toBeGreaterThanOrEqual(40);
      expect(stat.productsCount).toBeLessThanOrEqual(60);
      expect(stat.customersCount).toBeGreaterThanOrEqual(250);
      expect(stat.customersCount).toBeLessThanOrEqual(400);
      expect(stat.ordersCount).toBeGreaterThanOrEqual(1500);
    }

    // Verify Ayvalık harvest seasonality (Nov-Jan has >45% of annual orders)
    const ayvalikTenant = runA.tenants[0];
    if (!ayvalikTenant) throw new Error('Expected Ayvalık tenant');
    const ayvalikOrders = runA.orders.filter((o) => o.tenantId === ayvalikTenant.id);
    const harvestSeasonOrders = ayvalikOrders.filter((o) => {
      const month = new Date(o.createdAt).getUTCMonth(); // 10=Nov, 11=Dec, 0=Jan
      return month === 10 || month === 11 || month === 0;
    });
    expect(harvestSeasonOrders.length / ayvalikOrders.length).toBeGreaterThan(0.45);
  });

  it('paginates orders with cursor without skipping or duplicating any record', async () => {
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Expected Ayvalık tenant');
    const expectedFirst75 = mockStore.db.orders
      .filter((o) => o.tenantId === ayvalik.id)
      .slice(0, 75)
      .map((o) => o.id);

    const collectedIds: string[] = [];
    let cursor: string | null = null;

    for (let pageIdx = 0; pageIdx < 3; pageIdx += 1) {
      const qs = new URLSearchParams({ limit: '25' });
      if (cursor) qs.set('cursor', cursor);

      const res = await fetch(`${BASE}/api/admin/orders?${qs.toString()}`, {
        headers: { 'X-Tenant-Id': ayvalik.id },
      });
      expect(res.status).toBe(200);
      const body = (await res.json()) as {
        items: Array<{ id: string }>;
        nextCursor: string | null;
        hasMore: boolean;
      };
      expect(body.items).toHaveLength(25);
      expect(body.hasMore).toBe(true);
      collectedIds.push(...body.items.map((i) => i.id));
      cursor = body.nextCursor;
    }

    expect(new Set(collectedIds).size).toBe(75);
    expect(collectedIds).toEqual(expectedFirst75);
  });

  it('enforces strict tenant isolation: querying another tenant record returns 404 Problem Details', async () => {
    const ayvalik = mockStore.db.tenants[0];
    const berlin = mockStore.db.tenants[2];
    if (!ayvalik || !berlin) throw new Error('Expected tenants');

    const berlinOrder = mockStore.db.orders.find((o) => o.tenantId === berlin.id);
    const berlinProduct = mockStore.db.products.find((p) => p.tenantId === berlin.id);
    const berlinCustomer = mockStore.db.customers.find((c) => c.tenantId === berlin.id);
    if (!berlinOrder || !berlinProduct || !berlinCustomer) {
      throw new Error('Expected Berlin tenant records in seed data');
    }

    // Request Berlin records using Ayvalık X-Tenant-Id
    const orderRes = await fetch(`${BASE}/api/admin/orders/${berlinOrder.id}`, {
      headers: { 'X-Tenant-Id': ayvalik.id },
    });
    expect(orderRes.status).toBe(404);
    expect(ProblemDetailsSchema.parse(await orderRes.json()).status).toBe(404);

    const productRes = await fetch(`${BASE}/api/admin/products/${berlinProduct.id}`, {
      headers: { 'X-Tenant-Id': ayvalik.id },
    });
    expect(productRes.status).toBe(404);

    const customerRes = await fetch(`${BASE}/api/admin/customers/${berlinCustomer.id}`, {
      headers: { 'X-Tenant-Id': ayvalik.id },
    });
    expect(customerRes.status).toBe(404);

    // Missing X-Tenant-Id returns 401
    const unauthRes = await fetch(`${BASE}/api/admin/dashboard`);
    expect(unauthRes.status).toBe(401);
  });

  it('enforces RBAC permissions (staff gets 403 on price change) and returns 422 Problem Details on invalid input', async () => {
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Expected Ayvalık tenant');
    const product = mockStore.db.products.find((p) => p.tenantId === ayvalik.id);
    if (!product) throw new Error('Expected Ayvalık product');
    const variant = product.variants[0];
    if (!variant) throw new Error('Expected Ayvalık variant');

    // 1. Staff attempts to change price -> 403 Forbidden
    const staffRes = await fetch(
      `${BASE}/api/admin/products/${product.id}/variants/${variant.id}/price`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': ayvalik.id,
          'X-Actor-Role': 'staff',
        },
        body: JSON.stringify({ price: { amount: 79000, currency: 'TRY' } }),
      },
    );
    expect(staffRes.status).toBe(403);
    const forbiddenProblem = ProblemDetailsSchema.parse(await staffRes.json());
    expect(forbiddenProblem.status).toBe(403);

    // 2. Owner sends float price -> 422 Validation Error with field errors
    const invalidRes = await fetch(
      `${BASE}/api/admin/products/${product.id}/variants/${variant.id}/price`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': ayvalik.id,
          'X-Actor-Role': 'owner',
        },
        body: JSON.stringify({ price: { amount: 790.55, currency: 'TRY' } }),
      },
    );
    expect(invalidRes.status).toBe(422);
    const validationProblem = ProblemDetailsSchema.parse(await invalidRes.json());
    expect(validationProblem.errors?.[0]?.field).toContain('price.amount');

    // 3. Owner sends valid integer minor units -> 200 OK
    const validRes = await fetch(
      `${BASE}/api/admin/products/${product.id}/variants/${variant.id}/price`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Tenant-Id': ayvalik.id,
          'X-Actor-Role': 'owner',
        },
        body: JSON.stringify({
          price: { amount: 79000, currency: 'TRY' },
          compareAtPrice: { amount: 85000, currency: 'TRY' },
        }),
      },
    );
    expect(validRes.status).toBe(200);
    const updatedProduct = ProductSchema.parse(await validRes.json());
    expect(updatedProduct.variants[0]?.price.amount).toBe(79000);
  });

  it('enforces stock reservation limits, expires reservations returning stock, and handles idempotent order, payment, and refund creation', async () => {
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Expected Ayvalık tenant');
    const product = mockStore.db.products.find((p) => p.tenantId === ayvalik.id);
    if (!product) throw new Error('Expected Ayvalık product');
    const variant = product.variants[0];
    if (!variant) throw new Error('Expected Ayvalık variant');
    const invBefore = mockStore.db.inventoryLevels.find((i) => i.variantId === variant.id);
    if (!invBefore) throw new Error('Expected inventory level');
    const initialAvailable = invBefore.available;

    // 1. Requesting more than available stock returns 409
    const excessiveRes = await fetch(`${BASE}/api/store/${ayvalik.slug}/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        variantId: variant.id,
        quantity: initialAvailable + 10,
      }),
    });
    expect(excessiveRes.status).toBe(409);

    // 2. Reserve 3 units in a cart -> available decreases by 3
    const cartRes1 = await fetch(`${BASE}/api/store/${ayvalik.slug}/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        variantId: variant.id,
        quantity: 3,
      }),
    });
    expect(cartRes1.status).toBe(200);
    const expiringCart = CartSchema.parse(await cartRes1.json());
    expect(invBefore.available).toBe(initialAvailable - 3);

    // 3. Advance clock by 20 minutes -> reservation expires and stock is restored
    mockStore.advanceTimeMs(20 * 60 * 1000);
    expect(invBefore.available).toBe(initialAvailable);

    // Attempting to place an order with the expired cart returns 409
    const expiredOrderRes = await fetch(`${BASE}/api/store/${ayvalik.slug}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-expired-order-001',
      },
      body: JSON.stringify({
        cartId: expiringCart.id,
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

    // 4. Create a fresh cart reservation and test idempotent order creation
    const cartRes2 = await fetch(`${BASE}/api/store/${ayvalik.slug}/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        variantId: variant.id,
        quantity: 2,
      }),
    });
    const activeCart = CartSchema.parse(await cartRes2.json());
    const ordersCountBefore = mockStore.db.orders.length;

    const orderPayload = {
      cartId: activeCart.id,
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

    const orderResA = await fetch(`${BASE}/api/store/${ayvalik.slug}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-live-order-001',
      },
      body: JSON.stringify(orderPayload),
    });
    expect(orderResA.status).toBe(201);
    const createdOrderA = OrderSchema.parse(await orderResA.json());
    expect(mockStore.db.orders.length).toBe(ordersCountBefore + 1);

    // Repeating with the exact same Idempotency-Key returns the identical order without creating a 2nd record
    const orderResB = await fetch(`${BASE}/api/store/${ayvalik.slug}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-live-order-001',
      },
      body: JSON.stringify(orderPayload),
    });
    expect(orderResB.status).toBe(201);
    const createdOrderB = OrderSchema.parse(await orderResB.json());
    expect(createdOrderB.id).toBe(createdOrderA.id);
    expect(mockStore.db.orders.length).toBe(ordersCountBefore + 1);

    // 5. Idempotent payment initiation transitions order from pending -> paid
    const payResA = await fetch(`${BASE}/api/store/${ayvalik.slug}/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-live-payment-001',
      },
      body: JSON.stringify({ orderId: createdOrderA.id, provider: 'iyzico' }),
    });
    expect(payResA.status).toBe(201);
    const paymentA = PaymentSchema.parse(await payResA.json());

    const payResB = await fetch(`${BASE}/api/store/${ayvalik.slug}/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'idem-live-payment-001',
      },
      body: JSON.stringify({ orderId: createdOrderA.id, provider: 'iyzico' }),
    });
    expect(PaymentSchema.parse(await payResB.json()).id).toBe(paymentA.id);

    // 6. Idempotent refund creation transitions order from paid -> refunded
    const refResA = await fetch(`${BASE}/api/admin/refunds`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-Id': ayvalik.id,
        'Idempotency-Key': 'idem-live-refund-001',
      },
      body: JSON.stringify({
        orderId: createdOrderA.id,
        paymentId: paymentA.id,
        amount: createdOrderA.grandTotal,
        reason: 'customer_withdrawal',
      }),
    });
    expect(refResA.status).toBe(201);
    const refundA = RefundSchema.parse(await refResA.json());

    const refResB = await fetch(`${BASE}/api/admin/refunds`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tenant-Id': ayvalik.id,
        'Idempotency-Key': 'idem-live-refund-001',
      },
      body: JSON.stringify({
        orderId: createdOrderA.id,
        paymentId: paymentA.id,
        amount: createdOrderA.grandTotal,
        reason: 'customer_withdrawal',
      }),
    });
    expect(RefundSchema.parse(await refResB.json()).id).toBe(refundA.id);
  });

  it('supports remaining admin, storefront, order transition, and scenario injection endpoints (?__scenario=slow|error|empty)', async () => {
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Expected Ayvalık tenant');
    const headers = { 'X-Tenant-Id': ayvalik.id, 'Content-Type': 'application/json' };

    // Health check
    const healthRes = await fetch(`${BASE}/api/health`);
    expect(healthRes.status).toBe(200);

    // Dashboard summary
    const dashRes = await fetch(`${BASE}/api/admin/dashboard`, { headers });
    expect(dashRes.status).toBe(200);
    expect(DashboardSummarySchema.parse(await dashRes.json()).tenantId).toBe(ayvalik.id);

    // Scenario injection: error (500) & empty & slow
    const errScenRes = await fetch(`${BASE}/api/admin/orders?__scenario=error`, { headers });
    expect(errScenRes.status).toBe(500);

    const emptyScenRes = await fetch(`${BASE}/api/admin/orders?__scenario=empty`, { headers });
    expect(((await emptyScenRes.json()) as { items: unknown[] }).items).toEqual([]);

    const slowScenRes = await fetch(`${BASE}/api/admin/team?__scenario=slow`, { headers });
    expect(slowScenRes.status).toBe(200);

    // Order transition valid (pending -> paid) & invalid (paid -> delivered)
    const pendingOrd = mockStore.db.orders.find(
      (o) => o.tenantId === ayvalik.id && o.status === 'pending',
    );
    if (!pendingOrd) throw new Error('Expected pending order');
    const transOk = await fetch(`${BASE}/api/admin/orders/${pendingOrd.id}/transition`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ toStatus: 'paid' }),
    });
    expect(transOk.status).toBe(200);

    const transInvalid = await fetch(`${BASE}/api/admin/orders/${pendingOrd.id}/transition`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ toStatus: 'delivered' }),
    });
    expect(transInvalid.status).toBe(409);

    // Inventory list & adjust
    const invListRes = await fetch(`${BASE}/api/admin/inventory?limit=5`, { headers });
    expect(invListRes.status).toBe(200);
    const invPage = (await invListRes.json()) as { items: unknown[] };
    const firstInv = InventoryLevelSchema.parse(invPage.items[0]);

    const adjRes = await fetch(`${BASE}/api/admin/inventory/adjust`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        variantId: firstInv.variantId,
        deltaOnHand: 10,
        reason: 'Yeni hasat dolum girişi',
      }),
    });
    expect(adjRes.status).toBe(200);

    // Customers, payments, refunds, settings, audit
    const custListRes = await fetch(`${BASE}/api/admin/customers?limit=5&search=a`, { headers });
    expect(custListRes.status).toBe(200);
    const firstCust = CustomerSchema.parse(
      ((await custListRes.json()) as { items: unknown[] }).items[0],
    );
    const custDetailRes = await fetch(`${BASE}/api/admin/customers/${firstCust.id}`, { headers });
    expect(custDetailRes.status).toBe(200);

    expect((await fetch(`${BASE}/api/admin/payments?limit=5`, { headers })).status).toBe(200);
    expect((await fetch(`${BASE}/api/admin/refunds?limit=5`, { headers })).status).toBe(200);
    expect((await fetch(`${BASE}/api/admin/audit?limit=5`, { headers })).status).toBe(200);

    const settingsGet = await fetch(`${BASE}/api/admin/settings`, { headers });
    expect(TenantSchema.parse(await settingsGet.json()).slug).toBe(ayvalik.slug);

    const settingsPatch = await fetch(`${BASE}/api/admin/settings`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ name: 'Ayvalık Zeytin & Sabun Evi Koop.' }),
    });
    expect(TenantSchema.parse(await settingsPatch.json()).name).toBe(
      'Ayvalık Zeytin & Sabun Evi Koop.',
    );

    // Storefront catalog, product detail, and order tracking
    const catalogRes = await fetch(`${BASE}/api/store/${ayvalik.slug}/catalog?limit=5`);
    expect(catalogRes.status).toBe(200);
    const catalogData = (await catalogRes.json()) as {
      products: { items: Array<{ slug: string }> };
    };
    const firstSlug = catalogData.products.items[0]?.slug ?? 'erken-hasat-zeytinyagi-1';

    const sfProdRes = await fetch(`${BASE}/api/store/${ayvalik.slug}/products/${firstSlug}`);
    expect(sfProdRes.status).toBe(200);

    const trackRes = await fetch(`${BASE}/api/store/${ayvalik.slug}/orders/${pendingOrd.id}`);
    expect(trackRes.status).toBe(200);

    // Edge cases: missing Idempotency-Key (400), unknown storefront slug (404), filtering orders by status & search
    const filteredOrdersRes = await fetch(
      `${BASE}/api/admin/orders?status=paid&search=AYV&sortDir=asc&__delayMs=5`,
      { headers },
    );
    expect(filteredOrdersRes.status).toBe(200);

    const missingIdemOrder = await fetch(`${BASE}/api/store/${ayvalik.slug}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(missingIdemOrder.status).toBe(400);

    const missingIdemPayment = await fetch(`${BASE}/api/store/${ayvalik.slug}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(missingIdemPayment.status).toBe(400);

    const missingIdemRefund = await fetch(`${BASE}/api/admin/refunds`, {
      method: 'POST',
      headers,
      body: JSON.stringify({}),
    });
    expect(missingIdemRefund.status).toBe(400);

    const unknownStoreCatalog = await fetch(`${BASE}/api/store/unknown-store-slug/catalog`);
    expect(unknownStoreCatalog.status).toBe(404);

    const unknownStoreProduct = await fetch(
      `${BASE}/api/store/${ayvalik.slug}/products/non-existent-slug`,
    );
    expect(unknownStoreProduct.status).toBe(404);

    const unknownStoreOrder = await fetch(
      `${BASE}/api/store/${ayvalik.slug}/orders/${pendingOrd.id.replace(/.$/, 'Z')}`,
    );
    expect(unknownStoreOrder.status).toBe(404);
  });
});
