import { setupWorker, type SetupWorker } from 'msw/browser';
import { createMockHandlers } from './handlers';
import { mockStore, type MockCommerceStore } from './store';

export function createMockBrowserWorker(store: MockCommerceStore = mockStore): SetupWorker {
  return setupWorker(...createMockHandlers(store));
}
