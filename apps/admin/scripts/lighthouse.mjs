import { spawn } from 'node:child_process';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';

const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server at ${url} did not start within ${timeoutMs}ms`);
}

async function main() {
  const previewProc = spawn('npx', ['vite', 'preview', '--port', String(PORT)], {
    shell: true,
    stdio: 'ignore',
  });

  let chrome;
  try {
    await waitForServer(BASE_URL);

    chrome = await chromeLauncher.launch({
      chromeFlags: ['--headless', '--disable-gpu', '--no-sandbox'],
    });

    const targets = [
      { name: 'Dashboard (/)', url: `${BASE_URL}/` },
      { name: 'Sipariş Listesi (/orders)', url: `${BASE_URL}/orders` },
    ];

    const results = [];

    for (const target of targets) {
      const runnerResult = await lighthouse(
        target.url,
        {
          port: chrome.port,
          output: 'json',
          logLevel: 'error',
          disableStorageReset: true,
          onlyCategories: ['performance', 'accessibility', 'best-practices'],
        },
        desktopConfig,
      );

      const categories = runnerResult.lhr.categories;
      const perf = Math.round((categories.performance?.score ?? 0) * 100);
      const a11y = Math.round((categories.accessibility?.score ?? 0) * 100);
      const bp = Math.round((categories['best-practices']?.score ?? 0) * 100);

      results.push({ name: target.name, perf, a11y, bp });

      console.log(
        `[Lighthouse] ${target.name} -> Performance: ${perf} | Accessibility: ${a11y} | Best Practices: ${bp}`,
      );

      if (perf < 90 || a11y < 100 || bp < 95) {
        console.warn(`Target threshold not met for ${target.name}!`);
        for (const [catId, cat] of Object.entries(categories)) {
          if ((cat.score ?? 0) < 1) {
            for (const ref of cat.auditRefs) {
              const audit = runnerResult.lhr.audits[ref.id];
              if (audit && audit.score !== null && audit.score < 1) {
                console.log(
                  `  - [${catId}] ${ref.id}: score=${audit.score} (${audit.displayValue ?? audit.title})`,
                );
              }
            }
          }
        }
      }
    }

    const failed = results.some((r) => r.perf < 90 || r.a11y < 100 || r.bp < 95);
    if (failed) {
      process.exitCode = 1;
    }
  } finally {
    if (chrome) {
      await chrome.kill();
    }
    previewProc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
