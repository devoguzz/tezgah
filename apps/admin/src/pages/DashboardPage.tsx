import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from '@tanstack/react-router';
import {
  Badge,
  BarChartCard,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  LineChartCard,
  Skeleton,
  StatCard,
  formatCurrency,
  formatNumber,
} from '@tezgah/ui';
import {
  formatTimestampForLocale,
  type CurrencyCode,
  type DashboardPeriod,
  type Money,
  type Order,
  type OrderStatus,
} from '@tezgah/contracts';
import { useAppLocale, useT } from '../i18n/I18nProvider';
import { adminApi } from '../lib/api-client';
import { useAuth } from '../auth/AuthContext';

function formatMinorMoney(money: Money, locale: 'tr' | 'en'): string {
  return formatCurrency(money.amount / 100, money.currency, locale);
}

const PERIOD_OPTIONS: DashboardPeriod[] = ['7d', '30d', '90d', '12m'];
const ALL_STATUSES: OrderStatus[] = [
  'pending',
  'paid',
  'fulfilled',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
];

export function DashboardPage({
  period,
  scenario,
  onPeriodChange,
}: {
  period: DashboardPeriod;
  scenario?: string;
  onPeriodChange: (next: DashboardPeriod) => void;
}): React.JSX.Element {
  const t = useT();
  const { locale } = useAppLocale();
  const { session } = useAuth();

  const dashboardQuery = useQuery({
    queryKey: ['admin', 'dashboard', session?.activeTenant.id, period, scenario ?? 'normal'],
    queryFn: () => adminApi.getDashboardSummary(period, scenario),
    enabled: Boolean(session),
  });

  const summary = dashboardQuery.data;
  const currency: CurrencyCode =
    summary?.currency ?? session?.activeTenant.defaultCurrency ?? 'TRY';

  return (
    <div className="flex flex-col gap-[var(--tz-space-6)]">
      {/* Page Header + URL-persisted Period Selector */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-[var(--tz-space-4)] pb-[var(--tz-space-4)] border-b border-[var(--tz-border-default)]">
        <div className="flex flex-col gap-[var(--tz-space-1)]">
          <h1
            id="page-main-heading"
            tabIndex={-1}
            className="tz-text-2xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] focus:outline-none"
          >
            {t('dashboard.title')}
          </h1>
          <p className="tz-text-sm text-[var(--tz-text-secondary)]">{t('dashboard.description')}</p>
        </div>

        <div
          role="group"
          aria-label={t('dashboard.period.label')}
          className="inline-flex items-center rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] p-[var(--tz-space-0-5)] self-start"
        >
          {PERIOD_OPTIONS.map((p) => {
            const active = period === p;
            return (
              <button
                key={p}
                type="button"
                aria-pressed={active}
                onClick={() => onPeriodChange(p)}
                className={`px-[var(--tz-space-3)] py-[var(--tz-space-1)] tz-text-xs rounded-[var(--tz-radius-sm)] cursor-pointer ${
                  active
                    ? 'bg-[var(--tz-accent-2)] font-[var(--tz-weight-semibold)] text-[var(--tz-accent-10)]'
                    : 'text-[var(--tz-text-secondary)] hover:text-[var(--tz-text-primary)]'
                }`}
              >
                {t(`dashboard.period.${p}`)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Error State */}
      {dashboardQuery.isError && (
        <ErrorState
          title={t('dashboard.error.title')}
          description={
            dashboardQuery.error instanceof Error
              ? dashboardQuery.error.message
              : t('dashboard.error.title')
          }
          retryLabel={t('dashboard.error.retry')}
          onRetry={() => {
            void dashboardQuery.refetch();
          }}
        />
      )}

      {/* Loading State */}
      {dashboardQuery.isLoading && (
        <div
          role="status"
          aria-label="Dashboard yükleniyor"
          className="flex flex-col gap-[var(--tz-space-6)]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--tz-space-4)]">
            <Skeleton className="h-[var(--tz-space-16)] w-full" />
            <Skeleton className="h-[var(--tz-space-16)] w-full" />
            <Skeleton className="h-[var(--tz-space-16)] w-full" />
            <Skeleton className="h-[var(--tz-space-16)] w-full" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[var(--tz-space-4)]">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      )}

      {/* Loaded Dashboard Content */}
      {summary && !dashboardQuery.isError && (
        <>
          {/* 4 StatCards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--tz-space-4)]">
            <StatCard
              label={t('dashboard.stat.revenue')}
              value={formatMinorMoney(summary.revenue.current, locale)}
              changePercent={summary.revenue.changePercent}
              changeLabel={t('dashboard.stat.vsPrevious')}
              trendSentiment="positive-is-good"
              locale={locale}
            />
            <StatCard
              label={t('dashboard.stat.orders')}
              value={formatNumber(summary.ordersCount.current, locale)}
              changePercent={summary.ordersCount.changePercent}
              changeLabel={t('dashboard.stat.vsPrevious')}
              trendSentiment="positive-is-good"
              locale={locale}
            />
            <StatCard
              label={t('dashboard.stat.aov')}
              value={formatMinorMoney(summary.averageOrderValue.current, locale)}
              changePercent={summary.averageOrderValue.changePercent}
              changeLabel={t('dashboard.stat.vsPrevious')}
              trendSentiment="positive-is-good"
              locale={locale}
            />
            <RouterLink
              to="/inventory"
              search={{ status: 'low' }}
              className="block rounded-[var(--tz-radius-default)] focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)] hover:opacity-95"
            >
              <StatCard
                label={t('dashboard.stat.lowStock')}
                value={formatNumber(summary.lowStockCount.current, locale)}
                changePercent={summary.lowStockCount.changePercent}
                changeLabel={t('dashboard.stat.vsPrevious')}
                trendSentiment="negative-is-good"
                locale={locale}
              />
            </RouterLink>
          </div>

          {/* Revenue Line Chart & Status Breakdown Bar Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[var(--tz-space-4)]">
            {summary.revenueSeries.length === 0 ? (
              <Card
                title={t('dashboard.chart.revenue.title')}
                subtitle={t('dashboard.chart.revenue.subtitle')}
              >
                <EmptyState
                  title={t('dashboard.recentOrders.empty')}
                  description={t('dashboard.chart.revenue.subtitle')}
                />
              </Card>
            ) : (
              <LineChartCard
                title={t('dashboard.chart.revenue.title')}
                subtitle={t('dashboard.chart.revenue.subtitle')}
                height={240}
                data={summary.revenueSeries.map((pt) => ({
                  label: pt.label,
                  value: Math.round(pt.amountMinor / 100),
                }))}
              />
            )}

            <BarChartCard
              title={t('dashboard.chart.status.title')}
              subtitle={t('dashboard.chart.status.subtitle')}
              height={240}
              data={ALL_STATUSES.map((st) => ({
                label: t(`status.${st}`),
                value: summary.statusBreakdown[st],
              }))}
            />
          </div>

          {/* Recent 10 Orders & Low Stock Products */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--tz-space-6)] items-start">
            <div className="lg:col-span-8 min-w-0">
              <Card
                title={t('dashboard.recentOrders.title')}
                subtitle={t('dashboard.recentOrders.subtitle')}
                headerAction={
                  <RouterLink
                    to="/orders"
                    className="tz-text-xs font-[var(--tz-weight-semibold)] text-[var(--tz-accent-10)] hover:underline"
                  >
                    {t('dashboard.recentOrders.viewAll')}
                  </RouterLink>
                }
              >
                {summary.recentOrders.length === 0 ? (
                  <EmptyState
                    title={t('dashboard.recentOrders.empty')}
                    description={t('dashboard.recentOrders.subtitle')}
                  />
                ) : (
                  <DataTable<Order>
                    data={summary.recentOrders}
                    showDensityToggle={false}
                    columns={[
                      {
                        accessorKey: 'orderNumber',
                        header: t('orders.col.orderNumber'),
                        cellWrap: 'nowrap',
                        cell: ({ row }) => (
                          <RouterLink
                            to="/orders/$orderId"
                            params={{ orderId: row.original.id }}
                            className="font-mono font-[var(--tz-weight-semibold)] text-[var(--tz-accent-10)] hover:underline"
                          >
                            {row.original.orderNumber}
                          </RouterLink>
                        ),
                      },
                      {
                        accessorKey: 'customerNameSnapshot',
                        header: t('orders.col.customer'),
                        cellWrap: 'clamp',
                      },
                      {
                        accessorKey: 'status',
                        header: t('orders.col.status'),
                        cellWrap: 'nowrap',
                        cell: ({ row }) => (
                          <Badge tone={row.original.status}>
                            {t(`status.${row.original.status}`)}
                          </Badge>
                        ),
                      },
                      {
                        id: 'grandTotal',
                        header: t('orders.col.total'),
                        align: 'end',
                        cellWrap: 'nowrap',
                        accessorFn: (row) => row.grandTotal.amount,
                        cell: ({ row }) =>
                          formatCurrency(row.original.grandTotal.amount / 100, currency, locale),
                      },
                      {
                        accessorKey: 'createdAt',
                        header: t('orders.col.date'),
                        cellWrap: 'nowrap',
                        cell: ({ row }) => formatTimestampForLocale(row.original.createdAt, locale),
                      },
                    ]}
                  />
                )}
              </Card>
            </div>

            <div className="lg:col-span-4 min-w-0">
              <Card
                title={t('dashboard.lowStock.title')}
                subtitle={t('dashboard.lowStock.subtitle')}
                headerAction={
                  <RouterLink
                    to="/inventory"
                    search={{ status: 'low' }}
                    className="tz-text-xs font-[var(--tz-weight-semibold)] text-[var(--tz-accent-10)] hover:underline"
                  >
                    {t('dashboard.lowStock.viewAll')}
                  </RouterLink>
                }
              >
                {summary.lowStockItems.length === 0 ? (
                  <EmptyState
                    title={t('dashboard.lowStock.empty')}
                    description={t('dashboard.lowStock.subtitle')}
                  />
                ) : (
                  <ul className="divide-y divide-[var(--tz-border-subtle)]">
                    {summary.lowStockItems.map((item) => (
                      <li
                        key={item.variantId}
                        className="py-[var(--tz-space-3)] first:pt-0 last:pb-0 flex items-start justify-between gap-[var(--tz-space-3)]"
                      >
                        <div className="flex flex-col gap-[var(--tz-space-0-5)] min-w-0">
                          <RouterLink
                            to="/inventory"
                            search={{ status: 'low' }}
                            className="tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-accent-10)] hover:underline line-clamp-2"
                          >
                            {item.productTitle}
                          </RouterLink>
                          <span className="tz-text-xs text-[var(--tz-text-secondary)]">
                            {item.variantTitle} · <span className="font-mono">{item.sku}</span>
                          </span>
                        </div>
                        <div className="flex flex-col items-end gap-[var(--tz-space-1)] shrink-0">
                          <Badge tone="warning">
                            {t('dashboard.lowStock.available', { count: item.available })}
                          </Badge>
                          <span className="tz-text-xs text-[var(--tz-text-muted)]">
                            {t('dashboard.lowStock.threshold', {
                              threshold: item.lowStockThreshold,
                            })}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
