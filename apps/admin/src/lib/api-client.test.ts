import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { mockStore, server } from '@tezgah/mocks';
import {
  ApiContractValidationError,
  ApiProblemError,
  adminApi,
  callCatalogEndpoint,
} from './api-client';

describe('adminApi & callCatalogEndpoint', () => {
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

  it('validates successful responses with Zod schemas from API_CATALOG', async () => {
    const accounts = await adminApi.listDemoAccounts();
    expect(accounts.items.length).toBeGreaterThanOrEqual(9);
  });

  it('converts HTTP 4xx/5xx RFC 9457 responses into typed ApiProblemError', async () => {
    await expect(
      adminApi.login({ email: 'sinan@ayvalikzeytinevi.com.tr', password: 'WrongPassword!' }),
    ).rejects.toThrow(ApiProblemError);

    try {
      await adminApi.getSession();
    } catch (err) {
      expect(err).toBeInstanceOf(ApiProblemError);
      if (err instanceof ApiProblemError) {
        expect(err.status).toBe(401);
        expect(err.problem.title).toBe('Authentication Required');
      }
    }
  });

  it('throws ApiContractValidationError when server response violates Zod contract', async () => {
    server.use(
      http.get('*/api/auth/demo-accounts', () => {
        return HttpResponse.json({ items: [{ invalidField: 123 }] });
      }),
    );

    await expect(callCatalogEndpoint('authListDemoAccounts')).rejects.toThrow(
      ApiContractValidationError,
    );
  });

  it('automatically attaches an Idempotency-Key header on write endpoints that require it', async () => {
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Expected Ayvalık tenant');
    mockStore.loginAsRole(ayvalik.id, 'owner');

    const capturedKeys: string[] = [];
    server.events.on('request:start', ({ request }) => {
      if (request.url.includes('/transition')) {
        const key = request.headers.get('idempotency-key');
        if (key) {
          capturedKeys.push(key);
        }
      }
    });

    const paidOrder = mockStore.db.orders.find(
      (o) => o.tenantId === ayvalik.id && o.status === 'paid',
    );
    if (!paidOrder) throw new Error('Expected paid order');

    const updated = await adminApi.transitionOrder(paidOrder.id, { toStatus: 'fulfilled' });
    expect(updated.status).toBe('fulfilled');
    expect(capturedKeys.length).toBeGreaterThan(0);
    expect(capturedKeys[0]?.startsWith('adminTransitionOrder-')).toBe(true);
  });
});
