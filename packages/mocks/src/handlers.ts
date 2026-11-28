import { delay, http, HttpResponse } from 'msw';
import {
  CreateRefundBodySchema,
  CursorPaginationQuerySchema,
  InventoryAdjustBodySchema,
  OrderTransitionBodySchema,
  RoleSchema,
  StorefrontCartAddItemBodySchema,
  StorefrontCreateOrderBodySchema,
  StorefrontInitiatePaymentBodySchema,
  TenantIdSchema,
  UpdateTenantSettingsBodySchema,
  VariantPriceUpdateBodySchema,
  can,
  canTransition,
  createMoney,
  createProblemDetails,
  paginateWithCursor,
  toIsoUtcString,
  zodIssuesToProblemDetails,
  type CartLine,
  type Order,
  type OrderLine,
  type Payment,
  type PermissionAction,
  type ProblemDetails,
  type Refund,
  type Role,
  type Tenant,
  type TenantId,
} from '@tezgah/contracts';
import { MockCommerceStore, mockStore } from './store';

function problemResponse(problem: ProblemDetails): HttpResponse<ProblemDetails> {
  return HttpResponse.json(problem, {
    status: problem.status,
    headers: { 'Content-Type': 'application/problem+json' },
  });
}

async function applyScenarioMiddleware(
  request: Request,
): Promise<
  | { type: 'continue' }
  | { type: 'empty' }
  | { type: 'response'; response: HttpResponse<ProblemDetails> }
> {
  const url = new URL(request.url);
  const scenario = url.searchParams.get('__scenario') ?? request.headers.get('x-mock-scenario');
  const customDelayMs = Number(url.searchParams.get('__delayMs') ?? '0');

  if (customDelayMs > 0 && !Number.isNaN(customDelayMs)) {
    await delay(Math.min(2000, customDelayMs));
  }

  if (scenario === 'slow') {
    await delay(120);
  } else if (scenario === 'error') {
    return {
      type: 'response',
      response: problemResponse(
        createProblemDetails({
          type: 'https://tezgah.app/problems/injected-error',
          title: 'Injected Scenario Error',
          status: 500,
          detail: 'Simulated server failure triggered via ?__scenario=error.',
          instance: url.pathname,
        }),
      ),
    };
  } else if (scenario === 'empty') {
    return { type: 'empty' };
  }

  return { type: 'continue' };
}

function resolveAdminContext(
  store: MockCommerceStore,
  request: Request,
  requiredPermission?: PermissionAction,
):
  | { ok: true; tenant: Tenant; tenantId: TenantId; role: Role }
  | { ok: false; response: HttpResponse<ProblemDetails> } {
  const url = new URL(request.url);
  const rawTenantId = request.headers.get('x-tenant-id');
  if (!rawTenantId) {
    return {
      ok: false,
      response: problemResponse(
        createProblemDetails({
          type: 'https://tezgah.app/problems/missing-tenant',
          title: 'Missing X-Tenant-Id Header',
          status: 401,
          detail: 'Admin API requests require an X-Tenant-Id header.',
          instance: url.pathname,
        }),
      ),
    };
  }

  const parsedTenantId = TenantIdSchema.safeParse(rawTenantId);
  if (!parsedTenantId.success) {
    return {
      ok: false,
      response: problemResponse(
        zodIssuesToProblemDetails(parsedTenantId.error.issues, url.pathname),
      ),
    };
  }

  const tenant = store.db.tenants.find((t) => t.id === parsedTenantId.data);
  if (!tenant) {
    return {
      ok: false,
      response: problemResponse(
        createProblemDetails({
          title: 'Tenant Not Found',
          status: 404,
          detail: `Tenant ${rawTenantId} was not found.`,
          instance: url.pathname,
        }),
      ),
    };
  }

  const rawRole = request.headers.get('x-actor-role') ?? 'owner';
  const parsedRole = RoleSchema.safeParse(rawRole);
  const role: Role = parsedRole.success ? parsedRole.data : 'owner';

  if (requiredPermission && !can(role, requiredPermission)) {
    return {
      ok: false,
      response: problemResponse(
        createProblemDetails({
          type: 'https://tezgah.app/problems/forbidden',
          title: 'Insufficient Role Permissions',
          status: 403,
          detail: `Role '${role}' is not permitted to perform '${requiredPermission}'.`,
          instance: url.pathname,
        }),
      ),
    };
  }

  return { ok: true, tenant, tenantId: tenant.id, role };
}

function parseQuery(request: Request) {
  const url = new URL(request.url);
  const rawObj: Record<string, string> = {};
  for (const [k, v] of url.searchParams.entries()) {
    if (!k.startsWith('__')) {
      rawObj[k] = v;
    }
  }
  return CursorPaginationQuerySchema.safeParse(rawObj);
}

export function createMockHandlers(store: MockCommerceStore = mockStore) {
  return [
    // Health endpoint
    http.get('*/api/health', () => {
      return HttpResponse.json({
        status: 'ok',
        service: 'tezgah-mock-api',
        tenantsCount: store.db.tenants.length,
      });
    }),

    // =======================================================================
    // ADMIN ENDPOINTS
    // =======================================================================
    http.get('*/api/admin/dashboard', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request, 'order:read');
      if (!ctx.ok) return ctx.response;

      const summary = store.computeDashboardSummary(ctx.tenantId);
      return HttpResponse.json(summary);
    }),

    http.get('*/api/admin/orders', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;
      if (scen.type === 'empty') {
        return HttpResponse.json({ items: [], nextCursor: null, hasMore: false });
      }

      const ctx = resolveAdminContext(store, request, 'order:read');
      if (!ctx.ok) return ctx.response;

      const q = parseQuery(request);
      if (!q.success) {
        return problemResponse(
          zodIssuesToProblemDetails(q.error.issues, new URL(request.url).pathname),
        );
      }

      let filtered = store.db.orders.filter((o) => o.tenantId === ctx.tenantId);
      if (q.data.status) {
        filtered = filtered.filter((o) => o.status === q.data.status);
      }
      if (q.data.search) {
        const needle = q.data.search.toLowerCase();
        filtered = filtered.filter(
          (o) =>
            o.orderNumber.toLowerCase().includes(needle) ||
            o.customerNameSnapshot.toLowerCase().includes(needle),
        );
      }
      if (q.data.sortDir === 'asc') {
        filtered = [...filtered].reverse();
      }

      return HttpResponse.json(
        paginateWithCursor(filtered, { cursor: q.data.cursor, limit: q.data.limit }),
      );
    }),

    http.get('*/api/admin/orders/:orderId', async ({ request, params }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request, 'order:read');
      if (!ctx.ok) return ctx.response;

      const orderId = String(params['orderId']);
      const order = store.db.orders.find((o) => o.id === orderId && o.tenantId === ctx.tenantId);
      if (!order) {
        return problemResponse(
          createProblemDetails({
            title: 'Order Not Found',
            status: 404,
            detail: `Order '${orderId}' was not found in this tenant.`,
            instance: new URL(request.url).pathname,
          }),
        );
      }

      return HttpResponse.json(order);
    }),

    http.post('*/api/admin/orders/:orderId/transition', async ({ request, params }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request, 'order:transition');
      if (!ctx.ok) return ctx.response;

      const url = new URL(request.url);
      const orderId = String(params['orderId']);
      const order = store.db.orders.find((o) => o.id === orderId && o.tenantId === ctx.tenantId);
      if (!order) {
        return problemResponse(
          createProblemDetails({
            title: 'Order Not Found',
            status: 404,
            detail: `Order '${orderId}' was not found in this tenant.`,
            instance: url.pathname,
          }),
        );
      }

      const rawBody = await request.json().catch(() => ({}));
      const parsedBody = OrderTransitionBodySchema.safeParse(rawBody);
      if (!parsedBody.success) {
        return problemResponse(zodIssuesToProblemDetails(parsedBody.error.issues, url.pathname));
      }

      if (!canTransition(order.status, parsedBody.data.toStatus)) {
        return problemResponse(
          createProblemDetails({
            type: 'https://tezgah.app/problems/invalid-order-transition',
            title: 'Invalid Order State Transition',
            status: 409,
            detail: `Cannot transition order from '${order.status}' to '${parsedBody.data.toStatus}'.`,
            instance: url.pathname,
          }),
        );
      }

      const previousStatus = order.status;
      order.status = parsedBody.data.toStatus;
      order.updatedAt = toIsoUtcString(store.nowMs());

      store.db.auditEvents.unshift({
        id: store.nextId('evt'),
        tenantId: ctx.tenantId,
        actorUserId:
          store.db.memberships.find((m) => m.tenantId === ctx.tenantId)?.userId ??
          store.nextId('usr'),
        actorName: 'Admin Operator',
        actorRole: ctx.role,
        entityType: 'order',
        entityId: order.id,
        action: 'order.status.transition',
        before: { status: previousStatus },
        after: { status: order.status },
        createdAt: order.updatedAt,
      });

      return HttpResponse.json(order);
    }),

    http.get('*/api/admin/products', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;
      if (scen.type === 'empty') {
        return HttpResponse.json({ items: [], nextCursor: null, hasMore: false });
      }

      const ctx = resolveAdminContext(store, request, 'product:read');
      if (!ctx.ok) return ctx.response;

      const q = parseQuery(request);
      if (!q.success) {
        return problemResponse(
          zodIssuesToProblemDetails(q.error.issues, new URL(request.url).pathname),
        );
      }

      let filtered = store.db.products.filter((p) => p.tenantId === ctx.tenantId);
      if (q.data.search) {
        const needle = q.data.search.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.title.toLowerCase().includes(needle) ||
            p.variants.some((v) => v.sku.toLowerCase().includes(needle)),
        );
      }

      return HttpResponse.json(
        paginateWithCursor(filtered, { cursor: q.data.cursor, limit: q.data.limit }),
      );
    }),

    http.get('*/api/admin/products/:productId', async ({ request, params }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request, 'product:read');
      if (!ctx.ok) return ctx.response;

      const productId = String(params['productId']);
      const product = store.db.products.find(
        (p) => p.id === productId && p.tenantId === ctx.tenantId,
      );
      if (!product) {
        return problemResponse(
          createProblemDetails({
            title: 'Product Not Found',
            status: 404,
            detail: `Product '${productId}' was not found in this tenant.`,
            instance: new URL(request.url).pathname,
          }),
        );
      }

      return HttpResponse.json(product);
    }),

    http.patch(
      '*/api/admin/products/:productId/variants/:variantId/price',
      async ({ request, params }) => {
        const scen = await applyScenarioMiddleware(request);
        if (scen.type === 'response') return scen.response;

        // Staff role is strictly denied by can('staff', 'product:price:update') -> 403
        const ctx = resolveAdminContext(store, request, 'product:price:update');
        if (!ctx.ok) return ctx.response;

        const url = new URL(request.url);
        const productId = String(params['productId']);
        const variantId = String(params['variantId']);
        const product = store.db.products.find(
          (p) => p.id === productId && p.tenantId === ctx.tenantId,
        );
        if (!product) {
          return problemResponse(
            createProblemDetails({
              title: 'Product Not Found',
              status: 404,
              detail: `Product '${productId}' was not found in this tenant.`,
              instance: url.pathname,
            }),
          );
        }

        const variant = product.variants.find((v) => v.id === variantId);
        if (!variant) {
          return problemResponse(
            createProblemDetails({
              title: 'Variant Not Found',
              status: 404,
              detail: `Variant '${variantId}' was not found on product '${productId}'.`,
              instance: url.pathname,
            }),
          );
        }

        const rawBody = await request.json().catch(() => ({}));
        const parsedBody = VariantPriceUpdateBodySchema.safeParse(rawBody);
        if (!parsedBody.success) {
          return problemResponse(zodIssuesToProblemDetails(parsedBody.error.issues, url.pathname));
        }

        const oldPrice = variant.price;
        variant.price = parsedBody.data.price;
        if (parsedBody.data.compareAtPrice) {
          variant.compareAtPrice = parsedBody.data.compareAtPrice;
        }
        product.updatedAt = toIsoUtcString(store.nowMs());

        store.db.auditEvents.unshift({
          id: store.nextId('evt'),
          tenantId: ctx.tenantId,
          actorUserId:
            store.db.memberships.find((m) => m.tenantId === ctx.tenantId)?.userId ??
            store.nextId('usr'),
          actorName: 'Admin Operator',
          actorRole: ctx.role,
          entityType: 'variant',
          entityId: variant.id,
          action: 'variant.price.update',
          before: { price: oldPrice },
          after: { price: variant.price },
          createdAt: product.updatedAt,
        });

        return HttpResponse.json(product);
      },
    ),

    http.get('*/api/admin/inventory', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;
      if (scen.type === 'empty') {
        return HttpResponse.json({ items: [], nextCursor: null, hasMore: false });
      }

      const ctx = resolveAdminContext(store, request, 'inventory:read');
      if (!ctx.ok) return ctx.response;

      store.purgeExpiredReservations();
      const q = parseQuery(request);
      if (!q.success) {
        return problemResponse(
          zodIssuesToProblemDetails(q.error.issues, new URL(request.url).pathname),
        );
      }

      const items = store.db.inventoryLevels
        .filter((i) => i.tenantId === ctx.tenantId)
        .map((i) => ({ ...i, id: i.variantId }));

      const page = paginateWithCursor(items, { cursor: q.data.cursor, limit: q.data.limit });
      return HttpResponse.json({
        items: page.items.map(({ id: _id, ...rest }) => rest),
        nextCursor: page.nextCursor,
        hasMore: page.hasMore,
      });
    }),

    http.post('*/api/admin/inventory/adjust', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request, 'inventory:adjust');
      if (!ctx.ok) return ctx.response;

      const url = new URL(request.url);
      const rawBody = await request.json().catch(() => ({}));
      const parsedBody = InventoryAdjustBodySchema.safeParse(rawBody);
      if (!parsedBody.success) {
        return problemResponse(zodIssuesToProblemDetails(parsedBody.error.issues, url.pathname));
      }

      const inv = store.db.inventoryLevels.find(
        (i) => i.tenantId === ctx.tenantId && i.variantId === parsedBody.data.variantId,
      );
      if (!inv) {
        return problemResponse(
          createProblemDetails({
            title: 'Inventory Level Not Found',
            status: 404,
            detail: `Variant '${parsedBody.data.variantId}' was not found in this tenant.`,
            instance: url.pathname,
          }),
        );
      }

      const nextOnHand = inv.onHand + parsedBody.data.deltaOnHand;
      if (nextOnHand < inv.reserved) {
        return problemResponse(
          createProblemDetails({
            type: 'https://tezgah.app/problems/insufficient-stock',
            title: 'Invalid Stock Adjustment',
            status: 422,
            detail: 'On-hand stock cannot be reduced below currently reserved quantity.',
            instance: url.pathname,
          }),
        );
      }

      inv.onHand = nextOnHand;
      inv.available = inv.onHand - inv.reserved;
      inv.updatedAt = toIsoUtcString(store.nowMs());
      return HttpResponse.json(inv);
    }),

    http.get('*/api/admin/customers', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;
      if (scen.type === 'empty') {
        return HttpResponse.json({ items: [], nextCursor: null, hasMore: false });
      }

      const ctx = resolveAdminContext(store, request, 'customer:read');
      if (!ctx.ok) return ctx.response;

      const q = parseQuery(request);
      if (!q.success) {
        return problemResponse(
          zodIssuesToProblemDetails(q.error.issues, new URL(request.url).pathname),
        );
      }

      let filtered = store.db.customers.filter((c) => c.tenantId === ctx.tenantId);
      if (q.data.search) {
        const needle = q.data.search.toLowerCase();
        filtered = filtered.filter(
          (c) =>
            c.fullName.toLowerCase().includes(needle) || c.email.toLowerCase().includes(needle),
        );
      }

      return HttpResponse.json(
        paginateWithCursor(filtered, { cursor: q.data.cursor, limit: q.data.limit }),
      );
    }),

    http.get('*/api/admin/customers/:customerId', async ({ request, params }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request, 'customer:read');
      if (!ctx.ok) return ctx.response;

      const customerId = String(params['customerId']);
      const customer = store.db.customers.find(
        (c) => c.id === customerId && c.tenantId === ctx.tenantId,
      );
      if (!customer) {
        return problemResponse(
          createProblemDetails({
            title: 'Customer Not Found',
            status: 404,
            detail: `Customer '${customerId}' was not found in this tenant.`,
            instance: new URL(request.url).pathname,
          }),
        );
      }

      return HttpResponse.json(customer);
    }),

    http.get('*/api/admin/payments', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request, 'order:read');
      if (!ctx.ok) return ctx.response;

      const q = parseQuery(request);
      if (!q.success) {
        return problemResponse(
          zodIssuesToProblemDetails(q.error.issues, new URL(request.url).pathname),
        );
      }

      const filtered = store.db.payments.filter((p) => p.tenantId === ctx.tenantId);
      return HttpResponse.json(
        paginateWithCursor(filtered, { cursor: q.data.cursor, limit: q.data.limit }),
      );
    }),

    http.get('*/api/admin/refunds', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request, 'order:read');
      if (!ctx.ok) return ctx.response;

      const q = parseQuery(request);
      if (!q.success) {
        return problemResponse(
          zodIssuesToProblemDetails(q.error.issues, new URL(request.url).pathname),
        );
      }

      const filtered = store.db.refunds.filter((r) => r.tenantId === ctx.tenantId);
      return HttpResponse.json(
        paginateWithCursor(filtered, { cursor: q.data.cursor, limit: q.data.limit }),
      );
    }),

    http.post('*/api/admin/refunds', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request, 'payment:refund');
      if (!ctx.ok) return ctx.response;

      const url = new URL(request.url);
      const idemKey = request.headers.get('idempotency-key');
      if (!idemKey || idemKey.trim().length < 8) {
        return problemResponse(
          createProblemDetails({
            type: 'https://tezgah.app/problems/missing-idempotency-key',
            title: 'Missing Idempotency-Key Header',
            status: 400,
            detail: 'Refund creation requires an Idempotency-Key header (min 8 chars).',
            instance: url.pathname,
          }),
        );
      }

      const cacheKey = `refund:${ctx.tenantId}:${idemKey}`;
      const cached = store.idempotencyCache.get(cacheKey);
      if (cached) {
        return HttpResponse.json(cached.body, { status: cached.status });
      }

      const rawBody = await request.json().catch(() => ({}));
      const parsedBody = CreateRefundBodySchema.safeParse(rawBody);
      if (!parsedBody.success) {
        return problemResponse(zodIssuesToProblemDetails(parsedBody.error.issues, url.pathname));
      }

      const order = store.db.orders.find(
        (o) => o.id === parsedBody.data.orderId && o.tenantId === ctx.tenantId,
      );
      if (!order) {
        return problemResponse(
          createProblemDetails({
            title: 'Order Not Found',
            status: 404,
            detail: `Order '${parsedBody.data.orderId}' was not found in this tenant.`,
            instance: url.pathname,
          }),
        );
      }

      if (!canTransition(order.status, 'refunded')) {
        return problemResponse(
          createProblemDetails({
            type: 'https://tezgah.app/problems/invalid-order-transition',
            title: 'Order Not Refundable',
            status: 409,
            detail: `Order in status '${order.status}' cannot transition to 'refunded'.`,
            instance: url.pathname,
          }),
        );
      }

      const refund: Refund = {
        id: store.nextId('ref'),
        tenantId: ctx.tenantId,
        orderId: order.id,
        paymentId: parsedBody.data.paymentId,
        amount: parsedBody.data.amount,
        reason: parsedBody.data.reason,
        note: parsedBody.data.note,
        idempotencyKey: idemKey,
        createdAt: toIsoUtcString(store.nowMs()),
      };

      order.status = 'refunded';
      order.updatedAt = refund.createdAt;
      store.db.refunds.unshift(refund);
      store.idempotencyCache.set(cacheKey, {
        status: 201,
        body: refund,
      });

      return HttpResponse.json(refund, { status: 201 });
    }),

    http.get('*/api/admin/team', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request);
      if (!ctx.ok) return ctx.response;

      const items = store.db.memberships.filter((m) => m.tenantId === ctx.tenantId);
      return HttpResponse.json({ items });
    }),

    http.get('*/api/admin/settings', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request);
      if (!ctx.ok) return ctx.response;

      return HttpResponse.json(ctx.tenant);
    }),

    http.patch('*/api/admin/settings', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request, 'tenant:settings:update');
      if (!ctx.ok) return ctx.response;

      const url = new URL(request.url);
      const rawBody = await request.json().catch(() => ({}));
      const parsedBody = UpdateTenantSettingsBodySchema.safeParse(rawBody);
      if (!parsedBody.success) {
        return problemResponse(zodIssuesToProblemDetails(parsedBody.error.issues, url.pathname));
      }

      if (parsedBody.data.name) ctx.tenant.name = parsedBody.data.name;
      if (parsedBody.data.theme) ctx.tenant.theme = parsedBody.data.theme;
      if (parsedBody.data.vatSettings) ctx.tenant.vatSettings = parsedBody.data.vatSettings;

      return HttpResponse.json(ctx.tenant);
    }),

    http.get('*/api/admin/audit', async ({ request }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const ctx = resolveAdminContext(store, request, 'audit:read');
      if (!ctx.ok) return ctx.response;

      const q = parseQuery(request);
      if (!q.success) {
        return problemResponse(
          zodIssuesToProblemDetails(q.error.issues, new URL(request.url).pathname),
        );
      }

      const filtered = store.db.auditEvents.filter((e) => e.tenantId === ctx.tenantId);
      return HttpResponse.json(
        paginateWithCursor(filtered, { cursor: q.data.cursor, limit: q.data.limit }),
      );
    }),

    // =======================================================================
    // STOREFRONT ENDPOINTS (/api/store/:tenantSlug/...)
    // =======================================================================
    http.get('*/api/store/:tenantSlug/catalog', async ({ request, params }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const url = new URL(request.url);
      const tenantSlug = String(params['tenantSlug']);
      const tenant = store.db.tenants.find((t) => t.slug === tenantSlug);
      if (!tenant) {
        return problemResponse(
          createProblemDetails({
            title: 'Storefront Tenant Not Found',
            status: 404,
            detail: `No storefront exists for slug '${tenantSlug}'.`,
            instance: url.pathname,
          }),
        );
      }

      const q = parseQuery(request);
      if (!q.success) {
        return problemResponse(zodIssuesToProblemDetails(q.error.issues, url.pathname));
      }

      const categories = store.db.categories.filter((c) => c.tenantId === tenant.id);
      const activeProducts =
        scen.type === 'empty'
          ? []
          : store.db.products.filter((p) => p.tenantId === tenant.id && p.status === 'active');

      return HttpResponse.json({
        tenant,
        categories,
        products: paginateWithCursor(activeProducts, {
          cursor: q.data.cursor,
          limit: q.data.limit,
        }),
      });
    }),

    http.get('*/api/store/:tenantSlug/products/:productSlug', async ({ request, params }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const url = new URL(request.url);
      const tenantSlug = String(params['tenantSlug']);
      const productSlug = String(params['productSlug']);
      const tenant = store.db.tenants.find((t) => t.slug === tenantSlug);
      if (!tenant) {
        return problemResponse(
          createProblemDetails({
            title: 'Storefront Tenant Not Found',
            status: 404,
            detail: `No storefront exists for slug '${tenantSlug}'.`,
            instance: url.pathname,
          }),
        );
      }

      store.purgeExpiredReservations();
      const product = store.db.products.find(
        (p) => p.tenantId === tenant.id && p.slug === productSlug,
      );
      if (!product) {
        return problemResponse(
          createProblemDetails({
            title: 'Product Not Found',
            status: 404,
            detail: `Product '${productSlug}' was not found in store '${tenantSlug}'.`,
            instance: url.pathname,
          }),
        );
      }

      const availability: Record<string, number> = {};
      for (const v of product.variants) {
        const inv = store.db.inventoryLevels.find(
          (i) => i.tenantId === tenant.id && i.variantId === v.id,
        );
        availability[v.id] = inv ? inv.available : 0;
      }

      return HttpResponse.json({ product, availability });
    }),

    http.post('*/api/store/:tenantSlug/cart/items', async ({ request, params }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const url = new URL(request.url);
      const tenantSlug = String(params['tenantSlug']);
      const tenant = store.db.tenants.find((t) => t.slug === tenantSlug);
      if (!tenant) {
        return problemResponse(
          createProblemDetails({
            title: 'Storefront Tenant Not Found',
            status: 404,
            detail: `No storefront exists for slug '${tenantSlug}'.`,
            instance: url.pathname,
          }),
        );
      }

      store.purgeExpiredReservations();
      const rawBody = await request.json().catch(() => ({}));
      const parsedBody = StorefrontCartAddItemBodySchema.safeParse(rawBody);
      if (!parsedBody.success) {
        return problemResponse(zodIssuesToProblemDetails(parsedBody.error.issues, url.pathname));
      }

      const product = store.db.products.find(
        (p) =>
          p.tenantId === tenant.id && p.variants.some((v) => v.id === parsedBody.data.variantId),
      );
      const variant = product?.variants.find((v) => v.id === parsedBody.data.variantId);
      const inv = store.db.inventoryLevels.find(
        (i) => i.tenantId === tenant.id && i.variantId === parsedBody.data.variantId,
      );

      if (!product || !variant || !inv) {
        return problemResponse(
          createProblemDetails({
            title: 'Variant Not Found',
            status: 404,
            detail: `Variant '${parsedBody.data.variantId}' was not found in store '${tenantSlug}'.`,
            instance: url.pathname,
          }),
        );
      }

      if (parsedBody.data.quantity > inv.available) {
        return problemResponse(
          createProblemDetails({
            type: 'https://tezgah.app/problems/insufficient-stock',
            title: 'Insufficient Available Stock',
            status: 409,
            detail: `Requested quantity (${parsedBody.data.quantity}) exceeds available stock (${inv.available}).`,
            instance: url.pathname,
          }),
        );
      }

      const cartId =
        parsedBody.data.cartId ?? `crt_${store.nowMs()}_${store.db.reservations.length + 1}`;
      const expiresAt = toIsoUtcString(store.nowMs() + 15 * 60 * 1000); // 15-minute reservation TTL
      const createdAt = toIsoUtcString(store.nowMs());

      // Reserve stock immediately
      inv.reserved += parsedBody.data.quantity;
      inv.available = inv.onHand - inv.reserved;
      inv.updatedAt = createdAt;

      store.db.reservations.push({
        id: `res_${store.nowMs()}_${store.db.reservations.length + 1}`,
        tenantId: tenant.id,
        cartId,
        variantId: variant.id,
        quantity: parsedBody.data.quantity,
        expiresAt,
        createdAt,
      });

      const existingCart = store.carts.get(cartId);
      const lines: CartLine[] = existingCart ? [...existingCart.lines] : [];
      lines.push({
        variantId: variant.id,
        productId: product.id,
        sku: variant.sku,
        productTitle: product.title,
        variantTitle: variant.title,
        quantity: parsedBody.data.quantity,
        unitPrice: variant.price,
        lineTotal: createMoney(
          variant.price.amount * parsedBody.data.quantity,
          tenant.defaultCurrency,
        ),
        reservationExpiresAt: expiresAt,
      });

      const subtotalMinor = lines.reduce((sum, l) => sum + l.lineTotal.amount, 0);
      const vatMinor = Math.round((subtotalMinor * product.vatRatePercent) / 100);
      const cart = {
        id: cartId,
        tenantId: tenant.id,
        currency: tenant.defaultCurrency,
        lines,
        subtotal: createMoney(subtotalMinor, tenant.defaultCurrency),
        vatTotal: createMoney(vatMinor, tenant.defaultCurrency),
        shippingTotal: createMoney(0, tenant.defaultCurrency),
        grandTotal: createMoney(subtotalMinor + vatMinor, tenant.defaultCurrency),
        updatedAt: createdAt,
      };
      store.carts.set(cartId, cart);

      return HttpResponse.json(cart);
    }),

    http.post('*/api/store/:tenantSlug/orders', async ({ request, params }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const url = new URL(request.url);
      const tenantSlug = String(params['tenantSlug']);
      const tenant = store.db.tenants.find((t) => t.slug === tenantSlug);
      if (!tenant) {
        return problemResponse(
          createProblemDetails({
            title: 'Storefront Tenant Not Found',
            status: 404,
            detail: `No storefront exists for slug '${tenantSlug}'.`,
            instance: url.pathname,
          }),
        );
      }

      const idemKey = request.headers.get('idempotency-key');
      if (!idemKey || idemKey.trim().length < 8) {
        return problemResponse(
          createProblemDetails({
            type: 'https://tezgah.app/problems/missing-idempotency-key',
            title: 'Missing Idempotency-Key Header',
            status: 400,
            detail: 'Order creation requires an Idempotency-Key header (min 8 chars).',
            instance: url.pathname,
          }),
        );
      }

      const cacheKey = `order:${tenant.id}:${idemKey}`;
      const cached = store.idempotencyCache.get(cacheKey);
      if (cached) {
        return HttpResponse.json(cached.body, { status: cached.status });
      }

      store.purgeExpiredReservations();
      const rawBody = await request.json().catch(() => ({}));
      const parsedBody = StorefrontCreateOrderBodySchema.safeParse(rawBody);
      if (!parsedBody.success) {
        return problemResponse(zodIssuesToProblemDetails(parsedBody.error.issues, url.pathname));
      }

      const cart = store.carts.get(parsedBody.data.cartId);
      if (!cart || cart.tenantId !== tenant.id || cart.lines.length === 0) {
        return problemResponse(
          createProblemDetails({
            title: 'Cart Not Found or Empty',
            status: 404,
            detail: `Cart '${parsedBody.data.cartId}' was not found for store '${tenantSlug}'.`,
            instance: url.pathname,
          }),
        );
      }

      // Check that active reservations still exist for this cart
      const activeCartReservations = store.db.reservations.filter((r) => r.cartId === cart.id);
      if (activeCartReservations.length === 0) {
        return problemResponse(
          createProblemDetails({
            type: 'https://tezgah.app/problems/reservation-expired',
            title: 'Cart Stock Reservation Expired',
            status: 409,
            detail: 'Your cart reservation has expired and stock was returned to inventory.',
            instance: url.pathname,
          }),
        );
      }

      // Convert reserved stock into committed deduction
      for (const res of activeCartReservations) {
        const inv = store.db.inventoryLevels.find(
          (i) => i.tenantId === tenant.id && i.variantId === res.variantId,
        );
        if (inv) {
          inv.onHand = Math.max(0, inv.onHand - res.quantity);
          inv.reserved = Math.max(0, inv.reserved - res.quantity);
          inv.available = inv.onHand - inv.reserved;
        }
      }
      store.db.reservations = store.db.reservations.filter((r) => r.cartId !== cart.id);

      const nowIso = toIsoUtcString(store.nowMs());
      const customerId = store.nextId('cus');
      const orderLines: OrderLine[] = cart.lines.map((l) => {
        const vatMinor = Math.round(
          (l.lineTotal.amount * tenant.vatSettings.foodRatePercent) / 100,
        );
        return {
          variantId: l.variantId,
          productId: l.productId,
          sku: l.sku,
          productTitleSnapshot: l.productTitle,
          variantTitleSnapshot: l.variantTitle,
          quantity: l.quantity,
          unitPriceSnapshot: l.unitPrice,
          vatRatePercent: tenant.vatSettings.foodRatePercent,
          lineSubtotal: l.lineTotal,
          lineVat: createMoney(vatMinor, tenant.defaultCurrency),
          lineTotal: createMoney(l.lineTotal.amount + vatMinor, tenant.defaultCurrency),
        };
      });

      const order: Order = {
        id: store.nextId('ord'),
        tenantId: tenant.id,
        orderNumber: `${tenant.slug.slice(0, 3).toUpperCase()}-${20000 + store.db.orders.length + 1}`,
        customerId,
        customerNameSnapshot: parsedBody.data.customerFullName,
        customerEmailSnapshot: parsedBody.data.customerEmail,
        shippingAddress: parsedBody.data.shippingAddress,
        status: 'pending',
        lines: orderLines,
        subtotal: cart.subtotal,
        vatTotal: cart.vatTotal,
        shippingTotal: cart.shippingTotal,
        grandTotal: cart.grandTotal,
        note: parsedBody.data.note,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      store.db.orders.unshift(order);
      store.idempotencyCache.set(cacheKey, {
        status: 201,
        body: order,
      });

      return HttpResponse.json(order, { status: 201 });
    }),

    http.post('*/api/store/:tenantSlug/payments', async ({ request, params }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const url = new URL(request.url);
      const tenantSlug = String(params['tenantSlug']);
      const tenant = store.db.tenants.find((t) => t.slug === tenantSlug);
      if (!tenant) {
        return problemResponse(
          createProblemDetails({
            title: 'Storefront Tenant Not Found',
            status: 404,
            detail: `No storefront exists for slug '${tenantSlug}'.`,
            instance: url.pathname,
          }),
        );
      }

      const idemKey = request.headers.get('idempotency-key');
      if (!idemKey || idemKey.trim().length < 8) {
        return problemResponse(
          createProblemDetails({
            type: 'https://tezgah.app/problems/missing-idempotency-key',
            title: 'Missing Idempotency-Key Header',
            status: 400,
            detail: 'Payment initiation requires an Idempotency-Key header (min 8 chars).',
            instance: url.pathname,
          }),
        );
      }

      const cacheKey = `payment:${tenant.id}:${idemKey}`;
      const cached = store.idempotencyCache.get(cacheKey);
      if (cached) {
        return HttpResponse.json(cached.body, { status: cached.status });
      }

      const rawBody = await request.json().catch(() => ({}));
      const parsedBody = StorefrontInitiatePaymentBodySchema.safeParse(rawBody);
      if (!parsedBody.success) {
        return problemResponse(zodIssuesToProblemDetails(parsedBody.error.issues, url.pathname));
      }

      const order = store.db.orders.find(
        (o) => o.id === parsedBody.data.orderId && o.tenantId === tenant.id,
      );
      if (!order) {
        return problemResponse(
          createProblemDetails({
            title: 'Order Not Found',
            status: 404,
            detail: `Order '${parsedBody.data.orderId}' was not found in store '${tenantSlug}'.`,
            instance: url.pathname,
          }),
        );
      }

      const nowIso = toIsoUtcString(store.nowMs());
      const payment: Payment = {
        id: store.nextId('pay'),
        tenantId: tenant.id,
        orderId: order.id,
        provider: parsedBody.data.provider,
        status: 'captured',
        amount: order.grandTotal,
        idempotencyKey: idemKey,
        providerReference: `${parsedBody.data.provider}-live-${store.db.payments.length + 1}`,
        createdAt: nowIso,
      };

      if (canTransition(order.status, 'paid')) {
        order.status = 'paid';
        order.updatedAt = nowIso;
      }

      store.db.payments.unshift(payment);
      store.idempotencyCache.set(cacheKey, {
        status: 201,
        body: payment,
      });

      return HttpResponse.json(payment, { status: 201 });
    }),

    http.get('*/api/store/:tenantSlug/orders/:orderId', async ({ request, params }) => {
      const scen = await applyScenarioMiddleware(request);
      if (scen.type === 'response') return scen.response;

      const url = new URL(request.url);
      const tenantSlug = String(params['tenantSlug']);
      const orderId = String(params['orderId']);
      const tenant = store.db.tenants.find((t) => t.slug === tenantSlug);
      if (!tenant) {
        return problemResponse(
          createProblemDetails({
            title: 'Storefront Tenant Not Found',
            status: 404,
            detail: `No storefront exists for slug '${tenantSlug}'.`,
            instance: url.pathname,
          }),
        );
      }

      const order = store.db.orders.find((o) => o.id === orderId && o.tenantId === tenant.id);
      if (!order) {
        return problemResponse(
          createProblemDetails({
            title: 'Order Not Found',
            status: 404,
            detail: `Order '${orderId}' was not found in store '${tenantSlug}'.`,
            instance: url.pathname,
          }),
        );
      }

      const shipment =
        store.db.shipments.find((s) => s.orderId === order.id && s.tenantId === tenant.id) ?? null;

      return HttpResponse.json({ order, shipment });
    }),
  ];
}

export const handlers = createMockHandlers(mockStore);
