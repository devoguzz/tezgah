import React from 'react';
import { createRoot } from 'react-dom/client';
import '@tezgah/ui/styles.css';
import { App } from './App';

async function enableMocking(): Promise<void> {
  const shouldUseMocks = import.meta.env.DEV || import.meta.env['VITE_USE_MOCKS'] === 'true';
  if (!shouldUseMocks) {
    return;
  }

  const { createMockBrowserWorker } = await import('@tezgah/mocks/browser');
  const worker = createMockBrowserWorker();
  await worker.start({
    quiet: true,
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  });
}

void enableMocking().then(() => {
  const rootElement = document.getElementById('root');
  if (rootElement) {
    createRoot(rootElement).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>,
    );
  }
});
