import React, { Suspense, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  useLocation,
  useNavigate,
  type RouterHistory,
} from '@tanstack/react-router';
import { Spinner, type BreadcrumbItem } from '@tezgah/ui';
import type { DashboardPeriod } from '@tezgah/contracts';
import { useAuth } from './auth/AuthContext';
import { AdminShell } from './components/AdminShell';
import { useT } from './i18n/I18nProvider';
import { adminApi } from './lib/api-client';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import type { OrderSortOption, OrdersFilterSearch } from './pages/OrdersListPage';

const LazyDashboardPage = React.lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const LazyOrdersListPage = React.lazy(() =>
  import('./pages/OrdersListPage').then((m) => ({ default: m.OrdersListPage })),
);
const LazyOrderDetailPage = React.lazy(() =>
  import('./pages/OrderDetailPage').then((m) => ({ default: m.OrderDetailPage })),
);

function ProtectedGuard({
  breadcrumbs,
  pageTitle,
  children,
}: {
  breadcrumbs: BreadcrumbItem[];
  pageTitle: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const { session, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading && !session && location.pathname !== '/login') {
      const returnTo = `${location.pathname}${location.searchStr}`;
      void navigate({
        to: '/login',
        search: returnTo && returnTo !== '/' ? { redirect: returnTo } : {},
        replace: true,
      });
    }
  }, [isLoading, location.pathname, location.searchStr, navigate, session]);

  if (isLoading || !session) {
    return (
      <div className="min-h-screen bg-[var(--tz-bg-canvas)] flex items-center justify-center">
        <Spinner size="md" label="Oturum doğrulanıyor" />
      </div>
    );
  }

  return (
    <AdminShell breadcrumbs={breadcrumbs} pageTitle={pageTitle}>
      <Suspense
        fallback={
          <div className="py-[var(--tz-space-8)] flex items-center justify-center">
            <Spinner size="md" label="Sayfa yükleniyor" />
          </div>
        }
      >
        {children}
      </Suspense>
    </AdminShell>
  );
}

function NotFoundRouteComponent(): React.JSX.Element {
  const t = useT();
  const navigate = useNavigate();
  return (
    <ProtectedGuard
      breadcrumbs={[
        {
          label: t('nav.dashboard'),
          href: '/',
          onClick: (e) => {
            e.preventDefault();
            void navigate({ to: '/' });
          },
        },
        { label: '404' },
      ]}
      pageTitle={t('notFound.title')}
    >
      <NotFoundPage />
    </ProtectedGuard>
  );
}

const rootRoute = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: NotFoundRouteComponent,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search['redirect'] === 'string' ? search['redirect'] : undefined,
  }),
  component: function LoginRouteComponent() {
    const { redirect } = loginRoute.useSearch();
    const { session, isLoading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
      if (!isLoading && session) {
        const target = redirect && redirect.startsWith('/') ? redirect : '/';
        void navigate({ to: target, replace: true });
      }
    }, [isLoading, navigate, redirect, session]);

    return <LoginPage redirectPath={redirect} />;
  },
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: (
    search: Record<string, unknown>,
  ): { period?: DashboardPeriod; __scenario?: string } => {
    const p = search['period'];
    const period: DashboardPeriod =
      p === '7d' || p === '30d' || p === '90d' || p === '12m' ? p : '30d';
    const scen = typeof search['__scenario'] === 'string' ? search['__scenario'] : undefined;
    return { period, ...(scen ? { __scenario: scen } : {}) };
  },
  component: function DashboardRouteComponent() {
    const t = useT();
    const navigate = useNavigate();
    const { period = '30d', __scenario } = dashboardRoute.useSearch();

    return (
      <ProtectedGuard
        breadcrumbs={[{ label: t('nav.dashboard') }]}
        pageTitle={t('dashboard.title')}
      >
        <LazyDashboardPage
          period={period}
          scenario={__scenario}
          onPeriodChange={(nextPeriod) => {
            void navigate({
              to: '/',
              search: { period: nextPeriod, ...(__scenario ? { __scenario } : {}) },
            });
          }}
        />
      </ProtectedGuard>
    );
  },
});

const ordersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/orders',
  validateSearch: (search: Record<string, unknown>): OrdersFilterSearch => {
    const sortVal = search['sort'];
    const sort: OrderSortOption | undefined =
      sortVal === 'newest' ||
      sortVal === 'oldest' ||
      sortVal === 'amountDesc' ||
      sortVal === 'amountAsc'
        ? sortVal
        : undefined;
    return {
      status:
        typeof search['status'] === 'string' && search['status'] ? search['status'] : undefined,
      search:
        typeof search['search'] === 'string' && search['search'] ? search['search'] : undefined,
      dateFrom:
        typeof search['dateFrom'] === 'string' && search['dateFrom']
          ? search['dateFrom']
          : undefined,
      dateTo:
        typeof search['dateTo'] === 'string' && search['dateTo'] ? search['dateTo'] : undefined,
      sort,
      cursor:
        typeof search['cursor'] === 'string' && search['cursor'] ? search['cursor'] : undefined,
      __scenario:
        typeof search['__scenario'] === 'string' && search['__scenario']
          ? search['__scenario']
          : undefined,
    };
  },
  component: function OrdersRouteComponent() {
    const t = useT();
    const navigate = useNavigate();
    const filters = ordersRoute.useSearch();

    return (
      <ProtectedGuard
        breadcrumbs={[
          {
            label: t('nav.dashboard'),
            href: '/',
            onClick: (e) => {
              e.preventDefault();
              void navigate({ to: '/' });
            },
          },
          { label: t('nav.orders') },
        ]}
        pageTitle={t('orders.title')}
      >
        <LazyOrdersListPage
          filters={filters}
          onFiltersChange={(nextFilters) => {
            void navigate({
              to: '/orders',
              search: nextFilters,
            });
          }}
        />
      </ProtectedGuard>
    );
  },
});

const orderDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/orders/$orderId',
  component: function OrderDetailRouteComponent() {
    const t = useT();
    const navigate = useNavigate();
    const { session } = useAuth();
    const { orderId } = orderDetailRoute.useParams();

    const orderQuery = useQuery({
      queryKey: ['admin', 'order', session?.activeTenant.id, orderId] as const,
      queryFn: () => adminApi.getOrder(orderId),
      enabled: Boolean(session),
      retry: false,
    });

    const displayOrderLabel = orderQuery.data?.orderNumber ?? '…';

    return (
      <ProtectedGuard
        breadcrumbs={[
          {
            label: t('nav.dashboard'),
            href: '/',
            onClick: (e) => {
              e.preventDefault();
              void navigate({ to: '/' });
            },
          },
          {
            label: t('nav.orders'),
            href: '/orders',
            onClick: (e) => {
              e.preventDefault();
              void navigate({ to: '/orders' });
            },
          },
          { label: displayOrderLabel },
        ]}
        pageTitle={`${t('nav.orders')} · ${displayOrderLabel}`}
      >
        <LazyOrderDetailPage orderId={orderId} />
      </ProtectedGuard>
    );
  },
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  dashboardRoute,
  ordersRoute,
  orderDetailRoute,
]);

export function createAdminRouter(history?: RouterHistory) {
  return createRouter({
    routeTree,
    history,
    defaultPreload: 'intent',
  });
}

export type AdminRouter = ReturnType<typeof createAdminRouter>;

declare module '@tanstack/react-router' {
  interface Register {
    router: AdminRouter;
  }
}

export function AdminRouterView({ history }: { history?: RouterHistory }): React.JSX.Element {
  const router = React.useMemo(() => createAdminRouter(history), [history]);
  return <RouterProvider router={router} />;
}
