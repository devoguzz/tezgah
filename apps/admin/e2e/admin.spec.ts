import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(__dirname, '../../../docs/reports/assets/03');

test.describe('Tezgah Admin E2E (Production Build + MSW)', () => {
  test('1. owner login -> dashboard -> orders -> "Ödendi" filter -> open order -> mark "Hazırlandı" -> timeline shows event', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');

    await expect(page.getByRole('heading', { name: 'Yönetim Paneline Giriş' })).toBeVisible();

    // Select Ayvalık owner (Sinan Kurtuluş) demo card
    await page.getByRole('button', { name: /Sinan Kurtuluş/i }).click();
    await page.getByRole('button', { name: 'Giriş Yap' }).click();

    // Arrives at Dashboard
    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();
    await expect(page.getByText('Dönem Net Cirosu')).toBeVisible();

    // Navigate to Orders via SideNav
    await page
      .getByRole('complementary', { name: 'Ana menü' })
      .getByRole('button', { name: /Siparişler/i })
      .click();

    await expect(page.getByRole('heading', { name: 'Siparişler', exact: true })).toBeVisible();

    // Toggle "Ödendi" status filter and verify URL
    await page.getByRole('button', { name: 'Ödendi', exact: true }).click();
    await expect(page).toHaveURL(/status=paid/);

    // Open the first paid order from the table
    const firstOrderLink = page.locator('table tbody tr').first().getByRole('link').first();
    const orderNumber = (await firstOrderLink.textContent())?.trim() ?? '';
    expect(orderNumber).toMatch(/^AYV-/);
    await firstOrderLink.click();

    // On Order Detail page
    await expect(page.getByRole('heading', { name: orderNumber })).toBeVisible();

    // Click "Hazırlandı Yap" and verify timeline records the transition event
    await page.getByRole('button', { name: 'Hazırlandı Yap' }).click();
    await expect(page.getByText('Durum değişti: Ödendi → Hazırlandı')).toBeVisible();
  });

  test('2. staff login -> refund and cancel buttons are hidden on order detail (RBAC)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');

    // Click Ayvalık staff (Barış Özdemir)
    await page.getByRole('button', { name: /Barış Özdemir/i }).click();
    await page.getByRole('button', { name: 'Giriş Yap' }).click();

    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();

    // Navigate to paid orders
    await page
      .getByRole('complementary', { name: 'Ana menü' })
      .getByRole('button', { name: /Siparişler/i })
      .click();
    await page.getByRole('button', { name: 'Ödendi', exact: true }).click();

    const firstOrderLink = page.locator('table tbody tr').first().getByRole('link').first();
    const orderNumber = (await firstOrderLink.textContent())?.trim() ?? '';
    await firstOrderLink.click();

    await expect(page.getByRole('heading', { name: orderNumber })).toBeVisible();

    // Staff can transition paid -> fulfilled, but cannot refund or cancel
    await expect(page.getByRole('button', { name: 'Hazırlandı Yap' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'İade Oluştur' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Siparişi İptal Et' })).toHaveCount(0);
  });

  test('3. switch store -> loads different tenant data and updates theme attribute', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');

    // Login as Sinan Kurtuluş (has membership in Ayvalık and Avanos)
    await page.getByRole('button', { name: /Sinan Kurtuluş/i }).click();
    await page.getByRole('button', { name: 'Giriş Yap' }).click();

    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();
    await expect(page.locator('table')).toContainText('AYV-');

    // Open Store Switcher in TopBar and switch to Avanos Seramik Atölyesi
    await page.getByRole('button', { name: /Aktif Mağaza/i }).click();
    await page.getByRole('menuitem', { name: /Avanos Seramik Atölyesi/i }).click();

    await expect(page.locator('table')).toContainText('AVN-');
    await expect(page.locator('html')).toHaveAttribute('data-tenant-theme', 'terracotta');
  });

  test('4. navigating to another tenant order URL renders 404 page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');

    // First login as Berlin owner (Tayfun Şimşek) to get a real Berlin order ID
    await page.getByRole('button', { name: /Tayfun Şimşek/i }).click();
    await page.getByRole('button', { name: 'Giriş Yap' }).click();
    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();
    await expect(page.locator('table tbody tr').first()).toBeVisible();

    const berlinOrderHref = await page
      .locator('table tbody tr')
      .first()
      .getByRole('link')
      .first()
      .getAttribute('href');
    expect(berlinOrderHref).toMatch(/^\/orders\/ord_/);

    // Logout and login as Ayvalık owner (Sinan Kurtuluş)
    await page.getByRole('button', { name: /Kullanıcı menüsü/i }).click();
    await page.getByRole('menuitem', { name: 'Oturumu Kapat' }).click();
    await expect(page.getByRole('heading', { name: 'Yönetim Paneline Giriş' })).toBeVisible();

    await page.getByRole('button', { name: /Sinan Kurtuluş/i }).click();
    await page.getByRole('button', { name: 'Giriş Yap' }).click();
    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();

    // Navigate directly to Berlin's order URL while authenticated in Ayvalık
    if (!berlinOrderHref) throw new Error('Berlin order href was null');
    await page.goto(berlinOrderHref);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Kayıt veya Sayfa Bulunamadı (404)',
      }),
    ).toBeVisible();
  });

  test('5. mobile (390px): menu drawer, order card list, and order detail', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/login');

    await page.getByRole('button', { name: /Sinan Kurtuluş/i }).click();
    await page.getByRole('button', { name: 'Giriş Yap' }).click();
    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();

    // Open mobile navigation drawer
    await page.getByRole('button', { name: 'Menüyü aç' }).click();
    const mobileNav = page.getByRole('navigation', { name: 'Mobil ana menü' });
    await expect(mobileNav).toBeVisible();

    // Click Siparişler inside mobile drawer
    await mobileNav.getByRole('button', { name: /Siparişler/i }).click();
    await expect(page.getByRole('heading', { name: 'Siparişler', exact: true })).toBeVisible();

    // Verify mobile card list is visible
    const mobileCardList = page.getByRole('list', {
      name: /mobil kart listesi/i,
    });
    await expect(mobileCardList).toBeVisible();

    // Open first order from mobile card list
    const firstCardLink = mobileCardList.getByRole('listitem').first().getByRole('link').first();
    const orderNumber = (await firstCardLink.textContent())?.trim() ?? '';
    await firstCardLink.click();

    await expect(page.getByRole('heading', { name: orderNumber })).toBeVisible();
  });

  test('6. Axe accessibility (0 violations) and 16 screenshots across login, dashboard, orders-list, order-detail (light/dark, 1440/390)', async ({
    page,
  }) => {
    const setTheme = async (theme: 'light' | 'dark') => {
      await page.evaluate((t) => {
        window.localStorage.setItem('tezgah:admin:theme', t);
        document.documentElement.classList.toggle('dark', t === 'dark');
        document.documentElement.style.colorScheme = t;
      }, theme);
    };

    const runAxeZeroViolations = async (contextLabel: string) => {
      const results = await new AxeBuilder({ page }).analyze();
      expect(
        results.violations,
        `Axe violations on ${contextLabel}: ${JSON.stringify(results.violations)}`,
      ).toEqual([]);
    };

    // --- 1. LOGIN PAGE ---
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Yönetim Paneline Giriş' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Sinan Kurtuluş/i })).toBeVisible();

    for (const theme of ['light', 'dark'] as const) {
      await setTheme(theme);
      await page.setViewportSize({ width: 1440, height: 900 });
      await runAxeZeroViolations(`login-${theme}-1440`);
      await page.screenshot({
        path: path.join(ASSETS_DIR, `login-${theme}-1440.png`),
        fullPage: true,
      });

      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({
        path: path.join(ASSETS_DIR, `login-${theme}-390.png`),
        fullPage: true,
      });
    }

    // Login as Ayvalık owner
    await setTheme('light');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: /Sinan Kurtuluş/i }).click();
    await page.getByRole('button', { name: 'Giriş Yap' }).click();

    // --- 2. DASHBOARD PAGE ---
    await expect(page.getByRole('heading', { name: 'İşletme Özeti' })).toBeVisible();
    await expect(page.getByText('Dönem Net Cirosu')).toBeVisible();

    for (const theme of ['light', 'dark'] as const) {
      await setTheme(theme);
      await page.setViewportSize({ width: 1440, height: 900 });
      await runAxeZeroViolations(`dashboard-${theme}-1440`);
      await page.screenshot({
        path: path.join(ASSETS_DIR, `dashboard-${theme}-1440.png`),
        fullPage: true,
      });

      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({
        path: path.join(ASSETS_DIR, `dashboard-${theme}-390.png`),
        fullPage: true,
      });
    }

    // --- 3. ORDERS LIST PAGE ---
    await page.setViewportSize({ width: 1440, height: 900 });
    await page
      .getByRole('complementary', { name: 'Ana menü' })
      .getByRole('button', { name: /Siparişler/i })
      .click();
    await expect(page.getByRole('heading', { name: 'Siparişler', exact: true })).toBeVisible();
    await expect(page.locator('table tbody tr').first()).toBeVisible();

    for (const theme of ['light', 'dark'] as const) {
      await setTheme(theme);
      await page.setViewportSize({ width: 1440, height: 900 });
      await runAxeZeroViolations(`orders-list-${theme}-1440`);
      await page.screenshot({
        path: path.join(ASSETS_DIR, `orders-list-${theme}-1440.png`),
        fullPage: true,
      });

      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({
        path: path.join(ASSETS_DIR, `orders-list-${theme}-390.png`),
        fullPage: true,
      });
    }

    // --- 4. ORDER DETAIL PAGE ---
    await page.setViewportSize({ width: 1440, height: 900 });
    const firstOrderLink = page.locator('table tbody tr').first().getByRole('link').first();
    const orderNumber = (await firstOrderLink.textContent())?.trim() ?? '';
    await firstOrderLink.click();
    await expect(page.getByRole('heading', { name: orderNumber })).toBeVisible();

    for (const theme of ['light', 'dark'] as const) {
      await setTheme(theme);
      await page.setViewportSize({ width: 1440, height: 900 });
      await runAxeZeroViolations(`order-detail-${theme}-1440`);
      await page.screenshot({
        path: path.join(ASSETS_DIR, `order-detail-${theme}-1440.png`),
        fullPage: true,
      });

      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({
        path: path.join(ASSETS_DIR, `order-detail-${theme}-390.png`),
        fullPage: true,
      });
    }
  });
});
