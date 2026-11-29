import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink, useNavigate } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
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
import {
  can,
  type AdminProductListItem,
  type CurrencyCode,
  type ProductStatus,
  type StockStatus,
} from '@tezgah/contracts';
import { useAuth } from '../auth/AuthContext';
import { useAppLocale, useT } from '../i18n/I18nProvider';
import { adminApi } from '../lib/api-client';
import { computeProductPriceRange } from '../lib/product-utils';

export type ProductSortOption = 'newest' | 'titleAsc' | 'priceAsc' | 'priceDesc' | 'stockAsc';

export interface ProductsFilterSearch {
  search?: string;
  categoryId?: string;
  status?: ProductStatus;
  stockStatus?: StockStatus;
  sort?: ProductSortOption;
  cursor?: string;
  __scenario?: string;
}

const PRODUCT_STATUS_TONE: Record<ProductStatus, 'success' | 'neutral' | 'warning'> = {
  active: 'success',
  draft: 'neutral',
  archived: 'warning',
};

const STOCK_STATUS_TONE: Record<StockStatus, 'success' | 'warning' | 'critical'> = {
  in_stock: 'success',
  low: 'warning',
  out_of_stock: 'critical',
};

export function ProductsListPage({
  filters,
  onFiltersChange,
}: {
  filters: ProductsFilterSearch;
  onFiltersChange: (next: ProductsFilterSearch) => void;
}): React.JSX.Element {
  const t = useT();
  const { locale } = useAppLocale();
  const { session } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [bulkMessage, setBulkMessage] = useState<string | null>(null);

  const canCreateProduct = session ? can(session.role, 'product:price:update') : false;
  const canBulkWrite = session ? can(session.role, 'product:write') : false;

  const categoriesQuery = useQuery({
    queryKey: ['admin', 'categories', session?.activeTenant.id],
    queryFn: () => adminApi.listCategories(),
    enabled: Boolean(session),
  });

  const sortOption: ProductSortOption = filters.sort ?? 'newest';
  const sortBy =
    sortOption === 'titleAsc'
      ? 'title'
      : sortOption === 'priceAsc' || sortOption === 'priceDesc'
        ? 'price'
        : sortOption === 'stockAsc'
          ? 'stock'
          : 'createdAt';
  const sortDir =
    sortOption === 'titleAsc' || sortOption === 'priceAsc' || sortOption === 'stockAsc'
      ? 'asc'
      : 'desc';

  const productsQuery = useQuery({
    queryKey: [
      'admin',
      'products',
      session?.activeTenant.id,
      filters.search ?? '',
      filters.categoryId ?? '',
      filters.status ?? '',
      filters.stockStatus ?? '',
      sortOption,
      filters.cursor ?? '',
      filters.__scenario ?? '',
    ],
    queryFn: () =>
      adminApi.listProducts({
        search: filters.search,
        categoryId: filters.categoryId,
        status: filters.status,
        stockStatus: filters.stockStatus,
        sortBy,
        sortDir,
        cursor: filters.cursor,
        limit: 20,
        __scenario: filters.__scenario,
      }),
    enabled: Boolean(session),
  });

  const bulkStatusMutation = useMutation({
    mutationFn: ({
      selected,
      status,
    }: {
      selected: AdminProductListItem[];
      status: 'active' | 'archived';
    }) =>
      adminApi.bulkUpdateProductStatus({
        productIds: selected.map((p) => p.id),
        status,
      }),
    onSuccess: (res) => {
      setBulkMessage(
        t('products.bulk.success', {
          count: res.updatedIds.length,
          status: t(`productStatus.${res.status}`),
        }),
      );
      void queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    },
  });

  const hasActiveFilters = Boolean(
    filters.search ||
    filters.categoryId ||
    filters.status ||
    filters.stockStatus ||
    (filters.sort && filters.sort !== 'newest'),
  );

  const handleClearFilters = (): void => {
    setBulkMessage(null);
    onFiltersChange({});
  };

  const items = productsQuery.data?.items ?? [];
  const defaultCurrency: CurrencyCode = session?.activeTenant.defaultCurrency ?? 'TRY';

  const formatPriceRange = (product: AdminProductListItem): string => {
    const range = computeProductPriceRange(product.variants, defaultCurrency);
    const minText = formatCurrency(range.min.amount / 100, range.min.currency, locale);
    if (!range.isRange) return minText;
    const maxText = formatCurrency(range.max.amount / 100, range.max.currency, locale);
    return `${minText} – ${maxText}`;
  };

  return (
    <div className="flex flex-col gap-[var(--tz-space-6)]">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-[var(--tz-space-4)] pb-[var(--tz-space-4)] border-b border-[var(--tz-border-default)]">
        <div className="flex flex-col gap-[var(--tz-space-1)]">
          <h1
            id="page-main-heading"
            tabIndex={-1}
            className="tz-text-2xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] focus:outline-none"
          >
            {t('products.title')}
          </h1>
          <p className="tz-text-sm text-[var(--tz-text-secondary)]">{t('products.description')}</p>
        </div>

        {canCreateProduct && (
          <Button
            variant="primary"
            size="md"
            leftIcon={
              <Plus
                aria-hidden="true"
                className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                strokeWidth={1.5}
              />
            }
            onClick={() => {
              void navigate({ to: '/products/new' });
            }}
          >
            {t('products.newButton')}
          </Button>
        )}
      </div>

      {/* Filters Card (All synced to URL) */}
      <Card>
        <div className="flex flex-col gap-[var(--tz-space-4)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-[var(--tz-space-4)]">
            <div className="lg:col-span-2">
              <TextField
                id="products-search"
                label={t('products.filter.search.label')}
                value={filters.search ?? ''}
                placeholder={t('products.filter.search.placeholder')}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    search: e.target.value || undefined,
                    cursor: undefined,
                  })
                }
              />
            </div>

            <Select
              id="products-category"
              label={t('products.filter.category.label')}
              value={filters.categoryId ?? 'all'}
              onValueChange={(val) =>
                onFiltersChange({
                  ...filters,
                  categoryId: val === 'all' ? undefined : val,
                  cursor: undefined,
                })
              }
              options={[
                { value: 'all', label: t('products.filter.category.all') },
                ...(categoriesQuery.data?.items ?? []).map((cat) => ({
                  value: cat.id,
                  label: cat.name,
                })),
              ]}
            />

            <Select
              id="products-status"
              label={t('products.filter.status.label')}
              value={filters.status ?? 'all'}
              onValueChange={(val) =>
                onFiltersChange({
                  ...filters,
                  status: val === 'all' ? undefined : (val as ProductStatus),
                  cursor: undefined,
                })
              }
              options={[
                { value: 'all', label: t('products.filter.status.all') },
                { value: 'active', label: t('productStatus.active') },
                { value: 'draft', label: t('productStatus.draft') },
                { value: 'archived', label: t('productStatus.archived') },
              ]}
            />

            <Select
              id="products-sort"
              label={t('products.filter.sort.label')}
              value={sortOption}
              onValueChange={(val) =>
                onFiltersChange({
                  ...filters,
                  sort: val as ProductSortOption,
                  cursor: undefined,
                })
              }
              options={[
                { value: 'newest', label: t('products.filter.sort.newest') },
                { value: 'titleAsc', label: t('products.filter.sort.titleAsc') },
                { value: 'priceAsc', label: t('products.filter.sort.priceAsc') },
                { value: 'priceDesc', label: t('products.filter.sort.priceDesc') },
                { value: 'stockAsc', label: t('products.filter.sort.stockAsc') },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-[var(--tz-space-3)] pt-[var(--tz-space-2)] border-t border-[var(--tz-border-subtle)]">
            <div
              role="group"
              aria-label={t('products.filter.stockStatus.label')}
              className="flex flex-wrap items-center gap-[var(--tz-space-2)]"
            >
              <span className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-secondary)]">
                {t('products.filter.stockStatus.label')}:
              </span>
              {(['all', 'in_stock', 'low', 'out_of_stock'] as const).map((st) => {
                const pressed = st === 'all' ? !filters.stockStatus : filters.stockStatus === st;
                return (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() =>
                      onFiltersChange({
                        ...filters,
                        stockStatus: st === 'all' ? undefined : st,
                        cursor: undefined,
                      })
                    }
                    className={`px-[var(--tz-space-2)] py-[var(--tz-space-1)] rounded-[var(--tz-radius-default)] border tz-text-xs font-[var(--tz-weight-medium)] cursor-pointer ${
                      pressed
                        ? 'border-[var(--tz-accent-9)] bg-[var(--tz-accent-2)] text-[var(--tz-accent-10)]'
                        : 'border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] text-[var(--tz-text-secondary)] hover:bg-[var(--tz-bg-surface-hover)]'
                    }`}
                  >
                    {st === 'all' ? t('products.filter.stockStatus.all') : t(`stockStatus.${st}`)}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <Button variant="plain" size="sm" onClick={handleClearFilters}>
                {t('products.filter.clear')}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {bulkMessage && (
        <Banner tone="success" title={bulkMessage} onDismiss={() => setBulkMessage(null)} />
      )}

      {/* Error State */}
      {productsQuery.isError && (
        <ErrorState
          title={t('products.error.title')}
          description={
            productsQuery.error instanceof Error
              ? productsQuery.error.message
              : t('products.error.title')
          }
          retryLabel={t('dashboard.error.retry')}
          onRetry={() => {
            void productsQuery.refetch();
          }}
        />
      )}

      {/* Empty State ("İlk ürününü ekle" when catalog is empty, or clear filters) */}
      {!productsQuery.isLoading && !productsQuery.isError && items.length === 0 && (
        <EmptyState
          title={t('products.empty.title')}
          description={t('products.empty.description')}
          actionLabel={
            hasActiveFilters
              ? t('products.filter.clear')
              : canCreateProduct
                ? t('products.empty.firstProductAction')
                : undefined
          }
          onAction={
            hasActiveFilters
              ? handleClearFilters
              : canCreateProduct
                ? () => {
                    void navigate({ to: '/products/new' });
                  }
                : undefined
          }
        />
      )}

      {/* Products DataTable */}
      {(productsQuery.isLoading || items.length > 0) && !productsQuery.isError && (
        <Card>
          <DataTable<AdminProductListItem>
            data={items}
            loading={productsQuery.isLoading}
            enableRowSelection={canBulkWrite}
            bulkActions={
              canBulkWrite
                ? [
                    {
                      label: t('products.bulk.archive'),
                      onAction: (selectedRows) => {
                        bulkStatusMutation.mutate({ selected: selectedRows, status: 'archived' });
                      },
                    },
                    {
                      label: t('products.bulk.activate'),
                      onAction: (selectedRows) => {
                        bulkStatusMutation.mutate({ selected: selectedRows, status: 'active' });
                      },
                    },
                  ]
                : []
            }
            columns={[
              {
                accessorKey: 'title',
                header: t('products.col.product'),
                cellWrap: 'clamp',
                cell: ({ row }) => {
                  const prd = row.original;
                  const primaryImg = prd.images.find((i) => i.isPrimary) ?? prd.images[0];
                  return (
                    <div className="flex items-center gap-[var(--tz-space-3)] min-w-0">
                      {primaryImg?.url && !primaryImg.url.startsWith('blob:mock-') ? (
                        <img
                          src={primaryImg.url}
                          alt={primaryImg.alt || prd.title}
                          width={40}
                          height={40}
                          loading="lazy"
                          className="w-[var(--tz-space-10)] h-[var(--tz-space-10)] rounded-[var(--tz-radius-sm)] border border-[var(--tz-border-subtle)] object-cover shrink-0 bg-[var(--tz-bg-surface-subtle)]"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className="w-[var(--tz-space-10)] h-[var(--tz-space-10)] rounded-[var(--tz-radius-sm)] border border-[var(--tz-border-subtle)] bg-[var(--tz-bg-surface-subtle)] flex items-center justify-center tz-text-xs font-mono text-[var(--tz-text-muted)] shrink-0"
                        >
                          {prd.variants[0]?.sku.slice(0, 3) ?? 'PRD'}
                        </div>
                      )}
                      <div className="flex flex-col gap-[var(--tz-space-0-5)] min-w-0">
                        <RouterLink
                          to="/products/$productId"
                          params={{ productId: prd.id }}
                          className="font-[var(--tz-weight-semibold)] text-[var(--tz-accent-10)] hover:underline line-clamp-2"
                        >
                          {prd.title}
                        </RouterLink>
                        {prd.categoryName && (
                          <span className="tz-text-xs text-[var(--tz-text-muted)] truncate">
                            {prd.categoryName}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                },
              },
              {
                id: 'variantsCount',
                header: t('products.col.variants'),
                align: 'end',
                cellWrap: 'nowrap',
                accessorFn: (row) => row.variants.length,
                cell: ({ row }) =>
                  t('products.col.variantsCount', { count: row.original.variants.length }),
              },
              {
                id: 'priceRange',
                header: t('products.col.priceRange'),
                align: 'end',
                cellWrap: 'nowrap',
                accessorFn: (row) => Math.min(...row.variants.map((v) => v.price.amount)),
                cell: ({ row }) => (
                  <span className="font-mono tz-tabular-nums">
                    {formatPriceRange(row.original)}
                  </span>
                ),
              },
              {
                id: 'availableStock',
                header: t('products.col.stock'),
                align: 'end',
                cellWrap: 'nowrap',
                accessorFn: (row) => row.totalAvailable,
                cell: ({ row }) => (
                  <div className="inline-flex items-center justify-end gap-[var(--tz-space-2)]">
                    <span className="font-mono tz-tabular-nums text-[var(--tz-text-primary)]">
                      {t('products.col.stockUnits', { count: row.original.totalAvailable })}
                    </span>
                    <Badge tone={STOCK_STATUS_TONE[row.original.stockStatus]}>
                      {t(`stockStatus.${row.original.stockStatus}`)}
                    </Badge>
                  </div>
                ),
              },
              {
                accessorKey: 'status',
                header: t('products.col.status'),
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <Badge tone={PRODUCT_STATUS_TONE[row.original.status]}>
                    {t(`productStatus.${row.original.status}`)}
                  </Badge>
                ),
              },
              {
                id: 'editLink',
                header: t('products.col.action'),
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <RouterLink
                    to="/products/$productId"
                    params={{ productId: row.original.id }}
                    className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-accent-10)] hover:underline"
                  >
                    {t('products.action.edit')}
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

            {productsQuery.data?.hasMore && productsQuery.data.nextCursor && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    cursor: productsQuery.data.nextCursor ?? undefined,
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
