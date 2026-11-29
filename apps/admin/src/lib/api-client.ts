import type { z } from 'zod';
import {
  API_CATALOG,
  ProblemDetailsSchema,
  type ApiCatalogKey,
  type AuthLoginBody,
  type AuthSwitchTenantBody,
  type BulkOrderTransitionBody,
  type BulkProductStatusBody,
  type CreateRefundBody,
  type CursorPaginationQuery,
  type DashboardPeriod,
  type InventoryAdjustBody,
  type OrderId,
  type OrderTransitionBody,
  type ProblemDetails,
  type ProductId,
  type UpdateInventoryThresholdBody,
  type UpsertProductBody,
  type VariantId,
} from '@tezgah/contracts';

export class ApiProblemError extends Error {
  public readonly problem: ProblemDetails;
  public readonly status: number;

  constructor(problem: ProblemDetails) {
    super(problem.detail || problem.title);
    this.name = 'ApiProblemError';
    this.problem = problem;
    this.status = problem.status;
  }
}

export class ApiContractValidationError extends Error {
  public readonly endpointId: string;
  public readonly issues: unknown;

  constructor(endpointId: string, issues: unknown) {
    super(`Response payload failed Zod contract validation for endpoint '${endpointId}'`);
    this.name = 'ApiContractValidationError';
    this.endpointId = endpointId;
    this.issues = issues;
  }
}

export function generateIdempotencyKey(prefix = 'idem'): string {
  const randomPart =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${randomPart}`;
}

export interface ApiCallOptions {
  params?: Record<string, string>;
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  idempotencyKey?: string;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

type EndpointResponse<K extends ApiCatalogKey> = z.infer<(typeof API_CATALOG)[K]['response']>;

export async function callCatalogEndpoint<K extends ApiCatalogKey>(
  key: K,
  options: ApiCallOptions = {},
): Promise<EndpointResponse<K>> {
  const endpoint = API_CATALOG[key];
  let path: string = endpoint.path;

  if (options.params) {
    for (const [paramKey, paramVal] of Object.entries(options.params)) {
      path = path.replace(`:${paramKey}`, encodeURIComponent(paramVal));
    }
  }

  const searchParams = new URLSearchParams();
  if (options.query) {
    for (const [qKey, qVal] of Object.entries(options.query)) {
      if (qVal !== undefined && qVal !== '') {
        searchParams.set(qKey, String(qVal));
      }
    }
  }

  const qs = searchParams.toString();
  const url = qs ? `${path}?${qs}` : path;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (endpoint.requiresIdempotencyKey) {
    headers['Idempotency-Key'] = options.idempotencyKey ?? generateIdempotencyKey(endpoint.id);
  }

  const response = await fetch(url, {
    method: endpoint.method,
    headers,
    credentials: 'same-origin',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  const rawJson: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const parsedProblem = ProblemDetailsSchema.safeParse(rawJson);
    if (parsedProblem.success) {
      throw new ApiProblemError(parsedProblem.data);
    }
    throw new ApiProblemError({
      type: `https://tezgah.app/problems/http-${response.status}`,
      title: response.statusText || 'HTTP Error',
      status: response.status >= 400 && response.status < 600 ? response.status : 500,
      detail:
        typeof rawJson === 'object' && rawJson !== null && 'detail' in rawJson
          ? String(rawJson.detail)
          : `Request failed with status ${response.status}`,
      instance: path,
    });
  }

  const parsedResponse = endpoint.response.safeParse(rawJson);
  if (!parsedResponse.success) {
    throw new ApiContractValidationError(endpoint.id, parsedResponse.error.issues);
  }

  return parsedResponse.data as EndpointResponse<K>;
}

export const adminApi = {
  listDemoAccounts: () => callCatalogEndpoint('authListDemoAccounts'),
  login: (body: AuthLoginBody) => callCatalogEndpoint('authLogin', { body }),
  logout: () => callCatalogEndpoint('authLogout'),
  getSession: () => callCatalogEndpoint('authGetSession'),
  switchTenant: (body: AuthSwitchTenantBody) => callCatalogEndpoint('authSwitchTenant', { body }),

  getDashboardSummary: (period: DashboardPeriod = '30d', scenario?: string) =>
    callCatalogEndpoint('adminDashboardSummary', {
      query: { period, ...(scenario ? { __scenario: scenario } : {}) },
    }),

  listOrders: (query: Partial<CursorPaginationQuery> & { __scenario?: string } = {}) =>
    callCatalogEndpoint('adminListOrders', {
      query: {
        cursor: query.cursor,
        limit: query.limit,
        sortBy: query.sortBy,
        sortDir: query.sortDir,
        search: query.search,
        status: query.status,
        dateFrom: query.dateFrom,
        dateTo: query.dateTo,
        ...(query.__scenario ? { __scenario: query.__scenario } : {}),
      },
    }),

  getOrder: (orderId: OrderId | string) =>
    callCatalogEndpoint('adminGetOrder', {
      params: { orderId: String(orderId) },
    }),

  transitionOrder: (
    orderId: OrderId | string,
    body: OrderTransitionBody,
    idempotencyKey?: string,
  ) =>
    callCatalogEndpoint('adminTransitionOrder', {
      params: { orderId: String(orderId) },
      body,
      idempotencyKey,
    }),

  bulkTransitionOrders: (body: BulkOrderTransitionBody, idempotencyKey?: string) =>
    callCatalogEndpoint('adminBulkTransitionOrders', {
      body,
      idempotencyKey,
    }),

  createRefund: (body: CreateRefundBody, idempotencyKey?: string) =>
    callCatalogEndpoint('adminCreateRefund', {
      body,
      idempotencyKey,
    }),

  listCategories: () => callCatalogEndpoint('adminListCategories'),

  checkProductSlug: (slug: string, excludeProductId?: ProductId | string) =>
    callCatalogEndpoint('adminCheckProductSlug', {
      query: {
        slug,
        excludeProductId: excludeProductId ? String(excludeProductId) : undefined,
      },
    }),

  listProducts: (query: Partial<CursorPaginationQuery> & { __scenario?: string } = {}) =>
    callCatalogEndpoint('adminListProducts', {
      query: {
        cursor: query.cursor,
        limit: query.limit,
        sortBy: query.sortBy,
        sortDir: query.sortDir,
        search: query.search,
        status: query.status,
        categoryId: query.categoryId,
        stockStatus: query.stockStatus,
        ...(query.__scenario ? { __scenario: query.__scenario } : {}),
      },
    }),

  getProduct: (productId: ProductId | string) =>
    callCatalogEndpoint('adminGetProduct', {
      params: { productId: String(productId) },
    }),

  createProduct: (body: UpsertProductBody, idempotencyKey?: string) =>
    callCatalogEndpoint('adminCreateProduct', {
      body,
      idempotencyKey,
    }),

  updateProduct: (productId: ProductId | string, body: UpsertProductBody) =>
    callCatalogEndpoint('adminUpdateProduct', {
      params: { productId: String(productId) },
      body,
    }),

  deleteProduct: (productId: ProductId | string) =>
    callCatalogEndpoint('adminDeleteProduct', {
      params: { productId: String(productId) },
    }),

  bulkUpdateProductStatus: (body: BulkProductStatusBody, idempotencyKey?: string) =>
    callCatalogEndpoint('adminBulkUpdateProductStatus', {
      body,
      idempotencyKey,
    }),

  listInventory: (query: Partial<CursorPaginationQuery> & { __scenario?: string } = {}) =>
    callCatalogEndpoint('adminListInventory', {
      query: {
        cursor: query.cursor,
        limit: query.limit,
        sortBy: query.sortBy,
        sortDir: query.sortDir,
        search: query.search,
        status: query.status,
        ...(query.__scenario ? { __scenario: query.__scenario } : {}),
      },
    }),

  adjustInventory: (body: InventoryAdjustBody) =>
    callCatalogEndpoint('adminAdjustInventory', {
      body,
    }),

  updateInventoryThreshold: (variantId: VariantId | string, body: UpdateInventoryThresholdBody) =>
    callCatalogEndpoint('adminUpdateInventoryThreshold', {
      params: { variantId: String(variantId) },
      body,
    }),

  listStockReservations: () => callCatalogEndpoint('adminListStockReservations'),

  listCustomers: (query: Partial<CursorPaginationQuery> = {}) =>
    callCatalogEndpoint('adminListCustomers', {
      query: { cursor: query.cursor, limit: query.limit, search: query.search },
    }),

  listPayments: (query: Partial<CursorPaginationQuery> = {}) =>
    callCatalogEndpoint('adminListPayments', {
      query: { cursor: query.cursor, limit: query.limit },
    }),

  listRefunds: (query: Partial<CursorPaginationQuery> = {}) =>
    callCatalogEndpoint('adminListRefunds', {
      query: { cursor: query.cursor, limit: query.limit },
    }),

  listAuditEvents: (query: Partial<CursorPaginationQuery> = {}) =>
    callCatalogEndpoint('adminListAuditEvents', {
      query: {
        cursor: query.cursor,
        limit: query.limit,
        entityId: query.entityId,
      },
    }),
};
