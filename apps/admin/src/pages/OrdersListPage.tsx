import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from '@tanstack/react-router';
import {
  Badge,
  Banner,
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorState,
  Select,
  TextField,
  formatCurrency,
} from '@tezgah/ui';
import { formatTimestampForLocale, type Order, type OrderStatus } from '@tezgah/contracts';
import { useAuth } from '../auth/AuthContext';
import { useAppLocale, useT } from '../i18n/I18nProvider';
import { adminApi } from '../lib/api-client';

export type OrderSortOption = 'newest' | 'oldest' | 'amountDesc' | 'amountAsc';

export interface OrdersFilterSearch {
  status?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: OrderSortOption;
  cursor?: string;
  __scenario?: string;
}

const ALL_STATUSES: OrderStatus[] = [
  'pending',
  'paid',
  'fulfilled',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
];

export function OrdersListPage({
  filters,
  onFiltersChange,
}: {
  filters: OrdersFilterSearch;
  onFiltersChange: (next: OrdersFilterSearch) => void;
}): React.JSX.Element {
  const t = useT();
  const { locale } = useAppLocale();
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const [bulkSummaryMessage, setBulkSummaryMessage] = useState<string | null>(null);

  const selectedStatuses: OrderStatus[] = React.useMemo(() => {
    if (!filters.status) return [];
    return filters.status
      .split(',')
      .map((s) => s.trim())
      .filter((s): s is OrderStatus => ALL_STATUSES.includes(s as OrderStatus));
  }, [filters.status]);

  const sortOption: OrderSortOption = filters.sort ?? 'newest';
  const sortBy = sortOption === 'amountDesc' || sortOption === 'amountAsc' ? 'amount' : 'createdAt';
  const sortDir = sortOption === 'oldest' || sortOption === 'amountAsc' ? 'asc' : 'desc';

  const ordersQuery = useQuery({
    queryKey: [
      'admin',
      'orders',
      session?.activeTenant.id,
      filters.status ?? '',
      filters.search ?? '',
      filters.dateFrom ?? '',
      filters.dateTo ?? '',
      sortOption,
      filters.cursor ?? '',
      filters.__scenario ?? '',
    ],
    queryFn: () =>
      adminApi.listOrders({
        status: filters.status,
        search: filters.search,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        sortBy,
        sortDir,
        cursor: filters.cursor,
        limit: 20,
        __scenario: filters.__scenario,
      }),
    enabled: Boolean(session),
  });

  const bulkTransitionMutation = useMutation({
    mutationFn: (selectedOrders: Order[]) =>
      adminApi.bulkTransitionOrders({
        orderIds: selectedOrders.map((o) => o.id),
        toStatus: 'fulfilled',
      }),
    onSuccess: (res) => {
      const skippedNumbers = res.skipped.map((s) => s.orderNumber).join(', ');
      setBulkSummaryMessage(
        t('orders.bulk.summary', {
          processed: res.processedIds.length,
          skipped: res.skipped.length,
          skippedNumbers,
        }),
      );
      void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
  });

  const toggleStatusFilter = (status: OrderStatus): void => {
    setBulkSummaryMessage(null);
    const exists = selectedStatuses.includes(status);
    const nextList = exists
      ? selectedStatuses.filter((s) => s !== status)
      : [...selectedStatuses, status];
    onFiltersChange({
      ...filters,
      status: nextList.length > 0 ? nextList.join(',') : undefined,
      cursor: undefined,
    });
  };

  const handleClearFilters = (): void => {
    setBulkSummaryMessage(null);
    onFiltersChange({});
  };

  const hasActiveFilters = Boolean(
    filters.status ||
    filters.search ||
    filters.dateFrom ||
    filters.dateTo ||
    (filters.sort && filters.sort !== 'newest'),
  );

  const items = ordersQuery.data?.items ?? [];

  return (
    <div className="flex flex-col gap-[var(--tz-space-6)]">
      <div className="flex flex-col gap-[var(--tz-space-1)] pb-[var(--tz-space-4)] border-b border-[var(--tz-border-default)]">
        <h1
          id="page-main-heading"
          tabIndex={-1}
          className="tz-text-2xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] focus:outline-none"
        >
          {t('orders.title')}
        </h1>
        <p className="tz-text-sm text-[var(--tz-text-secondary)]">{t('orders.description')}</p>
      </div>

      {/* Filters Card (All synced to URL) */}
      <Card>
        <div className="flex flex-col gap-[var(--tz-space-4)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--tz-space-4)]">
            <TextField
              id="orders-search"
              label={t('orders.filter.search.label')}
              value={filters.search ?? ''}
              placeholder={t('orders.filter.search.placeholder')}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  search: e.target.value || undefined,
                  cursor: undefined,
                })
              }
            />

            <TextField
              id="orders-date-from"
              label={t('orders.filter.dateFrom.label')}
              type="date"
              value={filters.dateFrom ?? ''}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  dateFrom: e.target.value || undefined,
                  cursor: undefined,
                })
              }
            />

            <TextField
              id="orders-date-to"
              label={t('orders.filter.dateTo.label')}
              type="date"
              value={filters.dateTo ?? ''}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  dateTo: e.target.value || undefined,
                  cursor: undefined,
                })
              }
            />

            <Select
              id="orders-sort"
              label={t('orders.filter.sort.label')}
              value={sortOption}
              onValueChange={(val) =>
                onFiltersChange({
                  ...filters,
                  sort: val as OrderSortOption,
                  cursor: undefined,
                })
              }
              options={[
                { value: 'newest', label: t('orders.filter.sort.newest') },
                { value: 'oldest', label: t('orders.filter.sort.oldest') },
                { value: 'amountDesc', label: t('orders.filter.sort.amountDesc') },
                { value: 'amountAsc', label: t('orders.filter.sort.amountAsc') },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-[var(--tz-space-3)] pt-[var(--tz-space-2)] border-t border-[var(--tz-border-subtle)]">
            <div
              role="group"
              aria-label={t('orders.filter.status.label')}
              className="flex flex-wrap items-center gap-[var(--tz-space-2)]"
            >
              <span className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-secondary)]">
                {t('orders.filter.status.label')}:
              </span>
              {ALL_STATUSES.map((st) => {
                const pressed = selectedStatuses.includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => toggleStatusFilter(st)}
                    className={`px-[var(--tz-space-2)] py-[var(--tz-space-1)] rounded-[var(--tz-radius-default)] border tz-text-xs font-[var(--tz-weight-medium)] cursor-pointer ${
                      pressed
                        ? 'border-[var(--tz-accent-9)] bg-[var(--tz-accent-2)] text-[var(--tz-accent-10)]'
                        : 'border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] text-[var(--tz-text-secondary)] hover:bg-[var(--tz-bg-surface-hover)]'
                    }`}
                  >
                    {t(`status.${st}`)}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <Button variant="plain" size="sm" onClick={handleClearFilters}>
                {t('orders.filter.clear')}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {bulkSummaryMessage && (
        <Banner
          tone="info"
          title={bulkSummaryMessage}
          onDismiss={() => setBulkSummaryMessage(null)}
        />
      )}

      {/* Error State */}
      {ordersQuery.isError && (
        <ErrorState
          title={t('orders.error.title')}
          description={
            ordersQuery.error instanceof Error ? ordersQuery.error.message : t('orders.error.title')
          }
          retryLabel={t('dashboard.error.retry')}
          onRetry={() => {
            void ordersQuery.refetch();
          }}
        />
      )}

      {/* Empty State with Clear Filter Button */}
      {!ordersQuery.isLoading && !ordersQuery.isError && items.length === 0 && (
        <EmptyState
          title={t('orders.empty.title')}
          description={t('orders.empty.description')}
          actionLabel={hasActiveFilters ? t('orders.filter.clear') : undefined}
          onAction={hasActiveFilters ? handleClearFilters : undefined}
        />
      )}

      {/* DataTable (Desktop Table & Mobile Card List) */}
      {(ordersQuery.isLoading || items.length > 0) && !ordersQuery.isError && (
        <Card>
          <DataTable<Order>
            data={items}
            loading={ordersQuery.isLoading}
            enableRowSelection
            bulkActions={[
              {
                label: t('orders.bulk.markFulfilled'),
                onAction: (selectedRows) => {
                  bulkTransitionMutation.mutate(selectedRows);
                },
              },
            ]}
            columns={[
              {
                accessorKey: 'orderNumber',
                header: t('orders.col.orderNumber'),
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <RouterLink
                    to="/orders/$orderId"
                    params={{ orderId: row.original.id }}
                    className="font-[var(--tz-font-mono)] font-[var(--tz-weight-semibold)] text-[var(--tz-accent-9)] hover:underline"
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
                id: 'itemsCount',
                header: t('orders.col.items'),
                align: 'end',
                cellWrap: 'nowrap',
                accessorFn: (row) => row.lines.reduce((s, l) => s + l.quantity, 0),
                cell: ({ row }) =>
                  t('orders.col.itemsCount', {
                    count: row.original.lines.reduce((s, l) => s + l.quantity, 0),
                  }),
              },
              {
                accessorKey: 'status',
                header: t('orders.col.status'),
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <Badge tone={row.original.status}>{t(`status.${row.original.status}`)}</Badge>
                ),
              },
              {
                id: 'grandTotal',
                header: t('orders.col.total'),
                align: 'end',
                cellWrap: 'nowrap',
                accessorFn: (row) => row.grandTotal.amount,
                cell: ({ row }) =>
                  formatCurrency(
                    row.original.grandTotal.amount / 100,
                    row.original.grandTotal.currency,
                    locale,
                  ),
              },
              {
                accessorKey: 'createdAt',
                header: t('orders.col.date'),
                cellWrap: 'nowrap',
                cell: ({ row }) => formatTimestampForLocale(row.original.createdAt, locale),
              },
              {
                id: 'detailLink',
                header: t('orders.col.action'),
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <RouterLink
                    to="/orders/$orderId"
                    params={{ orderId: row.original.id }}
                    className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-accent-9)] hover:underline"
                  >
                    {t('orders.action.view')}
                  </RouterLink>
                ),
              },
            ]}
          />

          {/* Cursor Pagination Controls */}
          <div className="mt-[var(--tz-space-4)] pt-[var(--tz-space-3)] border-t border-[var(--tz-border-subtle)] flex items-center justify-between gap-[var(--tz-space-2)]">
            {filters.cursor ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onFiltersChange({ ...filters, cursor: undefined })}
              >
                {t('orders.pagination.first')}
              </Button>
            ) : (
              <span />
            )}

            {ordersQuery.data?.hasMore && ordersQuery.data.nextCursor && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    cursor: ordersQuery.data.nextCursor ?? undefined,
                  })
                }
              >
                {t('orders.pagination.next')}
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
