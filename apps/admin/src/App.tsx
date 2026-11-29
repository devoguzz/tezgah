import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { RouterHistory } from '@tanstack/react-router';
import type { Locale } from '@tezgah/contracts';
import { AuthProvider } from './auth/AuthContext';
import { AdminErrorBoundary } from './components/AdminErrorBoundary';
import { I18nProvider } from './i18n/I18nProvider';
import { ApiProblemError } from './lib/api-client';
import { AdminRouterView } from './router';
import { ThemeProvider, type ThemePreference } from './theme/ThemeProvider';

export function createAdminQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        retry: (failureCount, error) => {
          if (
            error instanceof ApiProblemError &&
            (error.status === 401 ||
              error.status === 403 ||
              error.status === 404 ||
              error.status === 422)
          ) {
            return false;
          }
          return failureCount < 1;
        },
        refetchOnWindowFocus: false,
      },
    },
  });
}

export interface AppProps {
  queryClient?: QueryClient;
  history?: RouterHistory;
  initialLocale?: Locale;
  initialTheme?: ThemePreference;
}

export function App({
  queryClient: providedClient,
  history,
  initialLocale,
  initialTheme,
}: AppProps = {}): React.JSX.Element {
  const queryClient = React.useMemo(
    () => providedClient ?? createAdminQueryClient(),
    [providedClient],
  );

  return (
    <ThemeProvider initialTheme={initialTheme}>
      <I18nProvider initialLocale={initialLocale}>
        <AdminErrorBoundary>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <AdminRouterView history={history} />
            </AuthProvider>
          </QueryClientProvider>
        </AdminErrorBoundary>
      </I18nProvider>
    </ThemeProvider>
  );
}
