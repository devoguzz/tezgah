import { setupServer, type SetupServer } from 'msw/node';
import { createMockHandlers } from './handlers';
import { mockStore, type MockCommerceStore } from './store';

export function createMockServer(store: MockCommerceStore = mockStore): SetupServer {
  return setupServer(...createMockHandlers(store));
}

export const server: SetupServer = createMockServer(mockStore);
