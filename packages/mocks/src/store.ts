import type {
  Cart,
  DashboardSummary,
  Order,
  OrderStatus,
  Payment,
  Refund,
  TenantId,
} from '@tezgah/contracts';
import { createMoney, createPrefixedUlid, toIsoUtcString } from '@tezgah/contracts';
import {
  SEED_ANCHOR_MS,
  createSeededRng,
  generateDeterministicSeed,
  type MockDatabaseSnapshot,
} from './seed';

export interface IdempotencyRecord {
  status: number;
  body: Order | Payment | Refund;
}

export class MockCommerceStore {
  public db: MockDatabaseSnapshot;
  public carts: Map<string, Cart> = new Map();
  public idempotencyCache: Map<string, IdempotencyRecord> = new Map();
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
    this.currentTimeMs = SEED_ANCHOR_MS;
    this.rng = createSeededRng(909090);
    this.seq = 1;
  }

  public nowMs(): number {
    return this.currentTimeMs;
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

  public computeDashboardSummary(tenantId: TenantId): DashboardSummary | null {
    const tenant = this.db.tenants.find((t) => t.id === tenantId);
    if (!tenant) return null;

    const tenantOrders = this.db.orders.filter((o) => o.tenantId === tenantId);
    const statusBreakdown: Record<OrderStatus, number> = {
      pending: 0,
      paid: 0,
      fulfilled: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
      refunded: 0,
    };

    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    const currentCutoff = toIsoUtcString(this.currentTimeMs - thirtyDaysMs);
    const prevCutoff = toIsoUtcString(this.currentTimeMs - 2 * thirtyDaysMs);

    let currentRev = 0;
    let prevRev = 0;
    let currentOrders = 0;
    let prevOrders = 0;

    for (const ord of tenantOrders) {
      statusBreakdown[ord.status] += 1;
      if (ord.status === 'cancelled') continue;

      if (ord.createdAt >= currentCutoff) {
        currentRev += ord.grandTotal.amount;
        currentOrders += 1;
      } else if (ord.createdAt >= prevCutoff) {
        prevRev += ord.grandTotal.amount;
        prevOrders += 1;
      }
    }

    const currentAov = currentOrders > 0 ? Math.round(currentRev / currentOrders) : 0;
    const prevAov = prevOrders > 0 ? Math.round(prevRev / prevOrders) : 0;

    const lowStockCount = this.db.inventoryLevels.filter(
      (i) => i.tenantId === tenantId && i.available <= i.lowStockThreshold,
    ).length;

    const pct = (curr: number, prev: number) =>
      prev === 0 ? 0 : Number((((curr - prev) / prev) * 100).toFixed(1));

    return {
      tenantId,
      periodLabel: tenant.defaultLocale === 'tr' ? 'Son 30 Gün' : 'Last 30 Days',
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
    };
  }
}

export const mockStore = new MockCommerceStore();
