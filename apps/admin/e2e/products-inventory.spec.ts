import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(__dirname, '../../../docs/reports/assets/04');

const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

test.describe('Tezgah Admin Products & Inventory E2E (Production Build + MSW)', () => {
  test.beforeAll(() => {
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
  });

  test('1. owner creates new product (2 options, 4 variants, image) -> visible in /products -> adds stock in /inventory -> Dashboard low-stock count changes', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');

    // Login as Ayvalık owner (Sinan Kurtuluş)
    await page.getByRole('button', { name: /Sinan Kurtuluş/i }).click();
    await page.getByRole('button', { name: 'Giriş Yap' }).click();

    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();

    // Read initial low-stock count on Dashboard
    const lowStockCardLink = page.getByRole('link', { name: /Kritik Stoklu Varyant/i });
    await expect(lowStockCardLink).toBeVisible();
    const initialLowStockRaw = (await lowStockCardLink.locator('.tz-text-xl').textContent()) ?? '0';
    const initialLowStock = Number(initialLowStockRaw.replace(/\D/g, ''));

    // Open Ctrl+K Command Palette and run "Yeni ürün oluştur"
    await page.keyboard.press('Control+k');
    await page.getByRole('option', { name: 'Yeni ürün oluştur' }).click();

    await expect(page.getByRole('heading', { name: 'Yeni Ürün Oluştur' })).toBeVisible();

    // Fill title, verify auto-slug & availability, fill description
    await page.locator('#product-title').fill('Ayvalık Erken Hasat Özel Seçki');
    await expect(page.locator('#product-slug')).toHaveValue('ayvalik-erken-hasat-ozel-secki');
    await expect(page.getByText('Uygun: /ayvalik-erken-hasat-ozel-secki')).toBeVisible();

    await page
      .locator('#product-description')
      .fill(
        'Ayvalık asırlık zeytin ağaçlarından soğuk sıkım filtre edilmemiş erken hasat zeytinyağı.',
      );

    // Upload image via FileUpload and verify Primary badge
    await page.locator('#product-images').setInputFiles({
      name: 'erken-hasat-sise.png',
      mimeType: 'image/png',
      buffer: TINY_PNG_BUFFER,
    });
    await expect(page.getByText('Ana Görsel', { exact: true })).toBeVisible();

    // Add 2 options -> 2 × 2 = 4 automatic variant combinations
    await page.getByRole('button', { name: 'Seçenek Ekle' }).click();
    await page.locator('#option-name-0').fill('Hacim');
    await page.locator('#option-values-0').fill('500 ml, 2 L');

    await page.getByRole('button', { name: 'Seçenek Ekle' }).click();
    await page.locator('#option-name-1').fill('Ambalaj');
    await page.locator('#option-values-1').fill('Cam Şişe, Teneke');

    await expect(page.getByText('Varyant: 500 ml / Cam Şişe')).toBeVisible();
    await expect(page.getByText('Varyant: 500 ml / Teneke')).toBeVisible();
    await expect(page.getByText('Varyant: 2 L / Cam Şişe')).toBeVisible();
    await expect(page.getByText('Varyant: 2 L / Teneke')).toBeVisible();

    // Set price via NumberField (stored in integer minor units) and save via Ctrl+S
    await page.locator('#variant-price-0').fill('450');
    await page.keyboard.press('Control+s');

    await expect(page.getByRole('heading', { name: 'Ürünü Düzenle' })).toBeVisible();
    await expect(page.getByText('Yeni ürün başarıyla oluşturuldu.', { exact: true })).toBeVisible();

    // Navigate to /products via SideNav and verify product is in the list
    const sideNav = page.getByRole('complementary', { name: 'Ana menü' });
    await sideNav.getByRole('button', { name: /Ürünler/i }).click();

    await expect(page.getByRole('heading', { name: 'Ürünler', exact: true })).toBeVisible();
    await page.locator('#products-search').fill('Ayvalık Erken Hasat Özel Seçki');
    await expect(page).toHaveURL(/search=/);
    await expect(
      page.locator('table').getByRole('link', { name: 'Ayvalık Erken Hasat Özel Seçki' }),
    ).toBeVisible();
    await expect(page.locator('table')).toContainText('4 varyant');

    // Return to Dashboard: 4 new 0-stock variants increased low-stock count by 4
    await sideNav.getByRole('button', { name: /Genel Bakış/i }).click();
    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();
    await expect(lowStockCardLink.locator('.tz-text-xl')).toHaveText(String(initialLowStock + 4));

    // Click Dashboard low-stock StatCard -> navigates to /inventory?status=low
    await lowStockCardLink.click();
    await expect(page).toHaveURL(/\/inventory\?status=low/);
    await expect(page.getByRole('heading', { name: 'Stok Yönetimi' })).toBeVisible();

    // Switch filter to "Tükendi" (out_of_stock) where the 4 new 0-stock variants live, then add 30 units
    await page.getByRole('button', { name: 'Tükendi', exact: true }).click();
    await expect(page).toHaveURL(/status=out_of_stock/);
    await page.locator('#inventory-search').fill('Ayvalık Erken Hasat Özel Seçki');
    const firstRow = page.locator('table').first().locator('tbody tr').first();
    await expect(firstRow).toContainText('Ayvalık Erken Hasat Özel Seçki');
    await firstRow.getByRole('button', { name: 'Stok Düzelt' }).click();

    await page.locator('#adjust-quantity').fill('30');
    await page.getByRole('button', { name: 'Stok Düzeltmesini Uygula' }).click();

    await expect(page.getByText(/stok miktarı güncellendi/i).first()).toBeVisible();

    // Clear low-stock filter to inspect the updated variant's stock history timeline
    await page.getByRole('button', { name: 'Tümü', exact: true }).click();
    await expect(page.locator('table tbody tr').first()).toContainText('30');
    await page.locator('table tbody tr').first().getByRole('button', { name: 'Geçmiş' }).click();
    await expect(
      page.getByText(/Stok düzeltildi \(0 → 30, Neden: Tedarik Girişi\)/i),
    ).toBeVisible();
    await page.keyboard.press('Escape');

    // Check Dashboard again: low-stock count decreased from initialLowStock + 4 to initialLowStock + 3
    await sideNav.getByRole('button', { name: /Genel Bakış/i }).click();
    await expect(lowStockCardLink.locator('.tz-text-xl')).toHaveText(String(initialLowStock + 3));
  });

  test('2. staff cannot edit prices (read-only) on product form, CAN adjust stock, and negative stock is rejected', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');

    // Login as Ayvalık staff (Barış Özdemir)
    await page.getByRole('button', { name: /Barış Özdemir/i }).click();
    await page.getByRole('button', { name: 'Giriş Yap' }).click();
    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();

    const sideNav = page.getByRole('complementary', { name: 'Ana menü' });
    await sideNav.getByRole('button', { name: /Ürünler/i }).click();
    await expect(page.getByRole('heading', { name: 'Ürünler', exact: true })).toBeVisible();

    // Open first product edit page
    await page.locator('table tbody tr').first().getByRole('link').first().click();
    await expect(page.getByRole('heading', { name: 'Ürünü Düzenle' })).toBeVisible();

    // Verify staff sees read-only price notice + readOnly inputs and NO delete button
    await expect(
      page.getByText(/Fiyat ve karşılaştırma fiyatı alanları salt okunurdur/i),
    ).toBeVisible();
    await expect(page.locator('#variant-price-0')).toHaveAttribute('readonly', '');
    await expect(page.locator('#variant-compare-price-0')).toHaveAttribute('readonly', '');
    await expect(page.getByRole('button', { name: 'Ürünü Sil' })).toHaveCount(0);

    // Navigate to /inventory: reject negative stock, then apply valid stock increase
    await sideNav.getByRole('button', { name: /Stok/i }).click();
    await expect(page.getByRole('heading', { name: 'Stok Yönetimi' })).toBeVisible();

    await page
      .locator('table tbody tr')
      .first()
      .getByRole('button', { name: 'Stok Düzelt' })
      .click();

    await page.locator('#adjust-mode').click();
    await page.getByRole('option', { name: 'Azalt (−)' }).click();
    await page.locator('#adjust-quantity').fill('99999');

    await expect(page.getByText(/Satılabilir stok negatife düşemez/i).first()).toBeVisible();
    await page.getByRole('button', { name: 'Stok Düzeltmesini Uygula' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();

    // Switch to Increase (+) and succeed
    await page.locator('#adjust-mode').click();
    await page.getByRole('option', { name: 'Artır (+)' }).click();
    await page.locator('#adjust-quantity').fill('5');
    await page.getByRole('button', { name: 'Stok Düzeltmesini Uygula' }).click();

    await expect(page.getByText(/stok miktarı güncellendi/i).first()).toBeVisible();
  });

  test('3. unsaved changes blocker prompts before leaving dirty product form', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');

    await page.getByRole('button', { name: /Sinan Kurtuluş/i }).click();
    await page.getByRole('button', { name: 'Giriş Yap' }).click();
    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();

    const sideNav = page.getByRole('complementary', { name: 'Ana menü' });
    await sideNav.getByRole('button', { name: /Ürünler/i }).click();
    await page.getByRole('button', { name: 'Yeni Ürün Ekle' }).click();

    await expect(page.getByRole('heading', { name: 'Yeni Ürün Oluştur' })).toBeVisible();
    await page.locator('#product-title').fill('Taslak Defne Sabunu');

    // Attempt to navigate away via SideNav -> ConfirmDialog blocks navigation
    await sideNav.getByRole('button', { name: /Siparişler/i }).click();
    await expect(
      page.getByRole('heading', { name: 'Kaydedilmemiş Değişiklikler Var' }),
    ).toBeVisible();

    // Stay on page
    await page.getByRole('button', { name: 'Sayfada Kal' }).click();
    await expect(page).toHaveURL(/\/products\/new/);
    await expect(page.locator('#product-title')).toHaveValue('Taslak Defne Sabunu');

    // Discard changes and leave
    await sideNav.getByRole('button', { name: /Siparişler/i }).click();
    await page.getByRole('button', { name: 'Değişiklikleri Yoksay ve Çık' }).click();
    await expect(page.getByRole('heading', { name: 'Siparişler', exact: true })).toBeVisible();
  });

  test('4. Axe accessibility (0 violations) and 12 screenshots across products-list, product-form, inventory (light/dark, 1440/390)', async ({
    page,
  }) => {
    const setTheme = async (theme: 'light' | 'dark') => {
      await page.evaluate(async (t) => {
        window.localStorage.setItem('tezgah:admin:theme', t);
        document.documentElement.setAttribute('data-reduced-motion', 'true');
        document.documentElement.setAttribute('data-theme', t);
        document.documentElement.style.colorScheme = t;
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      }, theme);
    };

    const runAxeZeroViolations = async (contextLabel: string) => {
      const results = await new AxeBuilder({ page }).analyze();
      expect(
        results.violations,
        `Axe violations on ${contextLabel}: ${JSON.stringify(results.violations)}`,
      ).toEqual([]);
    };

    const captureResponsivePair = async (prefix: string, theme: 'light' | 'dark') => {
      await setTheme(theme);
      await page.mouse.move(0, 0);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.evaluate(
        () =>
          new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
      );
      await runAxeZeroViolations(`${prefix}-${theme}-1440`);
      const desktopPath = path.join(ASSETS_DIR, `${prefix}-${theme}-1440.png`);
      if (!fs.existsSync(desktopPath) || process.env['UPDATE_SCREENSHOTS'] === 'true') {
        await page.screenshot({
          path: desktopPath,
          fullPage: true,
        });
      }

      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(
        () => new Promise<void>((r) => setTimeout(() => requestAnimationFrame(() => r()), 120)),
      );
      await runAxeZeroViolations(`${prefix}-${theme}-390`);
      const mobilePath = path.join(ASSETS_DIR, `${prefix}-${theme}-390.png`);
      if (!fs.existsSync(mobilePath) || process.env['UPDATE_SCREENSHOTS'] === 'true') {
        await page.screenshot({
          path: mobilePath,
          fullPage: true,
        });
      }
    };

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');
    await page.getByRole('button', { name: /Sinan Kurtuluş/i }).click();
    await page.getByRole('button', { name: 'Giriş Yap' }).click();
    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();

    // --- 1. PRODUCTS LIST PAGE (/products) ---
    const sideNav = page.getByRole('complementary', { name: 'Ana menü' });
    await sideNav.getByRole('button', { name: /Ürünler/i }).click();
    await expect(page.getByRole('heading', { name: 'Ürünler', exact: true })).toBeVisible();
    await expect(page.locator('table tbody tr').first()).toBeVisible();

    for (const theme of ['light', 'dark'] as const) {
      await captureResponsivePair('products-list', theme);
    }

    // --- 2. PRODUCT FORM + VARIANTS PAGE (/products/$id) ---
    await setTheme('light');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('table tbody tr').first().getByRole('link').first().click();
    await expect(page.getByRole('heading', { name: 'Ürünü Düzenle' })).toBeVisible();
    await expect(page.locator('#variant-sku-0')).toBeVisible();

    for (const theme of ['light', 'dark'] as const) {
      await captureResponsivePair('product-form', theme);
    }

    // --- 3. INVENTORY PAGE (/inventory) ---
    await setTheme('light');
    await page.setViewportSize({ width: 1440, height: 900 });
    await sideNav.getByRole('button', { name: /Stok/i }).click();
    await expect(page.getByRole('heading', { name: 'Stok Yönetimi' })).toBeVisible();
    await expect(page.locator('table tbody tr').first()).toBeVisible();

    for (const theme of ['light', 'dark'] as const) {
      await captureResponsivePair('inventory', theme);
    }
  });
});
