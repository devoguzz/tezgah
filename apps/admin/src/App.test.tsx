import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryHistory } from '@tanstack/react-router';
import { http, HttpResponse } from 'msw';
import { mockStore, server } from '@tezgah/mocks';
import { App } from './App';

describe('Tezgah Admin Application Pages (Testing Library + MSW Node)', () => {
  beforeAll(() => {
    server.listen();
  });

  afterEach(() => {
    server.resetHandlers();
    mockStore.reset();
    window.localStorage.clear();
  });

  afterAll(() => {
    server.close();
  });

  it('redirects unauthenticated users to /login, autofills demo credentials, and returns to requested route', async () => {
    const user = userEvent.setup();
    const history = createMemoryHistory({ initialEntries: ['/orders?status=paid'] });

    render(<App history={history} />);

    // Redirected to login page
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Yönetim Paneline Giriş/i })).toBeInTheDocument();
    });

    // Click Sinan Kurtuluş (owner) demo card to autofill email & password
    const sinanButton = await screen.findByRole('button', { name: /Sinan Kurtuluş/i });
    await user.click(sinanButton);

    await user.click(screen.getByRole('button', { name: /Giriş Yap/i }));

    // Returned to /orders?status=paid after login
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Siparişler' })).toBeInTheDocument();
    });
    expect(history.location.pathname).toBe('/orders');
    expect(history.location.search).toContain('status=paid');
  });

  it('renders Dashboard metrics, switches periods in URL, and displays recent orders and low stock items', async () => {
    const user = userEvent.setup();
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Missing Ayvalık tenant');
    mockStore.loginAsRole(ayvalik.id, 'owner');

    const history = createMemoryHistory({ initialEntries: ['/'] });
    render(<App history={history} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'İşletme Özeti' })).toBeInTheDocument();
    });

    expect(await screen.findByText('Dönem Net Cirosu')).toBeInTheDocument();
    expect(screen.getByText('Son 10 Sipariş')).toBeInTheDocument();
    expect(screen.getByText('Kritik Stoklu Ürünler')).toBeInTheDocument();

    // Switch period to 7d and verify URL update
    await user.click(screen.getByRole('button', { name: '7 Gün' }));
    await waitFor(() => {
      expect(history.location.search).toContain('period=7d');
    });
  });

  it('filters Orders list in URL and performs bulk transition with skipped order summary', async () => {
    const user = userEvent.setup();
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Missing Ayvalık tenant');
    mockStore.loginAsRole(ayvalik.id, 'owner');

    const history = createMemoryHistory({ initialEntries: ['/orders'] });
    render(<App history={history} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Siparişler' })).toBeInTheDocument();
    });

    // Toggle "Ödendi" status filter and verify URL
    const paidFilterBtn = screen.getByRole('button', { name: 'Ödendi' });
    await user.click(paidFilterBtn);
    await waitFor(() => {
      expect(history.location.search).toContain('status=paid');
    });

    // Select first row and trigger bulk "Seçilileri Hazırlandı Yap"
    const row1Check = await screen.findByRole('checkbox', { name: 'Satır 1 seç' });
    await user.click(row1Check);

    const bulkBtn = await screen.findByRole('button', { name: 'Seçilileri Hazırlandı Yap' });
    await user.click(bulkBtn);

    await waitFor(() => {
      expect(screen.getByText(/Toplu işlem tamamlandı/i)).toBeInTheDocument();
    });
  });

  it('transitions Order Detail state optimistically, rolls back with Toast on server error, and enforces RBAC button visibility for owner vs staff', async () => {
    const user = userEvent.setup();
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Missing Ayvalık tenant');

    const paidOrder = mockStore.db.orders.find(
      (o) => o.tenantId === ayvalik.id && o.status === 'paid',
    );
    if (!paidOrder) throw new Error('Missing paid order');

    // 1. Mount as owner -> sees "Hazırlandı Yap", "Siparişi İptal Et", and "İade Oluştur"
    mockStore.loginAsRole(ayvalik.id, 'owner');
    const ownerHistory = createMemoryHistory({
      initialEntries: [`/orders/${paidOrder.id}`],
    });
    const { unmount } = render(<App history={ownerHistory} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: paidOrder.orderNumber })).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'Hazırlandı Yap' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Siparişi İptal Et' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'İade Oluştur' })).toBeInTheDocument();

    // Test optimistic rollback when transition endpoint fails
    server.use(
      http.post('*/api/admin/orders/:orderId/transition', () => {
        return HttpResponse.json(
          {
            type: 'https://tezgah.app/problems/server-error',
            title: 'Geçici Sunucu Hatası',
            status: 500,
            detail: 'Kargo servisine bağlanılamadı.',
            instance: `/api/admin/orders/${paidOrder.id}/transition`,
          },
          { status: 500 },
        );
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Hazırlandı Yap' }));
    await waitFor(() => {
      expect(screen.getByText(/önceki duruma geri alındı/i)).toBeInTheDocument();
    });

    // Restore handler and perform valid transition paid -> fulfilled
    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Hazırlandı Yap' }));

    await waitFor(() => {
      expect(screen.getByText(/Durum değişti: Ödendi → Hazırlandı/i)).toBeInTheDocument();
    });
    unmount();

    // 2. Mount another paid order as staff -> "İade Oluştur" and "Siparişi İptal Et" must NOT be visible
    const secondPaidOrder = mockStore.db.orders.find(
      (o) => o.tenantId === ayvalik.id && o.status === 'paid',
    );
    if (!secondPaidOrder) throw new Error('Missing second paid order');

    mockStore.loginAsRole(ayvalik.id, 'staff');
    const staffHistory = createMemoryHistory({
      initialEntries: [`/orders/${secondPaidOrder.id}`],
    });
    render(<App history={staffHistory} />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: secondPaidOrder.orderNumber }),
      ).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'Hazırlandı Yap' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'İade Oluştur' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Siparişi İptal Et' })).not.toBeInTheDocument();
  });

  it('renders 404 NotFoundPage when navigating to an order belonging to a different tenant', async () => {
    const ayvalik = mockStore.db.tenants[0];
    const berlin = mockStore.db.tenants[2];
    if (!ayvalik || !berlin) throw new Error('Missing tenants');

    mockStore.loginAsRole(ayvalik.id, 'owner');
    const berlinOrder = mockStore.db.orders.find((o) => o.tenantId === berlin.id);
    if (!berlinOrder) throw new Error('Missing Berlin order');

    const history = createMemoryHistory({
      initialEntries: [`/orders/${berlinOrder.id}`],
    });
    render(<App history={history} />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          level: 1,
          name: /Kayıt veya Sayfa Bulunamadı \(404\)/i,
        }),
      ).toBeInTheDocument();
    });
  });
});
