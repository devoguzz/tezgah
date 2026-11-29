import { delay, http, HttpResponse } from 'msw';
import {
  AuthLoginBodySchema,
  AuthSwitchTenantBodySchema,
  BulkOrderTransitionBodySchema,
  BulkProductStatusBodySchema,
  CheckProductSlugQuerySchema,
  CreateRefundBodySchema,
  CursorPaginationQuerySchema,
  DashboardPeriodSchema,
  InventoryAdjustBodySchema,
  OrderTransitionBodySchema,
  StorefrontCartAddItemBodySchema,
  StorefrontCreateOrderBodySchema,
  StorefrontInitiatePaymentBodySchema,
  UpdateInventoryThresholdBodySchema,
  UpdateTenantSettingsBodySchema,
  UpsertProductBodySchema,
  VariantPriceUpdateBodySchema,
  can,
  canTransition,
  computeProductStockStatus,
  computeVariantStockStatus,
  createMoney,
  createProblemDetails,
  paginateWithCursor,
  toIsoUtcString,
  zodIssuesToProblemDetails,
  type AdminInventoryItem,
  type AdminOrderDetail,
  type AdminProductListItem,
  type AdminStockReservationItem,
  type BulkOrderTransitionResponse,
  type CartLine,
  type InventoryLevel,
  type Order,
  type OrderId,
  type OrderLine,
  type Payment,
  type PermissionAction,
  type ProblemDetails,
  type Product,
  type ProductId,
  type Refund,
  type Role,
  type Tenant,
  type TenantId,
  type User,
  type Variant,
} from '@tezgah/contracts';
import { DEMO_DEFAULT_PASSWORD, MockCommerceStore, SESSION_COOKIE_NAME, mockStore } from './store';

function problemResponse(problem: ProblemDetails): HttpResponse<ProblemDetails> {
  return HttpResponse.json(problem, {
    status: problem.status,
    headers: { 'Content-Type': 'application/problem+json' },
  });
}

async function checkScenario(
  request: Request,
): Promise<{ isEmpty: boolean; errorResponse: HttpResponse<ProblemDetails> | null }> {
  const url = new URL(request.url);
  const scenario = url.searchParams.get('__scenario') ?? request.headers.get('x-mock-scenario');
  const customDelayMs = Number(url.searchParams.get('__delayMs') ?? '0');

  if (customDelayMs > 0) {
    await delay(Math.min(2000, customDelayMs));
  }
  if (scenario === 'slow') {
    await delay(120);
  }
  if (scenario === 'error') {
    return {
      isEmpty: false,
      errorResponse: problemResponse(
        createProblemDetails({
          type: 'https://tezgah.app/problems/injected-error',
          title: 'Injected Scenario Error',
          status: 500,
          detail: 'Simulated server failure triggered via ?__scenario=error.',
          instance: url.pathname,
        }),
      ),
    };
  }
  return { isEmpty: scenario === 'empty', errorResponse: null };
}

export interface AdminRequestContext {
  user: User;
  tenant: Tenant;
  tenantId: TenantId;
  role: Role;
  url: URL;
  isEmptyScenario: boolean;
}

/**
 * Resolves the authenticated user, active tenant, and active role strictly from
 * the server-side session cookie (`tezgah_session`). Client headers like X-Tenant-Id
 * or X-Actor-Role are NEVER trusted (ADR 0006).
 */
function withAdminAuth(
  store: MockCommerceStore,
  requiredPermission: PermissionAction | undefined,
  fn: (
    ctx: AdminRequestContext,
    info: { request: Request; params: Record<string, string | readonly string[] | undefined> },
  ) => Promise<Response> | Response,
) {
  return async (info: {
    request: Request;
    params: Record<string, string | readonly string[] | undefined>;
  }): Promise<Response> => {
    const scen = await checkScenario(info.request);
    if (scen.errorResponse) return scen.errorResponse;

    const url = new URL(info.request.url);
    const resolved = store.resolveSessionFromRequest(info.request);
    if (!resolved) {
      return problemResponse(
        createProblemDetails({
          type: 'https://tezgah.app/problems/unauthorized',
          title: 'Authentication Required',
          status: 401,
          detail: 'Valid tezgah_session cookie is required to access Admin API.',
          instance: url.pathname,
        }),
      );
    }

    const { user, activeTenant, activeMembership } = resolved;
    const role = activeMembership.role;

    if (requiredPermission && !can(role, requiredPermission)) {
      return problemResponse(
        createProblemDetails({
          type: 'https://tezgah.app/problems/forbidden',
          title: 'Insufficient Role Permissions',
          status: 403,
          detail: `Role '${role}' is not permitted to perform '${requiredPermission}'.`,
          instance: url.pathname,
        }),
      );
    }

    return fn(
      {
        user,
        tenant: activeTenant,
        tenantId: activeTenant.id,
        role,
        url,
        isEmptyScenario: scen.isEmpty,
      },
      info,
    );
  };
}

function withStorefrontTenant(
  store: MockCommerceStore,
  fn: (
    ctx: { tenant: Tenant; url: URL; isEmptyScenario: boolean },
    info: { request: Request; params: Record<string, string | readonly string[] | undefined> },
  ) => Promise<Response> | Response,
) {
  return async (info: {
    request: Request;
    params: Record<string, string | readonly string[] | undefined>;
  }): Promise<Response> => {
    const scen = await checkScenario(info.request);
    if (scen.errorResponse) return scen.errorResponse;

    const url = new URL(info.request.url);
    const tenantSlug = String(info.params['tenantSlug']);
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

    return fn({ tenant, url, isEmptyScenario: scen.isEmpty }, info);
  };
}

function parseQuery(url: URL) {
  const rawObj: Record<string, string> = {};
  for (const [k, v] of url.searchParams.entries()) {
    if (!k.startsWith('__')) {
      rawObj[k] = v;
    }
  }
  return CursorPaginationQuerySchema.safeParse(rawObj);
}

function enrichOrderDetail(store: MockCommerceStore, order: Order): AdminOrderDetail {
  return {
    ...order,
    payments: store.db.payments.filter(
      (p) => p.tenantId === order.tenantId && p.orderId === order.id,
    ),
    refunds: store.db.refunds.filter(
      (r) => r.tenantId === order.tenantId && r.orderId === order.id,
    ),
    shipments: store.db.shipments.filter(
      (s) => s.tenantId === order.tenantId && s.orderId === order.id,
    ),
    auditEvents: store.db.auditEvents.filter(
      (e) => e.tenantId === order.tenantId && e.entityId === order.id,
    ),
  };
}

function enrichProductListItem(store: MockCommerceStore, product: Product): AdminProductListItem {
  const category = store.db.categories.find(
    (c) => c.tenantId === product.tenantId && c.id === product.categoryId,
  );
  const levels = product.variants
    .map((v) =>
      store.db.inventoryLevels.find(
        (lvl) => lvl.tenantId === product.tenantId && lvl.variantId === v.id,
      ),
    )
    .filter((lvl): lvl is InventoryLevel => lvl !== undefined);

  const { totalAvailable, stockStatus } = computeProductStockStatus(levels);
  return {
    ...product,
    ...(category ? { categoryName: category.name } : {}),
    totalAvailable,
    stockStatus,
  };
}

function enrichInventoryItem(store: MockCommerceStore, inv: InventoryLevel): AdminInventoryItem {
  const product = store.db.products.find(
    (p) => p.tenantId === inv.tenantId && p.variants.some((v) => v.id === inv.variantId),
  );
  const variant = product?.variants.find((v) => v.id === inv.variantId);
  return {
    ...inv,
    ...(product ? { productId: product.id, productTitle: product.title } : {}),
    ...(variant ? { variantTitle: variant.title } : {}),
    stockStatus: computeVariantStockStatus(inv.available, inv.lowStockThreshold),
  };
}

export function createMockHandlers(store: MockCommerceStore = mockStore) {
  return [
    http.get('*/api/health', () =>
      HttpResponse.json({
        status: 'ok',
        service: 'tezgah-mock-api',
        tenantsCount: store.db.tenants.length,
      }),
    ),

    // =======================================================================
    // AUTH & SESSION ENDPOINTS (/api/auth/...)
    // =======================================================================
    http.get('*/api/auth/demo-accounts', () =>
      HttpResponse.json({ items: store.getDemoAccounts() }),
    ),

    http.post('*/api/auth/login', async ({ request }) => {
      const url = new URL(request.url);
      const parsedBody = AuthLoginBodySchema.safeParse(await request.json());
      if (!parsedBody.success) {
        return problemResponse(zodIssuesToProblemDetails(parsedBody.error.issues, url.pathname));
      }

      const user = store.db.users.find(
        (u) => u.email.toLowerCase() === parsedBody.data.email.toLowerCase(),
      );
      if (!user || parsedBody.data.password !== DEMO_DEFAULT_PASSWORD) {
        return problemResponse(
          createProblemDetails({
            type: 'https://tezgah.app/problems/invalid-credentials',
            title: 'Invalid Email or Password',
            status: 401,
            detail: 'E-posta adresi veya şifre hatalı.',
            instance: url.pathname,
          }),
        );
      }

      const session = store.createSessionForUser(user);
      if (!session) {
        return problemResponse(
          createProblemDetails({
            title: 'Session Error',
            status: 500,
            detail: 'Oturum oluşturulamadı.',
            instance: url.pathname,
          }),
        );
      }
      const resolved = store.resolveSessionFromRequest(
        new Request(request.url, {
          headers: { Cookie: `${SESSION_COOKIE_NAME}=${session.token}` },
        }),
      );
      if (!resolved) {
        return problemResponse(
          createProblemDetails({
            title: 'Session Resolution Error',
            status: 500,
            detail: 'Oturum çözümlenemedi.',
            instance: url.pathname,
          }),
        );
      }

      return HttpResponse.json(resolved.sessionPayload, {
        status: 200,
        headers: {
          'Set-Cookie': `${SESSION_COOKIE_NAME}=${encodeURIComponent(session.token)}; Path=/; SameSite=Lax`,
        },
      });
    }),

    http.post('*/api/auth/logout', ({ request }) => {
      const resolved = store.resolveSessionFromRequest(request);
      if (resolved) {
        store.revokedTokens.add(resolved.record.token);
        store.sessions.delete(resolved.record.token);
      }
      store.activeSessionToken = null;
      if (typeof document !== 'undefined') {
        document.cookie = `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
      }
      return HttpResponse.json(
        { ok: true },
        {
          status: 200,
          headers: {
            'Set-Cookie': `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`,
          },
        },
      );
    }),

    http.get(
      '*/api/auth/session',
      withAdminAuth(store, undefined, (_ctx, { request }) => {
        const resolved = store.resolveSessionFromRequest(request);
        if (!resolved) {
          return problemResponse(
            createProblemDetails({
              title: 'Unauthorized',
              status: 401,
              detail: 'Oturum bulunamadı.',
              instance: new URL(request.url).pathname,
            }),
          );
        }
        return HttpResponse.json(resolved.sessionPayload);
      }),
    ),

    http.post(
      '*/api/auth/switch-tenant',
      withAdminAuth(store, undefined, async (ctx, { request }) => {
        const parsedBody = AuthSwitchTenantBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedBody.error.issues, ctx.url.pathname),
          );
        }

        const targetTenant = store.db.tenants.find((t) => t.id === parsedBody.data.tenantId);
        if (!targetTenant) {
          return problemResponse(
            createProblemDetails({
              title: 'Tenant Not Found',
              status: 404,
              detail: `Tenant '${parsedBody.data.tenantId}' was not found.`,
              instance: ctx.url.pathname,
            }),
          );
        }

        const membership = store.db.memberships.find(
          (m) => m.userId === ctx.user.id && m.tenantId === targetTenant.id,
        );
        if (!membership) {
          return problemResponse(
            createProblemDetails({
              type: 'https://tezgah.app/problems/forbidden',
              title: 'Tenant Membership Required',
              status: 403,
              detail: `User '${ctx.user.email}' is not a member of tenant '${targetTenant.name}'.`,
              instance: ctx.url.pathname,
            }),
          );
        }

        const resolved = store.resolveSessionFromRequest(request);
        if (resolved) {
          resolved.record.activeTenantId = targetTenant.id;
        }
        const nextSession = store.createSessionForUser(ctx.user, targetTenant.id);
        const updated = nextSession
          ? store.resolveSessionFromRequest(
              new Request(request.url, {
                headers: { Cookie: `${SESSION_COOKIE_NAME}=${nextSession.token}` },
              }),
            )
          : null;
        if (!nextSession || !updated) {
          return problemResponse(
            createProblemDetails({
              title: 'Session Switch Error',
              status: 500,
              detail: 'Mağaza geçişi yapılamadı.',
              instance: ctx.url.pathname,
            }),
          );
        }
        return HttpResponse.json(updated.sessionPayload, {
          status: 200,
          headers: {
            'Set-Cookie': `${SESSION_COOKIE_NAME}=${encodeURIComponent(nextSession.token)}; Path=/; SameSite=Lax`,
          },
        });
      }),
    ),

    // =======================================================================
    // ADMIN ENDPOINTS (Tenant & Role resolved strictly from session cookie)
    // =======================================================================
    http.get(
      '*/api/admin/dashboard',
      withAdminAuth(store, 'order:read', (ctx) => {
        const parsedPeriod = DashboardPeriodSchema.safeParse(
          ctx.url.searchParams.get('period') ?? '30d',
        );
        const period = parsedPeriod.success ? parsedPeriod.data : '30d';
        const summary = store.computeDashboardSummary(ctx.tenantId, period);

        if (ctx.isEmptyScenario) {
          return HttpResponse.json({
            ...summary,
            recentOrders: [],
            lowStockItems: [],
            revenueSeries: [],
          });
        }
        return HttpResponse.json(summary);
      }),
    ),

    http.get(
      '*/api/admin/orders',
      withAdminAuth(store, 'order:read', (ctx) => {
        if (ctx.isEmptyScenario) {
          return HttpResponse.json({ items: [], nextCursor: null, hasMore: false });
        }

        const q = parseQuery(ctx.url);
        if (!q.success) {
          return problemResponse(zodIssuesToProblemDetails(q.error.issues, ctx.url.pathname));
        }

        let filtered = store.db.orders.filter((o) => o.tenantId === ctx.tenantId);

        if (q.data.status) {
          const statuses = q.data.status
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          filtered = filtered.filter((o) => statuses.includes(o.status));
        }

        if (q.data.dateFrom) {
          const fromIso = `${q.data.dateFrom}T00:00:00.000Z`;
          filtered = filtered.filter((o) => o.createdAt >= fromIso);
        }

        if (q.data.dateTo) {
          const toIso = `${q.data.dateTo}T23:59:59.999Z`;
          filtered = filtered.filter((o) => o.createdAt <= toIso);
        }

        if (q.data.search) {
          const needle = q.data.search.toLowerCase();
          filtered = filtered.filter(
            (o) =>
              o.orderNumber.toLowerCase().includes(needle) ||
              o.customerNameSnapshot.toLowerCase().includes(needle) ||
              o.customerEmailSnapshot.toLowerCase().includes(needle),
          );
        }

        if (q.data.sortBy === 'amount') {
          filtered = [...filtered].sort((a, b) =>
            q.data.sortDir === 'asc'
              ? a.grandTotal.amount - b.grandTotal.amount
              : b.grandTotal.amount - a.grandTotal.amount,
          );
        } else if (q.data.sortDir === 'asc') {
          filtered = [...filtered].reverse();
        }

        return HttpResponse.json(
          paginateWithCursor(filtered, { cursor: q.data.cursor, limit: q.data.limit }),
        );
      }),
    ),

    http.post(
      '*/api/admin/orders/bulk-transition',
      withAdminAuth(store, 'order:transition', async (ctx, { request }) => {
        const parsedBody = BulkOrderTransitionBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedBody.error.issues, ctx.url.pathname),
          );
        }

        const processedIds: OrderId[] = [];
        const skipped: BulkOrderTransitionResponse['skipped'] = [];
        const nowIso = toIsoUtcString(store.nowMs());

        for (const orderId of parsedBody.data.orderIds) {
          const order = store.db.orders.find(
            (o) => o.id === orderId && o.tenantId === ctx.tenantId,
          );
          if (!order) continue;

          if (!canTransition(order.status, parsedBody.data.toStatus)) {
            skipped.push({
              orderId: order.id,
              orderNumber: order.orderNumber,
              fromStatus: order.status,
              reason: `Invalid transition from '${order.status}' to '${parsedBody.data.toStatus}'`,
            });
            continue;
          }

          const previousStatus = order.status;
          order.status = parsedBody.data.toStatus;
          order.updatedAt = nowIso;
          processedIds.push(order.id);

          store.db.auditEvents.unshift({
            id: store.nextId('evt'),
            tenantId: ctx.tenantId,
            actorUserId: ctx.user.id,
            actorName: ctx.user.fullName,
            actorRole: ctx.role,
            entityType: 'order',
            entityId: order.id,
            action: 'order.status.bulk_transition',
            before: { status: previousStatus },
            after: { status: order.status },
            createdAt: nowIso,
          });
        }

        return HttpResponse.json({
          toStatus: parsedBody.data.toStatus,
          processedIds,
          skipped,
        });
      }),
    ),

    http.get(
      '*/api/admin/orders/:orderId',
      withAdminAuth(store, 'order:read', (ctx, { params }) => {
        const orderId = String(params['orderId']);
        const order = store.db.orders.find((o) => o.id === orderId && o.tenantId === ctx.tenantId);
        if (!order) {
          return problemResponse(
            createProblemDetails({
              title: 'Order Not Found',
              status: 404,
              detail: `Order '${orderId}' was not found in this tenant.`,
              instance: ctx.url.pathname,
            }),
          );
        }
        return HttpResponse.json(enrichOrderDetail(store, order));
      }),
    ),

    http.post(
      '*/api/admin/orders/:orderId/transition',
      withAdminAuth(store, 'order:transition', async (ctx, { request, params }) => {
        const parsedBody = OrderTransitionBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedBody.error.issues, ctx.url.pathname),
          );
        }

        if (parsedBody.data.toStatus === 'cancelled' && !can(ctx.role, 'order:cancel')) {
          return problemResponse(
            createProblemDetails({
              type: 'https://tezgah.app/problems/forbidden',
              title: 'Insufficient Role Permissions',
              status: 403,
              detail: `Role '${ctx.role}' is not permitted to perform 'order:cancel'.`,
              instance: ctx.url.pathname,
            }),
          );
        }

        const orderId = String(params['orderId']);
        const order = store.db.orders.find((o) => o.id === orderId && o.tenantId === ctx.tenantId);
        if (!order) {
          return problemResponse(
            createProblemDetails({
              title: 'Order Not Found',
              status: 404,
              detail: `Order '${orderId}' was not found in this tenant.`,
              instance: ctx.url.pathname,
            }),
          );
        }

        if (!canTransition(order.status, parsedBody.data.toStatus)) {
          return problemResponse(
            createProblemDetails({
              type: 'https://tezgah.app/problems/invalid-order-transition',
              title: 'Invalid Order State Transition',
              status: 409,
              detail: `Cannot transition order from '${order.status}' to '${parsedBody.data.toStatus}'.`,
              instance: ctx.url.pathname,
            }),
          );
        }

        const previousStatus = order.status;
        order.status = parsedBody.data.toStatus;
        order.updatedAt = toIsoUtcString(store.nowMs());

        store.db.auditEvents.unshift({
          id: store.nextId('evt'),
          tenantId: ctx.tenantId,
          actorUserId: ctx.user.id,
          actorName: ctx.user.fullName,
          actorRole: ctx.role,
          entityType: 'order',
          entityId: order.id,
          action: 'order.status.transition',
          before: { status: previousStatus },
          after: { status: order.status },
          createdAt: order.updatedAt,
        });

        return HttpResponse.json(enrichOrderDetail(store, order));
      }),
    ),

    http.get(
      '*/api/admin/categories',
      withAdminAuth(store, 'product:read', (ctx) => {
        const items = store.db.categories.filter((c) => c.tenantId === ctx.tenantId);
        return HttpResponse.json({ items });
      }),
    ),

    http.get(
      '*/api/admin/products/check-slug',
      withAdminAuth(store, 'product:read', (ctx) => {
        const parsedQuery = CheckProductSlugQuerySchema.safeParse({
          slug: ctx.url.searchParams.get('slug') ?? '',
          excludeProductId: ctx.url.searchParams.get('excludeProductId') || undefined,
        });
        if (!parsedQuery.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedQuery.error.issues, ctx.url.pathname),
          );
        }
        const normalizedSlug = parsedQuery.data.slug.toLowerCase();
        const exists = store.db.products.some(
          (p) =>
            p.tenantId === ctx.tenantId &&
            p.slug.toLowerCase() === normalizedSlug &&
            p.id !== parsedQuery.data.excludeProductId,
        );
        return HttpResponse.json({ slug: normalizedSlug, available: !exists });
      }),
    ),

    http.get(
      '*/api/admin/products',
      withAdminAuth(store, 'product:read', (ctx) => {
        if (ctx.isEmptyScenario) {
          return HttpResponse.json({ items: [], nextCursor: null, hasMore: false });
        }

        const q = parseQuery(ctx.url);
        if (!q.success) {
          return problemResponse(zodIssuesToProblemDetails(q.error.issues, ctx.url.pathname));
        }

        let enriched = store.db.products
          .filter((p) => p.tenantId === ctx.tenantId)
          .map((p) => enrichProductListItem(store, p));

        if (q.data.categoryId) {
          enriched = enriched.filter((p) => p.categoryId === q.data.categoryId);
        }

        if (q.data.status) {
          const statuses = q.data.status
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          enriched = enriched.filter((p) => statuses.includes(p.status));
        }

        if (q.data.stockStatus) {
          const stockStatuses = q.data.stockStatus
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          enriched = enriched.filter((p) => stockStatuses.includes(p.stockStatus));
        }

        if (q.data.search) {
          const needle = q.data.search.toLowerCase();
          enriched = enriched.filter(
            (p) =>
              p.title.toLowerCase().includes(needle) ||
              p.slug.toLowerCase().includes(needle) ||
              p.variants.some((v) => v.sku.toLowerCase().includes(needle)),
          );
        }

        if (q.data.sortBy === 'title') {
          enriched = [...enriched].sort((a, b) =>
            q.data.sortDir === 'asc'
              ? a.title.localeCompare(b.title, 'tr')
              : b.title.localeCompare(a.title, 'tr'),
          );
        } else if (q.data.sortBy === 'price') {
          const minPrice = (p: AdminProductListItem) =>
            Math.min(...p.variants.map((v) => v.price.amount));
          enriched = [...enriched].sort((a, b) =>
            q.data.sortDir === 'asc' ? minPrice(a) - minPrice(b) : minPrice(b) - minPrice(a),
          );
        } else if (q.data.sortBy === 'stock') {
          enriched = [...enriched].sort((a, b) =>
            q.data.sortDir === 'asc'
              ? a.totalAvailable - b.totalAvailable
              : b.totalAvailable - a.totalAvailable,
          );
        } else if (q.data.sortDir === 'asc') {
          enriched = [...enriched].reverse();
        }

        return HttpResponse.json(
          paginateWithCursor(enriched, { cursor: q.data.cursor, limit: q.data.limit }),
        );
      }),
    ),

    http.post(
      '*/api/admin/products',
      withAdminAuth(store, 'product:price:update', async (ctx, { request }) => {
        const idemKey = request.headers.get('idempotency-key');
        if (!idemKey || idemKey.trim().length < 8) {
          return problemResponse(
            createProblemDetails({
              type: 'https://tezgah.app/problems/missing-idempotency-key',
              title: 'Missing Idempotency-Key Header',
              status: 400,
              detail: 'Product creation requires an Idempotency-Key header (min 8 chars).',
              instance: ctx.url.pathname,
            }),
          );
        }

        const cacheKey = `product-create:${ctx.tenantId}:${idemKey}`;
        const cached = store.idempotencyCache.get(cacheKey);
        if (cached) {
          return HttpResponse.json(cached.body, { status: cached.status });
        }

        const parsedBody = UpsertProductBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedBody.error.issues, ctx.url.pathname),
          );
        }

        const data = parsedBody.data;
        const slugTaken = store.db.products.some(
          (p) => p.tenantId === ctx.tenantId && p.slug.toLowerCase() === data.slug.toLowerCase(),
        );
        if (slugTaken) {
          return problemResponse(
            createProblemDetails({
              type: 'https://tezgah.app/problems/duplicate-slug',
              title: 'Duplicate Product Slug',
              status: 409,
              detail: `Slug '${data.slug}' is already in use in this store.`,
              instance: ctx.url.pathname,
              errors: [
                {
                  field: 'slug',
                  message: 'Bu URL slug adresi mağazanızda zaten kullanılıyor.',
                  code: 'duplicate_slug',
                },
              ],
            }),
          );
        }

        const existingSkus = new Set(
          store.db.products
            .filter((p) => p.tenantId === ctx.tenantId)
            .flatMap((p) => p.variants.map((v) => v.sku.toLowerCase())),
        );
        const seenInPayload = new Set<string>();
        for (let idx = 0; idx < data.variants.length; idx += 1) {
          const v = data.variants[idx];
          if (!v) continue;
          const lowerSku = v.sku.toLowerCase();
          if (existingSkus.has(lowerSku) || seenInPayload.has(lowerSku)) {
            return problemResponse(
              createProblemDetails({
                type: 'https://tezgah.app/problems/duplicate-sku',
                title: 'Duplicate Variant SKU',
                status: 409,
                detail: `SKU '${v.sku}' is already assigned to another variant.`,
                instance: ctx.url.pathname,
                errors: [
                  {
                    field: `variants.${idx}.sku`,
                    message: 'Bu SKU kodu başka bir varyantta kullanılıyor.',
                    code: 'duplicate_sku',
                  },
                ],
              }),
            );
          }
          seenInPayload.add(lowerSku);
        }

        const nowIso = store.nextTimestampIso();
        const prdId = store.nextId('prd');
        const createdVariants: Variant[] = data.variants.map((v) => ({
          id: store.nextId('var'),
          tenantId: ctx.tenantId,
          productId: prdId,
          sku: v.sku,
          title: v.title,
          ...(v.optionValues ? { optionValues: v.optionValues } : {}),
          price: v.price,
          ...(v.compareAtPrice ? { compareAtPrice: v.compareAtPrice } : {}),
          weightGrams: v.weightGrams,
          barcode: v.barcode,
        }));

        const normalizedImages = data.images.map((img, i) => ({
          ...img,
          position: i,
          isPrimary: data.images.some((x) => x.isPrimary) ? img.isPrimary : i === 0,
        }));

        const newProduct: Product = {
          id: prdId,
          tenantId: ctx.tenantId,
          categoryId: data.categoryId,
          slug: data.slug,
          title: data.title,
          description: data.description,
          status: data.status,
          vatRatePercent: data.vatRatePercent,
          originRegion: data.originRegion,
          images: normalizedImages,
          options: data.options,
          variants: createdVariants,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        store.db.products.unshift(newProduct);

        for (const variant of createdVariants) {
          const inv: InventoryLevel = {
            tenantId: ctx.tenantId,
            variantId: variant.id,
            sku: variant.sku,
            onHand: 0,
            reserved: 0,
            available: 0,
            lowStockThreshold: 12,
            updatedAt: nowIso,
          };
          store.db.inventoryLevels.unshift(inv);

          store.db.auditEvents.unshift({
            id: store.nextId('evt'),
            tenantId: ctx.tenantId,
            actorUserId: ctx.user.id,
            actorName: ctx.user.fullName,
            actorRole: ctx.role,
            entityType: 'inventory',
            entityId: variant.id,
            action: 'inventory.initialized',
            before: null,
            after: {
              onHand: 0,
              reserved: 0,
              available: 0,
              reasonCode: 'recount',
              reason: 'Yeni ürün varyantı oluşturuldu',
            },
            createdAt: nowIso,
          });
        }

        store.db.auditEvents.unshift({
          id: store.nextId('evt'),
          tenantId: ctx.tenantId,
          actorUserId: ctx.user.id,
          actorName: ctx.user.fullName,
          actorRole: ctx.role,
          entityType: 'product',
          entityId: newProduct.id,
          action: 'product.created',
          before: null,
          after: {
            title: newProduct.title,
            slug: newProduct.slug,
            variantsCount: createdVariants.length,
          },
          createdAt: nowIso,
        });

        const enriched = enrichProductListItem(store, newProduct);
        store.idempotencyCache.set(cacheKey, { status: 201, body: enriched });
        return HttpResponse.json(enriched, { status: 201 });
      }),
    ),

    http.post(
      '*/api/admin/products/bulk-status',
      withAdminAuth(store, 'product:write', async (ctx, { request }) => {
        const parsedBody = BulkProductStatusBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedBody.error.issues, ctx.url.pathname),
          );
        }

        const nowIso = store.nextTimestampIso();
        const updatedIds: ProductId[] = [];

        for (const prdId of parsedBody.data.productIds) {
          const product = store.db.products.find(
            (p) => p.id === prdId && p.tenantId === ctx.tenantId,
          );
          if (!product) continue;
          const prevStatus = product.status;
          product.status = parsedBody.data.status;
          product.updatedAt = nowIso;
          updatedIds.push(product.id);

          store.db.auditEvents.unshift({
            id: store.nextId('evt'),
            tenantId: ctx.tenantId,
            actorUserId: ctx.user.id,
            actorName: ctx.user.fullName,
            actorRole: ctx.role,
            entityType: 'product',
            entityId: product.id,
            action: 'product.status.bulk_updated',
            before: { status: prevStatus },
            after: { status: product.status },
            createdAt: nowIso,
          });
        }

        return HttpResponse.json({
          status: parsedBody.data.status,
          updatedIds,
        });
      }),
    ),

    http.get(
      '*/api/admin/products/:productId',
      withAdminAuth(store, 'product:read', (ctx, { params }) => {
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
              instance: ctx.url.pathname,
            }),
          );
        }
        return HttpResponse.json(product);
      }),
    ),

    http.put(
      '*/api/admin/products/:productId',
      withAdminAuth(store, 'product:write', async (ctx, { request, params }) => {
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
              instance: ctx.url.pathname,
            }),
          );
        }

        const parsedBody = UpsertProductBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedBody.error.issues, ctx.url.pathname),
          );
        }

        const data = parsedBody.data;

        if (!can(ctx.role, 'product:price:update')) {
          const priceModified =
            data.variants.length !== product.variants.length ||
            data.variants.some((incoming) => {
              const existing = incoming.id
                ? product.variants.find((ev) => ev.id === incoming.id)
                : undefined;
              if (!existing) return true;
              const samePrice = existing.price.amount === incoming.price.amount;
              const sameCompare =
                (existing.compareAtPrice?.amount ?? null) ===
                (incoming.compareAtPrice?.amount ?? null);
              return !samePrice || !sameCompare;
            });

          if (priceModified) {
            return problemResponse(
              createProblemDetails({
                type: 'https://tezgah.app/problems/forbidden',
                title: 'Insufficient Role Permissions',
                status: 403,
                detail: `Role '${ctx.role}' is not permitted to perform 'product:price:update'.`,
                instance: ctx.url.pathname,
              }),
            );
          }
        }

        const slugTaken = store.db.products.some(
          (p) =>
            p.tenantId === ctx.tenantId &&
            p.id !== product.id &&
            p.slug.toLowerCase() === data.slug.toLowerCase(),
        );
        if (slugTaken) {
          return problemResponse(
            createProblemDetails({
              type: 'https://tezgah.app/problems/duplicate-slug',
              title: 'Duplicate Product Slug',
              status: 409,
              detail: `Slug '${data.slug}' is already in use in this store.`,
              instance: ctx.url.pathname,
              errors: [
                {
                  field: 'slug',
                  message: 'Bu URL slug adresi mağazanızda zaten kullanılıyor.',
                  code: 'duplicate_slug',
                },
              ],
            }),
          );
        }

        const otherTenantSkus = new Set(
          store.db.products
            .filter((p) => p.tenantId === ctx.tenantId && p.id !== product.id)
            .flatMap((p) => p.variants.map((v) => v.sku.toLowerCase())),
        );
        const seenInPayload = new Set<string>();
        for (let idx = 0; idx < data.variants.length; idx += 1) {
          const v = data.variants[idx];
          if (!v) continue;
          const lowerSku = v.sku.toLowerCase();
          if (otherTenantSkus.has(lowerSku) || seenInPayload.has(lowerSku)) {
            return problemResponse(
              createProblemDetails({
                type: 'https://tezgah.app/problems/duplicate-sku',
                title: 'Duplicate Variant SKU',
                status: 409,
                detail: `SKU '${v.sku}' is already assigned to another variant.`,
                instance: ctx.url.pathname,
                errors: [
                  {
                    field: `variants.${idx}.sku`,
                    message: 'Bu SKU kodu başka bir varyantta kullanılıyor.',
                    code: 'duplicate_sku',
                  },
                ],
              }),
            );
          }
          seenInPayload.add(lowerSku);
        }

        const nowIso = store.nextTimestampIso();
        const nextVariants: Variant[] = data.variants.map((v) => {
          const existingVar = v.id ? product.variants.find((ev) => ev.id === v.id) : undefined;
          const varId = existingVar ? existingVar.id : store.nextId('var');
          return {
            id: varId,
            tenantId: ctx.tenantId,
            productId: product.id,
            sku: v.sku,
            title: v.title,
            ...(v.optionValues ? { optionValues: v.optionValues } : {}),
            price: v.price,
            ...(v.compareAtPrice ? { compareAtPrice: v.compareAtPrice } : {}),
            ...(existingVar?.secondaryPrice ? { secondaryPrice: existingVar.secondaryPrice } : {}),
            weightGrams: v.weightGrams,
            barcode: v.barcode,
          };
        });

        const keptVariantIds = new Set(nextVariants.map((v) => v.id));
        store.db.inventoryLevels = store.db.inventoryLevels.filter(
          (lvl) =>
            lvl.tenantId !== ctx.tenantId ||
            !product.variants.some((oldV) => oldV.id === lvl.variantId) ||
            keptVariantIds.has(lvl.variantId),
        );

        for (const variant of nextVariants) {
          const existingInv = store.db.inventoryLevels.find(
            (lvl) => lvl.tenantId === ctx.tenantId && lvl.variantId === variant.id,
          );
          if (existingInv) {
            existingInv.sku = variant.sku;
          } else {
            store.db.inventoryLevels.unshift({
              tenantId: ctx.tenantId,
              variantId: variant.id,
              sku: variant.sku,
              onHand: 0,
              reserved: 0,
              available: 0,
              lowStockThreshold: 12,
              updatedAt: nowIso,
            });
          }
        }

        product.title = data.title;
        product.slug = data.slug;
        product.description = data.description;
        product.categoryId = data.categoryId;
        product.status = data.status;
        product.vatRatePercent = data.vatRatePercent;
        product.originRegion = data.originRegion;
        product.images = data.images.map((img, i) => ({
          ...img,
          position: i,
          isPrimary: data.images.some((x) => x.isPrimary) ? img.isPrimary : i === 0,
        }));
        product.options = data.options;
        product.variants = nextVariants;
        product.updatedAt = nowIso;

        store.db.auditEvents.unshift({
          id: store.nextId('evt'),
          tenantId: ctx.tenantId,
          actorUserId: ctx.user.id,
          actorName: ctx.user.fullName,
          actorRole: ctx.role,
          entityType: 'product',
          entityId: product.id,
          action: 'product.updated',
          before: null,
          after: {
            title: product.title,
            slug: product.slug,
            variantsCount: nextVariants.length,
          },
          createdAt: nowIso,
        });

        return HttpResponse.json(enrichProductListItem(store, product));
      }),
    ),

    http.delete(
      '*/api/admin/products/:productId',
      withAdminAuth(store, 'product:delete', (ctx, { params }) => {
        const productId = String(params['productId']);
        const idx = store.db.products.findIndex(
          (p) => p.id === productId && p.tenantId === ctx.tenantId,
        );
        if (idx === -1) {
          return problemResponse(
            createProblemDetails({
              title: 'Product Not Found',
              status: 404,
              detail: `Product '${productId}' was not found in this tenant.`,
              instance: ctx.url.pathname,
            }),
          );
        }

        const [deleted] = store.db.products.splice(idx, 1);
        if (!deleted) {
          return problemResponse(
            createProblemDetails({
              title: 'Product Not Found',
              status: 404,
              detail: `Product '${productId}' was not found in this tenant.`,
              instance: ctx.url.pathname,
            }),
          );
        }

        const removedVariantIds = new Set(deleted.variants.map((v) => v.id));
        store.db.inventoryLevels = store.db.inventoryLevels.filter(
          (lvl) => !(lvl.tenantId === ctx.tenantId && removedVariantIds.has(lvl.variantId)),
        );
        store.db.reservations = store.db.reservations.filter(
          (res) => !(res.tenantId === ctx.tenantId && removedVariantIds.has(res.variantId)),
        );

        store.db.auditEvents.unshift({
          id: store.nextId('evt'),
          tenantId: ctx.tenantId,
          actorUserId: ctx.user.id,
          actorName: ctx.user.fullName,
          actorRole: ctx.role,
          entityType: 'product',
          entityId: deleted.id,
          action: 'product.deleted',
          before: { title: deleted.title, slug: deleted.slug },
          after: null,
          createdAt: store.nextTimestampIso(),
        });

        return HttpResponse.json({ deletedId: deleted.id });
      }),
    ),

    http.patch(
      '*/api/admin/products/:productId/variants/:variantId/price',
      withAdminAuth(store, 'product:price:update', async (ctx, { request, params }) => {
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
              instance: ctx.url.pathname,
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
              instance: ctx.url.pathname,
            }),
          );
        }

        const parsedBody = VariantPriceUpdateBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedBody.error.issues, ctx.url.pathname),
          );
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
          actorUserId: ctx.user.id,
          actorName: ctx.user.fullName,
          actorRole: ctx.role,
          entityType: 'variant',
          entityId: variant.id,
          action: 'variant.price.update',
          before: { price: oldPrice },
          after: { price: variant.price },
          createdAt: product.updatedAt,
        });

        return HttpResponse.json(product);
      }),
    ),

    http.get(
      '*/api/admin/inventory/reservations',
      withAdminAuth(store, 'inventory:read', (ctx) => {
        store.purgeExpiredReservations();
        const items: AdminStockReservationItem[] = store.db.reservations
          .filter((r) => r.tenantId === ctx.tenantId)
          .map((res) => {
            const prd = store.db.products.find(
              (p) => p.tenantId === ctx.tenantId && p.variants.some((v) => v.id === res.variantId),
            );
            const variant = prd?.variants.find((v) => v.id === res.variantId);
            return {
              ...res,
              sku: variant?.sku ?? res.variantId,
              productId: prd?.id ?? store.nextId('prd'),
              productTitle: prd?.title ?? res.variantId,
              variantTitle: variant?.title ?? res.variantId,
            };
          })
          .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));

        return HttpResponse.json({ items });
      }),
    ),

    http.get(
      '*/api/admin/inventory',
      withAdminAuth(store, 'inventory:read', (ctx) => {
        if (ctx.isEmptyScenario) {
          return HttpResponse.json({ items: [], nextCursor: null, hasMore: false });
        }

        store.purgeExpiredReservations();
        const q = parseQuery(ctx.url);
        if (!q.success) {
          return problemResponse(zodIssuesToProblemDetails(q.error.issues, ctx.url.pathname));
        }

        let enriched = store.db.inventoryLevels
          .filter((i) => i.tenantId === ctx.tenantId)
          .map((i) => ({ ...enrichInventoryItem(store, i), id: i.variantId }));

        if (q.data.status) {
          const statuses = q.data.status
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          enriched = enriched.filter((item) => statuses.includes(item.stockStatus));
        }

        if (q.data.search) {
          const needle = q.data.search.toLowerCase();
          enriched = enriched.filter(
            (item) =>
              item.sku.toLowerCase().includes(needle) ||
              (item.productTitle?.toLowerCase().includes(needle) ?? false) ||
              (item.variantTitle?.toLowerCase().includes(needle) ?? false),
          );
        }

        if (q.data.sortBy === 'available') {
          enriched = [...enriched].sort((a, b) =>
            q.data.sortDir === 'asc' ? a.available - b.available : b.available - a.available,
          );
        }

        const page = paginateWithCursor(enriched, {
          cursor: q.data.cursor,
          limit: q.data.limit,
        });
        return HttpResponse.json({
          items: page.items.map(({ id: _id, ...rest }) => rest),
          nextCursor: page.nextCursor,
          hasMore: page.hasMore,
        });
      }),
    ),

    http.post(
      '*/api/admin/inventory/adjust',
      withAdminAuth(store, 'inventory:adjust', async (ctx, { request }) => {
        const parsedBody = InventoryAdjustBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedBody.error.issues, ctx.url.pathname),
          );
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
              instance: ctx.url.pathname,
            }),
          );
        }

        const prevOnHand = inv.onHand;
        const prevAvailable = inv.available;
        let nextOnHand: number;

        if (parsedBody.data.mode && parsedBody.data.quantity !== undefined) {
          if (parsedBody.data.mode === 'increase') {
            nextOnHand = inv.onHand + parsedBody.data.quantity;
          } else if (parsedBody.data.mode === 'decrease') {
            nextOnHand = inv.onHand - parsedBody.data.quantity;
          } else {
            nextOnHand = parsedBody.data.quantity;
          }
        } else if (parsedBody.data.deltaOnHand !== undefined) {
          nextOnHand = inv.onHand + parsedBody.data.deltaOnHand;
        } else {
          return problemResponse(
            createProblemDetails({
              type: 'https://tezgah.app/problems/validation-error',
              title: 'Missing Adjustment Quantity',
              status: 422,
              detail: 'Either mode + quantity or deltaOnHand must be provided.',
              instance: ctx.url.pathname,
              errors: [{ field: 'quantity', message: 'Miktar zorunludur.' }],
            }),
          );
        }

        if (nextOnHand < 0 || nextOnHand < inv.reserved) {
          return problemResponse(
            createProblemDetails({
              type: 'https://tezgah.app/problems/insufficient-stock',
              title: 'Invalid Stock Adjustment',
              status: 422,
              detail:
                'Available stock cannot drop below zero (on-hand cannot be less than reserved quantity).',
              instance: ctx.url.pathname,
              errors: [
                {
                  field: 'quantity',
                  message:
                    'Satılabilir stok negatife düşemez (eldeki miktar rezerve adedin altına inemez).',
                  code: 'negative_available_stock',
                },
              ],
            }),
          );
        }

        const nowIso = store.nextTimestampIso();
        inv.onHand = nextOnHand;
        inv.available = inv.onHand - inv.reserved;
        inv.updatedAt = nowIso;

        store.db.auditEvents.unshift({
          id: store.nextId('evt'),
          tenantId: ctx.tenantId,
          actorUserId: ctx.user.id,
          actorName: ctx.user.fullName,
          actorRole: ctx.role,
          entityType: 'inventory',
          entityId: inv.variantId,
          action: 'inventory.adjusted',
          before: {
            onHand: prevOnHand,
            reserved: inv.reserved,
            available: prevAvailable,
          },
          after: {
            onHand: inv.onHand,
            reserved: inv.reserved,
            available: inv.available,
            delta: inv.onHand - prevOnHand,
            mode: parsedBody.data.mode ?? (inv.onHand >= prevOnHand ? 'increase' : 'decrease'),
            reasonCode: parsedBody.data.reasonCode ?? 'recount',
            reason: parsedBody.data.reason,
          },
          createdAt: nowIso,
        });

        return HttpResponse.json(enrichInventoryItem(store, inv));
      }),
    ),

    http.patch(
      '*/api/admin/inventory/:variantId/threshold',
      withAdminAuth(store, 'inventory:adjust', async (ctx, { request, params }) => {
        const variantId = String(params['variantId']);
        const parsedBody = UpdateInventoryThresholdBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedBody.error.issues, ctx.url.pathname),
          );
        }

        const inv = store.db.inventoryLevels.find(
          (i) => i.tenantId === ctx.tenantId && i.variantId === variantId,
        );
        if (!inv) {
          return problemResponse(
            createProblemDetails({
              title: 'Inventory Level Not Found',
              status: 404,
              detail: `Variant '${variantId}' was not found in this tenant.`,
              instance: ctx.url.pathname,
            }),
          );
        }

        const prevThreshold = inv.lowStockThreshold;
        const nowIso = store.nextTimestampIso();
        inv.lowStockThreshold = parsedBody.data.lowStockThreshold;
        inv.updatedAt = nowIso;

        store.db.auditEvents.unshift({
          id: store.nextId('evt'),
          tenantId: ctx.tenantId,
          actorUserId: ctx.user.id,
          actorName: ctx.user.fullName,
          actorRole: ctx.role,
          entityType: 'inventory',
          entityId: inv.variantId,
          action: 'inventory.threshold.updated',
          before: { lowStockThreshold: prevThreshold },
          after: { lowStockThreshold: inv.lowStockThreshold },
          createdAt: nowIso,
        });

        return HttpResponse.json(enrichInventoryItem(store, inv));
      }),
    ),

    http.get(
      '*/api/admin/customers',
      withAdminAuth(store, 'customer:read', (ctx) => {
        const q = parseQuery(ctx.url);
        let filtered = store.db.customers.filter((c) => c.tenantId === ctx.tenantId);
        if (q.data?.search) {
          const needle = q.data.search.toLowerCase();
          filtered = filtered.filter(
            (c) =>
              c.fullName.toLowerCase().includes(needle) || c.email.toLowerCase().includes(needle),
          );
        }

        return HttpResponse.json(
          paginateWithCursor(filtered, { cursor: q.data?.cursor, limit: q.data?.limit }),
        );
      }),
    ),

    http.get(
      '*/api/admin/customers/:customerId',
      withAdminAuth(store, 'customer:read', (ctx, { params }) => {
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
              instance: ctx.url.pathname,
            }),
          );
        }
        return HttpResponse.json(customer);
      }),
    ),

    http.get(
      '*/api/admin/payments',
      withAdminAuth(store, 'order:read', (ctx) => {
        const q = parseQuery(ctx.url);
        const filtered = store.db.payments.filter((p) => p.tenantId === ctx.tenantId);
        return HttpResponse.json(
          paginateWithCursor(filtered, { cursor: q.data?.cursor, limit: q.data?.limit }),
        );
      }),
    ),

    http.get(
      '*/api/admin/refunds',
      withAdminAuth(store, 'order:read', (ctx) => {
        const q = parseQuery(ctx.url);
        const filtered = store.db.refunds.filter((r) => r.tenantId === ctx.tenantId);
        return HttpResponse.json(
          paginateWithCursor(filtered, { cursor: q.data?.cursor, limit: q.data?.limit }),
        );
      }),
    ),

    http.post(
      '*/api/admin/refunds',
      withAdminAuth(store, 'payment:refund', async (ctx, { request }) => {
        const idemKey = request.headers.get('idempotency-key');
        if (!idemKey || idemKey.trim().length < 8) {
          return problemResponse(
            createProblemDetails({
              type: 'https://tezgah.app/problems/missing-idempotency-key',
              title: 'Missing Idempotency-Key Header',
              status: 400,
              detail: 'Refund creation requires an Idempotency-Key header (min 8 chars).',
              instance: ctx.url.pathname,
            }),
          );
        }

        const cacheKey = `refund:${ctx.tenantId}:${idemKey}`;
        const cached = store.idempotencyCache.get(cacheKey);
        if (cached) {
          return HttpResponse.json(cached.body, { status: cached.status });
        }

        const parsedBody = CreateRefundBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedBody.error.issues, ctx.url.pathname),
          );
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
              instance: ctx.url.pathname,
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
              instance: ctx.url.pathname,
            }),
          );
        }

        if (
          parsedBody.data.amount.amount <= 0 ||
          parsedBody.data.amount.amount > order.grandTotal.amount
        ) {
          return problemResponse(
            createProblemDetails({
              type: 'https://tezgah.app/problems/invalid-refund-amount',
              title: 'Refund Amount Exceeds Paid Total',
              status: 422,
              detail: 'Refund amount must be positive and cannot exceed paid order total.',
              instance: ctx.url.pathname,
              errors: [
                {
                  field: 'amount',
                  message: 'İade tutarı ödenen sipariş toplamını aşamaz.',
                },
              ],
            }),
          );
        }

        const nowIso = toIsoUtcString(store.nowMs());
        const refund: Refund = {
          id: store.nextId('ref'),
          tenantId: ctx.tenantId,
          orderId: order.id,
          paymentId: parsedBody.data.paymentId,
          amount: parsedBody.data.amount,
          reason: parsedBody.data.reason,
          note: parsedBody.data.note,
          idempotencyKey: idemKey,
          createdAt: nowIso,
        };

        const previousStatus = order.status;
        order.status = 'refunded';
        order.updatedAt = nowIso;
        store.db.refunds.unshift(refund);
        store.db.auditEvents.unshift({
          id: store.nextId('evt'),
          tenantId: ctx.tenantId,
          actorUserId: ctx.user.id,
          actorName: ctx.user.fullName,
          actorRole: ctx.role,
          entityType: 'order',
          entityId: order.id,
          action: 'order.refund.issued',
          before: { status: previousStatus },
          after: { status: 'refunded', refundAmount: refund.amount.amount, reason: refund.reason },
          createdAt: nowIso,
        });

        store.idempotencyCache.set(cacheKey, {
          status: 201,
          body: refund,
        });

        return HttpResponse.json(refund, { status: 201 });
      }),
    ),

    http.get(
      '*/api/admin/team',
      withAdminAuth(store, undefined, (ctx) => {
        const items = store.db.memberships.filter((m) => m.tenantId === ctx.tenantId);
        return HttpResponse.json({ items });
      }),
    ),

    http.get(
      '*/api/admin/settings',
      withAdminAuth(store, undefined, (ctx) => HttpResponse.json(ctx.tenant)),
    ),

    http.patch(
      '*/api/admin/settings',
      withAdminAuth(store, 'tenant:settings:update', async (ctx, { request }) => {
        const parsedBody = UpdateTenantSettingsBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(
            zodIssuesToProblemDetails(parsedBody.error.issues, ctx.url.pathname),
          );
        }

        if (parsedBody.data.name) ctx.tenant.name = parsedBody.data.name;
        if (parsedBody.data.theme) ctx.tenant.theme = parsedBody.data.theme;
        if (parsedBody.data.vatSettings) ctx.tenant.vatSettings = parsedBody.data.vatSettings;

        return HttpResponse.json(ctx.tenant);
      }),
    ),

    http.get(
      '*/api/admin/audit',
      withAdminAuth(store, undefined, (ctx) => {
        const q = parseQuery(ctx.url);
        const isVariantInventoryHistory = Boolean(
          q.data?.entityId && q.data.entityId.startsWith('var_') && can(ctx.role, 'inventory:read'),
        );
        if (!can(ctx.role, 'audit:read') && !isVariantInventoryHistory) {
          return problemResponse(
            createProblemDetails({
              type: 'https://tezgah.app/problems/forbidden',
              title: 'Insufficient Role Permissions',
              status: 403,
              detail: `Role '${ctx.role}' is not permitted to perform 'audit:read'.`,
              instance: ctx.url.pathname,
            }),
          );
        }
        let filtered = store.db.auditEvents.filter((e) => e.tenantId === ctx.tenantId);
        if (q.data?.entityId) {
          filtered = filtered.filter((e) => e.entityId === q.data.entityId);
        }
        return HttpResponse.json(
          paginateWithCursor(filtered, { cursor: q.data?.cursor, limit: q.data?.limit }),
        );
      }),
    ),

    // =======================================================================
    // STOREFRONT ENDPOINTS (/api/store/:tenantSlug/...)
    // =======================================================================
    http.get(
      '*/api/store/:tenantSlug/catalog',
      withStorefrontTenant(store, ({ tenant, url, isEmptyScenario }) => {
        const q = parseQuery(url);
        const categories = store.db.categories.filter((c) => c.tenantId === tenant.id);
        const activeProducts = isEmptyScenario
          ? []
          : store.db.products.filter((p) => p.tenantId === tenant.id && p.status === 'active');

        return HttpResponse.json({
          tenant,
          categories,
          products: paginateWithCursor(activeProducts, {
            cursor: q.data?.cursor,
            limit: q.data?.limit,
          }),
        });
      }),
    ),

    http.get(
      '*/api/store/:tenantSlug/products/:productSlug',
      withStorefrontTenant(store, ({ tenant, url }, { params }) => {
        const productSlug = String(params['productSlug']);
        store.purgeExpiredReservations();
        const product = store.db.products.find(
          (p) => p.tenantId === tenant.id && p.slug === productSlug,
        );
        if (!product) {
          return problemResponse(
            createProblemDetails({
              title: 'Product Not Found',
              status: 404,
              detail: `Product '${productSlug}' was not found in store '${tenant.slug}'.`,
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
    ),

    http.post(
      '*/api/store/:tenantSlug/cart/items',
      withStorefrontTenant(store, async ({ tenant, url }, { request }) => {
        store.purgeExpiredReservations();
        const parsedBody = StorefrontCartAddItemBodySchema.safeParse(await request.json());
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
              detail: `Variant '${parsedBody.data.variantId}' was not found in store '${tenant.slug}'.`,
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
        const expiresAt = toIsoUtcString(store.nowMs() + 15 * 60 * 1000);
        const createdAt = toIsoUtcString(store.nowMs());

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
    ),

    http.post(
      '*/api/store/:tenantSlug/orders',
      withStorefrontTenant(store, async ({ tenant, url }, { request }) => {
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
        const parsedBody = StorefrontCreateOrderBodySchema.safeParse(await request.json());
        if (!parsedBody.success) {
          return problemResponse(zodIssuesToProblemDetails(parsedBody.error.issues, url.pathname));
        }

        const cart = store.carts.get(parsedBody.data.cartId);
        if (!cart || cart.tenantId !== tenant.id || cart.lines.length === 0) {
          return problemResponse(
            createProblemDetails({
              title: 'Cart Not Found or Empty',
              status: 404,
              detail: `Cart '${parsedBody.data.cartId}' was not found for store '${tenant.slug}'.`,
              instance: url.pathname,
            }),
          );
        }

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
    ),

    http.post(
      '*/api/store/:tenantSlug/payments',
      withStorefrontTenant(store, async ({ tenant, url }, { request }) => {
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

        const parsedBody = StorefrontInitiatePaymentBodySchema.safeParse(await request.json());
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
              detail: `Order '${parsedBody.data.orderId}' was not found in store '${tenant.slug}'.`,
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
    ),

    http.get(
      '*/api/store/:tenantSlug/orders/:orderId',
      withStorefrontTenant(store, ({ tenant, url }, { params }) => {
        const orderId = String(params['orderId']);
        const order = store.db.orders.find((o) => o.id === orderId && o.tenantId === tenant.id);
        if (!order) {
          return problemResponse(
            createProblemDetails({
              title: 'Order Not Found',
              status: 404,
              detail: `Order '${orderId}' was not found in store '${tenant.slug}'.`,
              instance: url.pathname,
            }),
          );
        }

        const shipment =
          store.db.shipments.find((s) => s.orderId === order.id && s.tenantId === tenant.id) ??
          null;

        return HttpResponse.json({ order, shipment });
      }),
    ),
  ];
}

export const handlers = createMockHandlers(mockStore);
