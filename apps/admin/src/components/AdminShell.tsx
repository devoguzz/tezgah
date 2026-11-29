import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Boxes, LayoutDashboard, Package, ShoppingBag, Store } from 'lucide-react';
import {
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  CommandPalette,
  DropdownMenu,
  SideNav,
  TopBar,
  type BreadcrumbItem,
  type CommandItem,
  type SideNavItem,
} from '@tezgah/ui';
import { can } from '@tezgah/contracts';
import { useAuth } from '../auth/AuthContext';
import { useAppLocale, useT } from '../i18n/I18nProvider';
import { useAppTheme } from '../theme/ThemeProvider';
import { adminApi } from '../lib/api-client';

export function AdminShell({
  breadcrumbs,
  pageTitle,
  children,
}: {
  breadcrumbs: BreadcrumbItem[];
  pageTitle: string;
  children: React.ReactNode;
}): React.JSX.Element {
  const t = useT();
  const { locale, setLocale } = useAppLocale();
  const { themePreference, setThemePreference } = useAppTheme();
  const { session, logout, switchTenant } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [commandOpen, setCommandOpen] = useState(false);

  // Move focus to main heading on route change and announce to screen readers
  useEffect(() => {
    const heading = document.getElementById('page-main-heading');
    if (heading) {
      heading.focus({ preventScroll: true });
    }
  }, [location.pathname, pageTitle]);

  const summaryQuery = useQuery({
    queryKey: ['admin', 'dashboard', session?.activeTenant.id, '30d'],
    queryFn: () => adminApi.getDashboardSummary('30d'),
    enabled: Boolean(session),
  });

  const ordersSearchQuery = useQuery({
    queryKey: ['admin', 'orders', 'palette', session?.activeTenant.id],
    queryFn: () => adminApi.listOrders({ limit: 25 }),
    enabled: Boolean(session),
  });

  const productsSearchQuery = useQuery({
    queryKey: ['admin', 'products', 'palette', session?.activeTenant.id],
    queryFn: () => adminApi.listProducts({ limit: 50 }),
    enabled: Boolean(session),
  });

  const isDashboardSection = location.pathname === '/';
  const isOrdersSection = location.pathname.startsWith('/orders');
  const isProductsSection = location.pathname.startsWith('/products');
  const isInventorySection = location.pathname.startsWith('/inventory');

  const navItems: SideNavItem[] = [
    {
      id: 'dashboard',
      label: t('nav.dashboard'),
      active: isDashboardSection,
      onClick: () => {
        void navigate({ to: '/' });
      },
      icon: (
        <LayoutDashboard
          className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
          strokeWidth={1.5}
        />
      ),
    },
    {
      id: 'orders',
      label: t('nav.orders'),
      active: isOrdersSection,
      badge: summaryQuery.data?.totalOrdersCount,
      onClick: () => {
        void navigate({ to: '/orders' });
      },
      icon: (
        <ShoppingBag className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />
      ),
    },
    {
      id: 'products',
      label: t('nav.products'),
      active: isProductsSection,
      badge: summaryQuery.data?.totalProductsCount,
      onClick: () => {
        void navigate({ to: '/products' });
      },
      icon: <Package className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />,
    },
    {
      id: 'inventory',
      label: t('nav.inventory'),
      active: isInventorySection,
      badge: summaryQuery.data?.totalVariantsCount,
      onClick: () => {
        void navigate({ to: '/inventory' });
      },
      icon: <Boxes className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />,
    },
  ];

  const canCreateProduct = session ? can(session.role, 'product:price:update') : false;

  const commandItems: CommandItem[] = React.useMemo(() => {
    const pages: CommandItem[] = [
      {
        id: 'cmd-dashboard',
        label: t('nav.dashboard'),
        group: t('nav.commandPalette.group.pages'),
        shortcut: 'G D',
        onSelect: () => {
          void navigate({ to: '/' });
        },
      },
      {
        id: 'cmd-orders',
        label: t('nav.orders'),
        group: t('nav.commandPalette.group.pages'),
        shortcut: 'G O',
        onSelect: () => {
          void navigate({ to: '/orders' });
        },
      },
      {
        id: 'cmd-products',
        label: t('nav.products'),
        group: t('nav.commandPalette.group.pages'),
        shortcut: 'G P',
        onSelect: () => {
          void navigate({ to: '/products' });
        },
      },
      {
        id: 'cmd-inventory',
        label: t('nav.inventory'),
        group: t('nav.commandPalette.group.pages'),
        shortcut: 'G I',
        onSelect: () => {
          void navigate({ to: '/inventory' });
        },
      },
    ];

    const actions: CommandItem[] = canCreateProduct
      ? [
          {
            id: 'cmd-new-product',
            label: t('nav.commandPalette.newProduct'),
            group: t('nav.commandPalette.group.actions'),
            shortcut: 'C P',
            onSelect: () => {
              void navigate({ to: '/products/new' });
            },
          },
        ]
      : [];

    const productCommands: CommandItem[] = (productsSearchQuery.data?.items ?? []).map((prd) => ({
      id: `cmd-prd-${prd.id}`,
      label: `${prd.title} — ${prd.variants.map((v) => v.sku).join(', ')}`,
      group: t('nav.commandPalette.group.products'),
      onSelect: () => {
        void navigate({ to: '/products/$productId', params: { productId: prd.id } });
      },
    }));

    const orderCommands: CommandItem[] = (ordersSearchQuery.data?.items ?? []).map((ord) => ({
      id: `cmd-ord-${ord.id}`,
      label: `${ord.orderNumber} — ${ord.customerNameSnapshot} (${t(`status.${ord.status}`)})`,
      group: t('nav.commandPalette.group.orders'),
      onSelect: () => {
        void navigate({ to: '/orders/$orderId', params: { orderId: ord.id } });
      },
    }));

    return [...pages, ...actions, ...productCommands, ...orderCommands];
  }, [
    canCreateProduct,
    navigate,
    ordersSearchQuery.data?.items,
    productsSearchQuery.data?.items,
    t,
  ]);

  if (!session) {
    return <>{children}</>;
  }

  const initials = session.user.fullName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-[var(--tz-bg-canvas)] text-[var(--tz-text-primary)]">
      {/* Live region announcing page transitions to screen readers */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {pageTitle}
      </div>

      <SideNav
        brandName={t('app.brand')}
        tenantSubtitle={session.activeTenant.name}
        className="hidden lg:flex"
        items={navItems}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          storeName={session.activeTenant.name}
          hideDesktopStoreName
          tenantSubtitle={session.title}
          mobileNavItems={navItems}
          mobileMenuLabel={t('nav.openMobileMenu')}
          mobileDrawerTitle={t('app.brand')}
          searchPlaceholder={t('nav.search.placeholder')}
          onOpenCommandPalette={() => setCommandOpen(true)}
          rightSlot={
            <div className="flex items-center gap-[var(--tz-space-3)]">
              {/* Store Switcher (only tenants where current user has membership) */}
              {session.memberships.length > 1 ? (
                <DropdownMenu
                  label={t('nav.tenantSwitcher.label')}
                  trigger={
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={
                        <Store
                          aria-hidden="true"
                          className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                          strokeWidth={1.5}
                        />
                      }
                    >
                      <span className="sr-only">{t('nav.tenantSwitcher.label')}: </span>
                      <span>{session.activeTenant.name}</span>
                    </Button>
                  }
                  items={session.memberships.map((m) => ({
                    id: `tenant-${m.tenantId}`,
                    label: `${m.tenantName}${m.tenantId === session.activeTenant.id ? ' ✓' : ''}`,
                    onSelect: () => {
                      if (m.tenantId !== session.activeTenant.id) {
                        void switchTenant(m.tenantId);
                      }
                    },
                  }))}
                />
              ) : (
                <Badge tone="neutral" dot={false}>
                  <Store
                    aria-hidden="true"
                    className="w-[var(--tz-space-3)] h-[var(--tz-space-3)] mr-[var(--tz-space-1)]"
                    strokeWidth={1.5}
                  />
                  {session.activeTenant.name}
                </Badge>
              )}

              {/* User Menu (Theme, Language, Logout) */}
              <DropdownMenu
                trigger={
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={
                      <span aria-hidden="true">
                        <Avatar alt={session.user.fullName} fallback={initials} size="sm" />
                      </span>
                    }
                  >
                    <span className="sr-only">{t('nav.userMenu.label')}: </span>
                    <span className="hidden md:inline">
                      {session.user.fullName} · {session.role}
                    </span>
                  </Button>
                }
                items={[
                  {
                    id: 'theme-light',
                    label: `${t('nav.userMenu.theme.light')}${themePreference === 'light' ? ' ✓' : ''}`,
                    onSelect: () => setThemePreference('light'),
                  },
                  {
                    id: 'theme-dark',
                    label: `${t('nav.userMenu.theme.dark')}${themePreference === 'dark' ? ' ✓' : ''}`,
                    onSelect: () => setThemePreference('dark'),
                  },
                  {
                    id: 'theme-system',
                    label: `${t('nav.userMenu.theme.system')}${themePreference === 'system' ? ' ✓' : ''}`,
                    onSelect: () => setThemePreference('system'),
                  },
                  {
                    id: 'locale-tr',
                    label: `${t('nav.userMenu.locale.tr')}${locale === 'tr' ? ' ✓' : ''}`,
                    onSelect: () => setLocale('tr'),
                  },
                  {
                    id: 'locale-en',
                    label: `${t('nav.userMenu.locale.en')}${locale === 'en' ? ' ✓' : ''}`,
                    onSelect: () => setLocale('en'),
                  },
                  {
                    id: 'logout',
                    label: t('nav.userMenu.logout'),
                    destructive: true,
                    onSelect: () => {
                      void logout().then(() => navigate({ to: '/login' }));
                    },
                  },
                ]}
              />
            </div>
          }
        />

        <main className="p-[var(--tz-space-4)] sm:p-[var(--tz-space-6)] flex flex-col gap-[var(--tz-space-6)] max-w-7xl w-full mx-auto">
          <Breadcrumbs items={breadcrumbs} />

          {children}
        </main>
      </div>

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        title={t('nav.commandPalette.title')}
        placeholder={t('nav.commandPalette.placeholder')}
        emptyText={t('nav.commandPalette.empty')}
        commands={commandItems}
      />
    </div>
  );
}
