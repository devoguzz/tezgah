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

async function sendCdpCommand(ws, id, method, params = {}) {
  return new Promise((resolve, reject) => {
    const onMessage = (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id === id) {
        ws.removeEventListener('message', onMessage);
        if (msg.error) {
          reject(new Error(msg.error.message));
        } else {
          resolve(msg.result);
        }
      }
    };
    ws.addEventListener('message', onMessage);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function authenticateOwnerSession(port, baseUrl) {
  const listRes = await fetch(`http://127.0.0.1:${port}/json/list`);
  const pages = await listRes.json();
  const pageTarget = pages.find((p) => p.type === 'page') ?? pages[0];
  if (!pageTarget?.webSocketDebuggerUrl) {
    throw new Error('Could not find Chrome page debugger WebSocket URL');
  }

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  try {
    await sendCdpCommand(ws, 1, 'Page.enable');
    await sendCdpCommand(ws, 2, 'Runtime.enable');
    await sendCdpCommand(ws, 3, 'Page.navigate', { url: `${baseUrl}/login` });

    const deadline = Date.now() + 15000;
    let loggedIn = false;
    let seq = 10;

    while (Date.now() < deadline) {
      seq += 1;
      const evalRes = await sendCdpCommand(ws, seq, 'Runtime.evaluate', {
        expression: `(() => {
          if (document.cookie.includes('tezgah_session=')) return 'cookie_ready';
          const buttons = Array.from(document.querySelectorAll('button'));
          const demoBtn = buttons.find((b) => (b.textContent || '').includes('Sinan Kurtuluş'));
          if (demoBtn && !window.__lhClickedDemo) {
            window.__lhClickedDemo = true;
            demoBtn.click();
            return 'clicked_demo';
          }
          const submitBtn = buttons.find((b) => (b.textContent || '').trim() === 'Giriş Yap');
          if (window.__lhClickedDemo && submitBtn && !window.__lhClickedSubmit) {
            window.__lhClickedSubmit = true;
            submitBtn.click();
            return 'clicked_submit';
          }
          return 'waiting';
        })()`,
        returnByValue: true,
      });

      if (evalRes?.result?.value === 'cookie_ready') {
        loggedIn = true;
        break;
      }
      await new Promise((r) => setTimeout(r, 250));
    }

    if (!loggedIn) {
      throw new Error('Timed out waiting for MSW owner session cookie in Chrome before Lighthouse');
    }
  } finally {
    ws.close();
  }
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

    await authenticateOwnerSession(chrome.port, BASE_URL);

    const targets = [
      { name: 'Dashboard (/)', url: `${BASE_URL}/` },
      { name: 'Sipariş Listesi (/orders)', url: `${BASE_URL}/orders` },
      { name: 'Ürün Listesi (/products)', url: `${BASE_URL}/products` },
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
      const finalUrl = runnerResult.lhr.finalDisplayedUrl;

      results.push({ name: target.name, perf, a11y, bp, finalUrl });

      console.log(
        `[Lighthouse] ${target.name} (${finalUrl}) -> Performance: ${perf} | Accessibility: ${a11y} | Best Practices: ${bp}`,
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
