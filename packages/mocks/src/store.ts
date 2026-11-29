import type {
  AdminProductListItem,
  AuthSession,
  BulkOrderTransitionResponse,
  BulkProductStatusResponse,
  Cart,
  DashboardLowStockItem,
  DashboardPeriod,
  DashboardRevenuePoint,
  DashboardSummary,
  DemoAccountItem,
  Membership,
  Order,
  OrderStatus,
  Payment,
  Refund,
  Role,
  Tenant,
  TenantId,
  User,
  UserId,
} from '@tezgah/contracts';
import { createMoney, createPrefixedUlid, toIsoUtcString } from '@tezgah/contracts';
import {
  SEED_ANCHOR_MS,
  createSeededRng,
  generateDeterministicSeed,
  type MockDatabaseSnapshot,
} from './seed';

export const SESSION_COOKIE_NAME = 'tezgah_session';
export const DEMO_DEFAULT_PASSWORD = 'Tezgah2026!';

export interface IdempotencyRecord {
  status: number;
  body:
    | Order
    | Payment
    | Refund
    | BulkOrderTransitionResponse
    | AdminProductListItem
    | BulkProductStatusResponse;
}

export interface ServerSessionRecord {
  token: string;
  userId: UserId;
  activeTenantId: TenantId;
  createdAt: string;
}

export class MockCommerceStore {
  public db: MockDatabaseSnapshot;
  public carts: Map<string, Cart> = new Map();
  public idempotencyCache: Map<string, IdempotencyRecord> = new Map();
  public sessions: Map<string, ServerSessionRecord> = new Map();
  public revokedTokens: Set<string> = new Set();
  public activeSessionToken: string | null = null;
  private currentTimeMs: number = SEED_ANCHOR_MS;
  private rng = createSeededRng(909090);
  private seq = 1;

  constructor(seed = 20261128) {
    this.db = generateDeterministicSeed(seed);
  }

  public reset(seed = 20261128): void {
    this.db = generateDeterministicSeed(seed);
    this.carts.clear();
    this.idempotencyCache.clear();
    this.sessions.clear();
    this.revokedTokens.clear();
    this.activeSessionToken = null;
    if (typeof document !== 'undefined') {
      document.cookie = `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
    this.currentTimeMs = SEED_ANCHOR_MS;
    this.rng = createSeededRng(909090);
    this.seq = 1;
  }

  public nowMs(): number {
    return this.currentTimeMs;
  }

  public nextTimestampIso(): string {
    this.seq += 1;
    return toIsoUtcString(this.currentTimeMs + this.seq * 1000);
  }

  public advanceTimeMs(deltaMs: number): void {
    this.currentTimeMs += deltaMs;
    this.purgeExpiredReservations();
  }

  public nextId<TPrefix extends Parameters<typeof createPrefixedUlid>[0]>(prefix: TPrefix) {
    this.seq += 1;
    return createPrefixedUlid(prefix, {
      timestampMs: this.currentTimeMs + this.seq,
      random: this.rng,
    });
  }

  /**
   * Creates a server-side session for a user and sets their default active tenant
   * from their primary membership. Useful both in POST /api/auth/login and test helpers.
   */
  public createSessionForUser(
    user: User,
    preferredTenantId?: TenantId,
  ): ServerSessionRecord | null {
    const userMemberships = this.db.memberships.filter((m) => m.userId === user.id);
    const activeMembership =
      (preferredTenantId
        ? userMemberships.find((m) => m.tenantId === preferredTenantId)
        : undefined) ?? userMemberships[0];

    if (!activeMembership) return null;

    this.seq += 1;
    const token = `sess__${user.id}__${activeMembership.tenantId}__${this.seq}`;
    const record: ServerSessionRecord = {
      token,
      userId: user.id,
      activeTenantId: activeMembership.tenantId,
      createdAt: toIsoUtcString(this.currentTimeMs),
    };
    this.sessions.set(token, record);
    this.activeSessionToken = token;
    if (typeof document !== 'undefined') {
      document.cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; SameSite=Lax`;
    }
    return record;
  }

  /**
   * Test/setup helper to authenticate as a specific tenant and role via session cookie.
   */
  public loginAsRole(tenantId: TenantId, role: Role = 'owner'): ServerSessionRecord {
    const membership = this.db.memberships.find((m) => m.tenantId === tenantId && m.role === role);
    const user = membership ? this.db.users.find((u) => u.id === membership.userId) : undefined;
    if (!membership || !user) {
      throw new Error(`No user found for tenant ${tenantId} with role ${role}`);
    }
    const session = this.createSessionForUser(user, tenantId);
    if (!session) {
      throw new Error(`Failed to create session for user ${user.email}`);
    }
    return session;
  }

  public resolveSessionFromRequest(request: Request): {
    record: ServerSessionRecord;
    user: User;
    activeTenant: Tenant;
    activeMembership: Membership;
    sessionPayload: AuthSession;
  } | null {
    const cookieHeader =
      request.headers.get('cookie') || (typeof document !== 'undefined' ? document.cookie : '');
    let token: string | null = null;
    for (const part of cookieHeader.split(';')) {
      const [k, v] = part.trim().split('=');
      if (k === SESSION_COOKIE_NAME && v) {
        token = decodeURIComponent(v);
        break;
      }
    }
    if (!token) {
      token = this.activeSessionToken;
    }
    if (!token || this.revokedTokens.has(token)) return null;

    let record = this.sessions.get(token);
    if (!record && token.startsWith('sess__')) {
      const parts = token.split('__');
      const userId = parts[1] as UserId | undefined;
      const tenantId = parts[2] as TenantId | undefined;
      if (userId && tenantId) {
        record = {
          token,
          userId,
          activeTenantId: tenantId,
          createdAt: toIsoUtcString(this.currentTimeMs),
        };
        this.sessions.set(token, record);
        this.activeSessionToken = token;
      }
    }
    if (!record) return null;

    const user = this.db.users.find((u) => u.id === record.userId);
    const activeTenant = this.db.tenants.find((t) => t.id === record.activeTenantId);
    const userMemberships = this.db.memberships.filter((m) => m.userId === record.userId);
    const activeMembership = userMemberships.find((m) => m.tenantId === record.activeTenantId);

    if (!user || !activeTenant || !activeMembership) return null;

    const membershipItems = userMemberships
      .map((m) => {
        const t = this.db.tenants.find((ten) => ten.id === m.tenantId);
        if (!t) return null;
        return {
          tenantId: t.id,
          tenantSlug: t.slug,
          tenantName: t.name,
          role: m.role,
          title: m.title,
          defaultCurrency: t.defaultCurrency,
          defaultLocale: t.defaultLocale,
          theme: t.theme,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return {
      record,
      user,
      activeTenant,
      activeMembership,
      sessionPayload: {
        user,
        activeTenant,
        role: activeMembership.role,
        title: activeMembership.title,
        memberships: membershipItems,
      },
    };
  }

  public getDemoAccounts(): DemoAccountItem[] {
    const accounts: DemoAccountItem[] = [];
    for (const tenant of this.db.tenants) {
      const tenantMemberships = this.db.memberships.filter((m) => m.tenantId === tenant.id);
      for (const m of tenantMemberships) {
        const user = this.db.users.find((u) => u.id === m.userId);
        if (!user) continue;
        // Include primary membership per user+tenant
        accounts.push({
          email: user.email,
          fullName: user.fullName,
          passwordHint: DEMO_DEFAULT_PASSWORD,
          tenantId: tenant.id,
          tenantName: tenant.name,
          tenantSlug: tenant.slug,
          role: m.role,
          title: m.title,
        });
      }
    }
    return accounts;
  }

  /**
   * Releases any stock reservations whose expiresAt timestamp has passed,
   * restoring available = onHand - reserved on the variant's InventoryLevel.
   */
  public purgeExpiredReservations(): number {
    const nowIso = toIsoUtcString(this.currentTimeMs);
    let releasedCount = 0;
    const activeReservations = [];

    for (const res of this.db.reservations) {
      if (res.expiresAt <= nowIso) {
        const inv = this.db.inventoryLevels.find(
          (lvl) => lvl.tenantId === res.tenantId && lvl.variantId === res.variantId,
        );
        if (inv) {
          inv.reserved = Math.max(0, inv.reserved - res.quantity);
          inv.available = inv.onHand - inv.reserved;
          inv.updatedAt = nowIso;
        }
        releasedCount += 1;
      } else {
        activeReservations.push(res);
      }
    }

    this.db.reservations = activeReservations;
    return releasedCount;
  }

  public computeDashboardSummary(
    tenantId: TenantId,
    period: DashboardPeriod = '30d',
  ): DashboardSummary | null {
    const tenant = this.db.tenants.find((t) => t.id === tenantId);
    if (!tenant) return null;

    const dayMs = 24 * 60 * 60 * 1000;
    const periodDaysMap: Record<DashboardPeriod, number> = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
      '12m': 365,
    };
    const days = periodDaysMap[period];
    const windowMs = days * dayMs;

    const tenantOrders = this.db.orders.filter((o) => o.tenantId === tenantId);
    const tenantProducts = this.db.products.filter((p) => p.tenantId === tenantId);

    const statusBreakdown: Record<OrderStatus, number> = {
      pending: 0,
      paid: 0,
      fulfilled: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      refunded: 0,
    };

    const currentCutoff = toIsoUtcString(this.currentTimeMs - windowMs);
    const prevCutoff = toIsoUtcString(this.currentTimeMs - 2 * windowMs);

    let currentRev = 0;
    let prevRev = 0;
    let currentOrders = 0;
    let prevOrders = 0;

    // Bucket revenue series into 7 buckets across the selected period
    const bucketCount = 7;
    const bucketSpanMs = windowMs / bucketCount;
    const bucketAmounts = Array.from({ length: bucketCount }, () => 0);

    for (const ord of tenantOrders) {
      if (ord.createdAt >= currentCutoff) {
        statusBreakdown[ord.status] += 1;
      }
      if (ord.status === 'cancelled') continue;

      if (ord.createdAt >= currentCutoff) {
        currentRev += ord.grandTotal.amount;
        currentOrders += 1;
        const ageMs = Math.max(0, this.currentTimeMs - new Date(ord.createdAt).getTime());
        const reversedBucket = Math.min(bucketCount - 1, Math.floor(ageMs / bucketSpanMs));
        const bucketIdx = bucketCount - 1 - reversedBucket;
        bucketAmounts[bucketIdx] = (bucketAmounts[bucketIdx] ?? 0) + ord.grandTotal.amount;
      } else if (ord.createdAt >= prevCutoff) {
        prevRev += ord.grandTotal.amount;
        prevOrders += 1;
      }
    }

    const revenueSeries: DashboardRevenuePoint[] = bucketAmounts.map((amt, idx) => {
      const bucketEndMs = this.currentTimeMs - (bucketCount - 1 - idx) * bucketSpanMs;
      const d = new Date(bucketEndMs);
      const label = `${String(d.getUTCDate()).padStart(2, '0')}.${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      return {
        label,
        amountMinor: amt,
      };
    });

    const currentAov = currentOrders > 0 ? Math.round(currentRev / currentOrders) : 0;
    const prevAov = prevOrders > 0 ? Math.round(prevRev / prevOrders) : 0;

    const lowStockLevels = this.db.inventoryLevels.filter(
      (i) => i.tenantId === tenantId && i.available <= i.lowStockThreshold,
    );

    const lowStockItems: DashboardLowStockItem[] = lowStockLevels.slice(0, 8).map((lvl) => {
      const prd = tenantProducts.find((p) => p.variants.some((v) => v.id === lvl.variantId));
      const vr = prd?.variants.find((v) => v.id === lvl.variantId);
      return {
        variantId: lvl.variantId,
        productId: prd?.id ?? this.nextId('prd'),
        productTitle: prd?.title ?? lvl.sku,
        variantTitle: vr?.title ?? lvl.sku,
        sku: lvl.sku,
        available: lvl.available,
        lowStockThreshold: lvl.lowStockThreshold,
      };
    });

    const lowStockCount = lowStockLevels.length;
    const pct = (curr: number, prev: number) =>
      prev === 0 ? 0 : Number((((curr - prev) / prev) * 100).toFixed(1));

    const periodLabelsTr: Record<DashboardPeriod, string> = {
      '7d': 'Son 7 Gün',
      '30d': 'Son 30 Gün',
      '90d': 'Son 90 Gün',
      '12m': 'Son 12 Ay',
    };
    const periodLabelsEn: Record<DashboardPeriod, string> = {
      '7d': 'Last 7 Days',
      '30d': 'Last 30 Days',
      '90d': 'Last 90 Days',
      '12m': 'Last 12 Months',
    };

    return {
      tenantId,
      period,
      periodLabel: tenant.defaultLocale === 'tr' ? periodLabelsTr[period] : periodLabelsEn[period],
      currency: tenant.defaultCurrency,
      revenue: {
        current: createMoney(currentRev, tenant.defaultCurrency),
        previous: createMoney(prevRev, tenant.defaultCurrency),
        changePercent: pct(currentRev, prevRev),
      },
      ordersCount: {
        current: currentOrders,
        previous: prevOrders,
        changePercent: pct(currentOrders, prevOrders),
      },
      averageOrderValue: {
        current: createMoney(currentAov, tenant.defaultCurrency),
        previous: createMoney(prevAov, tenant.defaultCurrency),
        changePercent: pct(currentAov, prevAov),
      },
      lowStockCount: {
        current: lowStockCount,
        previous: lowStockCount + 2,
        changePercent: pct(lowStockCount, lowStockCount + 2),
      },
      statusBreakdown,
      revenueSeries,
      recentOrders: tenantOrders.slice(0, 10),
      lowStockItems,
      totalOrdersCount: tenantOrders.length,
      totalProductsCount: tenantProducts.length,
      totalVariantsCount: this.db.inventoryLevels.filter((i) => i.tenantId === tenantId).length,
    };
  }
}

export const mockStore = new MockCommerceStore();
