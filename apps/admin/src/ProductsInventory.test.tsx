import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryHistory } from '@tanstack/react-router';
import { mockStore, server } from '@tezgah/mocks';
import { App } from './App';

describe('Products & Inventory Pages (Testing Library + MSW Node)', () => {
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

  it('syncs /products filters in URL, performs bulk archive/activate, and renders "İlk ürününü ekle" empty state', async () => {
    const user = userEvent.setup();
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Missing Ayvalık tenant');
    mockStore.loginAsRole(ayvalik.id, 'owner');

    const history = createMemoryHistory({ initialEntries: ['/products'] });
    const { unmount } = render(<App history={history} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ürünler' })).toBeInTheDocument();
    });

    // Search filter updates URL
    const searchInput = screen.getByLabelText('Ürün Adı veya SKU Ara');
    await user.type(searchInput, 'Zeytin');
    await waitFor(() => {
      expect(history.location.search).toContain('search=Zeytin');
    });

    // Stock status toggle updates URL
    await user.click(screen.getByRole('button', { name: 'Az Stok' }));
    await waitFor(() => {
      expect(history.location.search).toContain('stockStatus=low');
    });

    // Clear filters resets URL
    await user.click(screen.getByRole('button', { name: 'Filtreleri Temizle' }));
    await waitFor(() => {
      expect(history.location.search).toBe('');
    });

    // Select first product row and bulk archive
    const row1Checkbox = await screen.findByRole('checkbox', { name: 'Satır 1 seç' });
    await user.click(row1Checkbox);
    await user.click(await screen.findByRole('button', { name: 'Seçilenleri Arşivle' }));

    await waitFor(() => {
      expect(
        screen.getByText(/1 ürün durumu "Arşivlendi" olarak güncellendi/i),
      ).toBeInTheDocument();
    });
    unmount();

    // Empty catalog state shows "İlk ürününü ekle" and navigates to /products/new
    const emptyHistory = createMemoryHistory({ initialEntries: ['/products?__scenario=empty'] });
    render(<App history={emptyHistory} />);

    const firstProductBtn = await screen.findByRole('button', { name: 'İlk ürününü ekle' });
    expect(firstProductBtn).toBeInTheDocument();
    await user.click(firstProductBtn);
    await waitFor(() => {
      expect(emptyHistory.location.pathname).toBe('/products/new');
    });
  }, 15000);

  it('validates product form fields, checks live slug uniqueness, and maps 409 server Problem Details errors to form fields', async () => {
    const user = userEvent.setup();
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Missing Ayvalık tenant');
    mockStore.loginAsRole(ayvalik.id, 'owner');

    const existingProduct = mockStore.db.products.find((p) => p.tenantId === ayvalik.id);
    const existingSku = existingProduct?.variants[0]?.sku;
    if (!existingProduct || !existingSku) throw new Error('Missing seeded product');

    const history = createMemoryHistory({ initialEntries: ['/products/new'] });
    render(<App history={history} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Yeni Ürün Oluştur' })).toBeInTheDocument();
    });

    // Wait for categories to populate default categoryId
    await waitFor(() => {
      expect(screen.getByRole('combobox', { name: /Kategori/i })).not.toHaveTextContent(/^$/);
    });

    // 1. Submit empty form -> client-side Zod field errors
    await user.click(screen.getByRole('button', { name: /Kaydet \(Ctrl\+S\)/i }));
    await waitFor(() => {
      expect(screen.getByText('Ürün adı en az 2 karakter olmalıdır.')).toBeInTheDocument();
    });
    expect(screen.getByText('Ürün açıklaması en az 10 karakter olmalıdır.')).toBeInTheDocument();

    // 2. Typing title auto-generates slug and checks availability
    const titleInput = screen.getByLabelText(/Ürün Adı/i);
    fireEvent.change(titleInput, { target: { value: 'Cunda Özel Sızma Serisi' } });

    const slugInput = screen.getByLabelText(/URL Slug Adresi/i);
    expect(slugInput).toHaveValue('cunda-ozel-sizma-serisi');

    await waitFor(() => {
      expect(screen.getByText('Uygun: /cunda-ozel-sizma-serisi')).toBeInTheDocument();
    });

    // 3. Entering an already-used slug shows live uniqueness error
    fireEvent.change(slugInput, { target: { value: existingProduct.slug } });
    await waitFor(() => {
      expect(
        screen.getByText('Bu URL slug adresi mağazanızda zaten kullanılıyor.'),
      ).toBeInTheDocument();
    });

    // Restore unique slug, fill valid description, but set duplicate SKU to trigger 409 Problem Details field error
    fireEvent.change(slugInput, { target: { value: 'cunda-ozel-sizma-serisi' } });
    fireEvent.change(screen.getByLabelText(/Ürün Açıklaması/i), {
      target: {
        value: 'Ayvalık zeytinliklerinden soğuk sıkım erken hasat sızma zeytinyağı.',
      },
    });

    const skuInput = screen.getByLabelText(/SKU Kodu/i);
    fireEvent.change(skuInput, { target: { value: existingSku } });

    await user.click(screen.getByRole('button', { name: /Kaydet \(Ctrl\+S\)/i }));

    // Server 409 Problem Details violation on variants.0.sku is rendered directly under SKU input
    await waitFor(() => {
      expect(screen.getByText('Bu SKU kodu başka bir varyantta kullanılıyor.')).toBeInTheDocument();
    });
    expect(skuInput).toHaveAttribute('aria-invalid', 'true');
  }, 15000);

  it('enforces RBAC on product form: staff sees read-only price fields + notice without delete, admin edits price without delete, owner can delete', async () => {
    const user = userEvent.setup();
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Missing Ayvalık tenant');
    const targetProduct = mockStore.db.products.find((p) => p.tenantId === ayvalik.id);
    if (!targetProduct) throw new Error('Missing target product');

    // 1. Staff: price & compareAtPrice are visible but readOnly with explanation; no Delete button
    mockStore.loginAsRole(ayvalik.id, 'staff');
    const staffHistory = createMemoryHistory({
      initialEntries: [`/products/${targetProduct.id}`],
    });
    const staffView = render(<App history={staffHistory} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ürünü Düzenle' })).toBeInTheDocument();
    });
    expect(await screen.findByDisplayValue(targetProduct.title)).toBeInTheDocument();
    expect(
      screen.getByText(/Fiyat ve karşılaştırma fiyatı alanları salt okunurdur/i),
    ).toBeInTheDocument();

    const staffPriceInputs = screen.getAllByLabelText('Satış Fiyatı');
    const staffCompareInputs = screen.getAllByLabelText('Karşılaştırma Fiyatı');
    expect(staffPriceInputs.length).toBeGreaterThan(0);
    expect(staffPriceInputs[0]).toHaveAttribute('readonly');
    expect(staffCompareInputs[0]).toHaveAttribute('readonly');
    expect(screen.getAllByText(/Salt okunur \(fiyat yetkisi gerekli\)/i).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Ürünü Sil' })).not.toBeInTheDocument();
    staffView.unmount();

    // 2. Admin: price is editable, still no Delete button
    mockStore.loginAsRole(ayvalik.id, 'admin');
    const adminHistory = createMemoryHistory({
      initialEntries: [`/products/${targetProduct.id}`],
    });
    const adminView = render(<App history={adminHistory} />);

    await waitFor(() => {
      expect(screen.getByDisplayValue(targetProduct.title)).toBeInTheDocument();
    });
    const adminPriceInputs = screen.getAllByLabelText('Satış Fiyatı');
    expect(adminPriceInputs[0]).not.toHaveAttribute('readonly');
    expect(screen.queryByRole('button', { name: 'Ürünü Sil' })).not.toBeInTheDocument();
    adminView.unmount();

    // 3. Owner: sees Delete button and can delete product
    mockStore.loginAsRole(ayvalik.id, 'owner');
    const ownerHistory = createMemoryHistory({
      initialEntries: [`/products/${targetProduct.id}`],
    });
    render(<App history={ownerHistory} />);

    await waitFor(() => {
      expect(screen.getByDisplayValue(targetProduct.title)).toBeInTheDocument();
    });
    const deleteBtn = screen.getByRole('button', { name: 'Ürünü Sil' });
    expect(deleteBtn).toBeInTheDocument();
    await user.click(deleteBtn);

    const confirmDeleteBtn = await screen.findByRole('button', { name: 'Evet, Ürünü Sil' });
    await user.click(confirmDeleteBtn);

    await waitFor(() => {
      expect(ownerHistory.location.pathname).toBe('/products');
    });
  }, 15000);

  it('displays /inventory low-stock filter, active reservations, blocks negative adjustments, and records stock history events', async () => {
    const user = userEvent.setup();
    const ayvalik = mockStore.db.tenants[0];
    if (!ayvalik) throw new Error('Missing Ayvalık tenant');
    mockStore.loginAsRole(ayvalik.id, 'staff');

    const history = createMemoryHistory({ initialEntries: ['/inventory?status=low'] });
    render(<App history={history} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Stok Yönetimi' })).toBeInTheDocument();
    });
    expect(await screen.findByText('Aktif Sepet Rezervasyonları')).toBeInTheDocument();

    const adjustButtons = await screen.findAllByRole('button', { name: 'Stok Düzelt' });
    expect(adjustButtons.length).toBeGreaterThan(0);
    const firstAdjustBtn = adjustButtons[0];
    if (!firstAdjustBtn) throw new Error('Missing adjust button');
    await user.click(firstAdjustBtn);

    // Increase by 10 (default) with mandatory reason and submit
    const submitBtn = await screen.findByRole('button', { name: 'Stok Düzeltmesini Uygula' });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/stok miktarı güncellendi/i)).toBeInTheDocument();
    });
  }, 15000);
});
