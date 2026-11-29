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
import type { DashboardPeriod, ProductStatus, StockStatus } from '@tezgah/contracts';
import { useAuth } from './auth/AuthContext';
import { AdminShell } from './components/AdminShell';
import { useT } from './i18n/I18nProvider';
import { adminApi } from './lib/api-client';
import type { InventoryFilterSearch } from './pages/InventoryPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import type { OrderSortOption, OrdersFilterSearch } from './pages/OrdersListPage';
import type { ProductSortOption, ProductsFilterSearch } from './pages/ProductsListPage';

const LazyDashboardPage = React.lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const LazyOrdersListPage = React.lazy(() =>
  import('./pages/OrdersListPage').then((m) => ({ default: m.OrdersListPage })),
);
const LazyOrderDetailPage = React.lazy(() =>
  import('./pages/OrderDetailPage').then((m) => ({ default: m.OrderDetailPage })),
);
const LazyProductsListPage = React.lazy(() =>
  import('./pages/ProductsListPage').then((m) => ({ default: m.ProductsListPage })),
);
const LazyProductFormPage = React.lazy(() =>
  import('./pages/ProductFormPage').then((m) => ({ default: m.ProductFormPage })),
);
const LazyInventoryPage = React.lazy(() =>
  import('./pages/InventoryPage').then((m) => ({ default: m.InventoryPage })),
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

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products',
  validateSearch: (search: Record<string, unknown>): ProductsFilterSearch => {
    const st = search['status'];
    const status: ProductStatus | undefined =
      st === 'active' || st === 'draft' || st === 'archived' ? st : undefined;
    const stockSt = search['stockStatus'];
    const stockStatus: StockStatus | undefined =
      stockSt === 'in_stock' || stockSt === 'low' || stockSt === 'out_of_stock'
        ? stockSt
        : undefined;
    const sortVal = search['sort'];
    const sort: ProductSortOption | undefined =
      sortVal === 'newest' ||
      sortVal === 'titleAsc' ||
      sortVal === 'priceAsc' ||
      sortVal === 'priceDesc' ||
      sortVal === 'stockAsc'
        ? sortVal
        : undefined;
    return {
      search:
        typeof search['search'] === 'string' && search['search'] ? search['search'] : undefined,
      categoryId:
        typeof search['categoryId'] === 'string' && search['categoryId']
          ? search['categoryId']
          : undefined,
      status,
      stockStatus,
      sort,
      cursor:
        typeof search['cursor'] === 'string' && search['cursor'] ? search['cursor'] : undefined,
      __scenario:
        typeof search['__scenario'] === 'string' && search['__scenario']
          ? search['__scenario']
          : undefined,
    };
  },
  component: function ProductsRouteComponent() {
    const t = useT();
    const navigate = useNavigate();
    const filters = productsRoute.useSearch();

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
          { label: t('nav.products') },
        ]}
        pageTitle={t('products.title')}
      >
        <LazyProductsListPage
          filters={filters}
          onFiltersChange={(nextFilters) => {
            void navigate({
              to: '/products',
              search: nextFilters,
            });
          }}
        />
      </ProtectedGuard>
    );
  },
});

const productNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products/new',
  component: function ProductNewRouteComponent() {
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
          {
            label: t('nav.products'),
            href: '/products',
            onClick: (e) => {
              e.preventDefault();
              void navigate({ to: '/products' });
            },
          },
          { label: t('productForm.newTitle') },
        ]}
        pageTitle={t('productForm.newTitle')}
      >
        <LazyProductFormPage mode="create" />
      </ProtectedGuard>
    );
  },
});

const productEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/products/$productId',
  validateSearch: (search: Record<string, unknown>): { created?: string } => ({
    created: typeof search['created'] === 'string' ? search['created'] : undefined,
  }),
  component: function ProductEditRouteComponent() {
    const t = useT();
    const navigate = useNavigate();
    const { session } = useAuth();
    const { productId } = productEditRoute.useParams();
    const { created } = productEditRoute.useSearch();

    const productQuery = useQuery({
      queryKey: ['admin', 'product', session?.activeTenant.id, productId] as const,
      queryFn: () => adminApi.getProduct(productId),
      enabled: Boolean(session),
      retry: false,
    });

    const displayLabel = productQuery.data?.title ?? '…';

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
            label: t('nav.products'),
            href: '/products',
            onClick: (e) => {
              e.preventDefault();
              void navigate({ to: '/products' });
            },
          },
          { label: displayLabel },
        ]}
        pageTitle={`${t('nav.products')} · ${displayLabel}`}
      >
        <LazyProductFormPage mode="edit" productId={productId} justCreated={created === '1'} />
      </ProtectedGuard>
    );
  },
});

const inventoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/inventory',
  validateSearch: (search: Record<string, unknown>): InventoryFilterSearch => {
    const st = search['status'];
    const status: StockStatus | undefined =
      st === 'in_stock' || st === 'low' || st === 'out_of_stock' ? st : undefined;
    return {
      search:
        typeof search['search'] === 'string' && search['search'] ? search['search'] : undefined,
      status,
      cursor:
        typeof search['cursor'] === 'string' && search['cursor'] ? search['cursor'] : undefined,
      __scenario:
        typeof search['__scenario'] === 'string' && search['__scenario']
          ? search['__scenario']
          : undefined,
    };
  },
  component: function InventoryRouteComponent() {
    const t = useT();
    const navigate = useNavigate();
    const filters = inventoryRoute.useSearch();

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
          { label: t('nav.inventory') },
        ]}
        pageTitle={t('inventory.title')}
      >
        <LazyInventoryPage
          filters={filters}
          onFiltersChange={(nextFilters) => {
            void navigate({
              to: '/inventory',
              search: nextFilters,
            });
          }}
        />
      </ProtectedGuard>
    );
  },
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  dashboardRoute,
  ordersRoute,
  orderDetailRoute,
  productsRoute,
  productNewRoute,
  productEditRoute,
  inventoryRoute,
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
