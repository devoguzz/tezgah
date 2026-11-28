import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const STATIC_DIR = path.resolve(import.meta.dirname, '../storybook-static');
const ASSETS_01D_DIR = path.resolve(import.meta.dirname, '../../../docs/reports/assets/01d');
const CAPTURE_SCREENSHOTS = process.argv.includes('--screenshots');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function startStaticServer(rootDir, port = 6009) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const parsedUrl = new URL(req.url ?? '/', `http://127.0.0.1:${port}`);
      let pathname = decodeURIComponent(parsedUrl.pathname);
      if (pathname === '/') pathname = '/index.html';
      const filePath = path.join(rootDir, pathname);

      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }

      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

async function main() {
  if (!fs.existsSync(path.join(STATIC_DIR, 'index.json'))) {
    throw new Error(
      `storybook-static/index.json not found at ${STATIC_DIR}. Run "pnpm --filter @tezgah/ui build-storybook" first.`,
    );
  }

  const indexData = JSON.parse(fs.readFileSync(path.join(STATIC_DIR, 'index.json'), 'utf8'));
  const entries = Object.values(indexData.entries ?? {}).filter((e) => e.type === 'story');

  const port = 6009;
  const server = await startStaticServer(STATIC_DIR, port);
  const browser = await chromium.launch({ headless: true });

  let playPassed = 0;
  let playFailed = 0;
  let axeViolations = 0;

  try {
    console.log(
      `=== Storybook 10 Play Interaction & Axe A11y Runner (${entries.length} stories) ===`,
    );
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    let currentErrors = [];
    page.on('pageerror', (err) => {
      currentErrors.push(err.message);
    });

    for (const entry of entries) {
      currentErrors = [];
      const url = `http://127.0.0.1:${port}/iframe.html?id=${entry.id}&viewMode=story&globals=theme:light;locale:tr`;
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.waitForSelector('#storybook-root > *', { timeout: 10000 });
      // Allow play() interaction function to finish
      await page.waitForTimeout(180);

      const hasErrorDisplay = await page
        .locator('.sb-errordisplay_main, #error-message')
        .isVisible()
        .catch(() => false);

      if (currentErrors.length > 0 || hasErrorDisplay) {
        playFailed += 1;
        console.error(`  ✗ [PLAY FAIL] ${entry.title} / ${entry.name} (${entry.id})`);
        for (const msg of currentErrors) {
          console.error(`      ${msg}`);
        }
      } else {
        playPassed += 1;
      }

      const axeRes = await new AxeBuilder({ page }).include('#storybook-root').analyze();

      if (axeRes.violations.length > 0) {
        axeViolations += axeRes.violations.length;
        console.error(`  ✗ [AXE FAIL] ${entry.id}: ${axeRes.violations.length} violations`);
        for (const v of axeRes.violations) {
          console.error(`      - ${v.id}: ${v.help}`);
        }
      } else {
        console.log(`  ✓ PASS ${entry.title} / ${entry.name} [play + axe 0 violations]`);
      }
    }

    // Also verify dark theme accessibility on key Foundations, Patterns & Preview stories
    const darkAuditIds = [
      'foundations-design-tokens--colors-and-contrast',
      'foundations-design-tokens--typography-spacing-and-tokens',
      'patterns-enterprise-page-patterns--form-page-pattern',
      'patterns-enterprise-page-patterns--list-page-pattern',
      'patterns-enterprise-page-patterns--detail-page-pattern',
      'patterns-enterprise-page-patterns--empty-and-error-pattern',
      'preview-visual-approval-compositions--admin-dashboard-preview',
      'preview-visual-approval-compositions--storefront-catalog-preview',
    ];

    console.log('\n=== Dark Theme Accessibility Audit ===');
    for (const id of darkAuditIds) {
      const url = `http://127.0.0.1:${port}/iframe.html?id=${id}&viewMode=story&globals=theme:dark;locale:tr`;
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.waitForSelector('#storybook-root > *', { timeout: 10000 });
      const axeRes = await new AxeBuilder({ page }).include('#storybook-root').analyze();
      if (axeRes.violations.length > 0) {
        axeViolations += axeRes.violations.length;
        console.error(`  ✗ [AXE DARK FAIL] ${id}: ${axeRes.violations.length} violations`);
      } else {
        console.log(`  ✓ PASS [dark] ${id} (0 axe violations)`);
      }
    }

    await context.close();

    if (CAPTURE_SCREENSHOTS) {
      fs.mkdirSync(ASSETS_01D_DIR, { recursive: true });
      console.log('\n=== Capturing Preview Screenshots into docs/reports/assets/01d/ ===');
      const previewTargets = [
        {
          id: 'preview-visual-approval-compositions--admin-dashboard-preview',
          slug: 'preview-admin',
        },
        {
          id: 'preview-visual-approval-compositions--storefront-catalog-preview',
          slug: 'preview-storefront',
        },
        {
          id: 'foundations-design-tokens--colors-and-contrast',
          slug: 'foundations-colors',
        },
        {
          id: 'foundations-design-tokens--typography-spacing-and-tokens',
          slug: 'foundations-typography-tokens',
        },
      ];
      const viewports = [
        { label: '1440', width: 1440, height: 900 },
        { label: '390', width: 390, height: 844 },
      ];

      for (const target of previewTargets) {
        for (const theme of ['light', 'dark']) {
          for (const vp of viewports) {
            const vpContext = await browser.newContext({
              viewport: { width: vp.width, height: vp.height },
            });
            const vpPage = await vpContext.newPage();
            const url = `http://127.0.0.1:${port}/iframe.html?id=${target.id}&viewMode=story&globals=theme:${theme};locale:tr`;
            await vpPage.goto(url, { waitUntil: 'networkidle' });
            await vpPage.waitForSelector('#storybook-root > *', { timeout: 10000 });

            const fileName = `${target.slug}-${theme}-${vp.label}.png`;
            await vpPage.screenshot({
              path: path.join(ASSETS_01D_DIR, fileName),
              fullPage: true,
            });
            console.log(`  Saved: docs/reports/assets/01d/${fileName}`);

            // Capture Admin 390px with mobile navigation Drawer open
            if (target.slug === 'preview-admin' && vp.label === '390') {
              const menuBtn = vpPage.getByRole('button', { name: 'Menüyü aç' });
              await menuBtn.click();
              await vpPage.waitForSelector('[role="dialog"]', { timeout: 5000 });
              const menuOpenFileName = `${target.slug}-${theme}-390-menu-open.png`;
              await vpPage.screenshot({
                path: path.join(ASSETS_01D_DIR, menuOpenFileName),
                fullPage: false,
              });
              console.log(`  Saved: docs/reports/assets/01d/${menuOpenFileName}`);
            }

            await vpContext.close();
          }
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log(
    `\nSummary: ${playPassed}/${entries.length} stories passed play tests | ${axeViolations} axe violations.`,
  );
  if (playFailed > 0 || axeViolations > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
