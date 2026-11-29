import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link as RouterLink } from '@tanstack/react-router';
import {
  Badge,
  Banner,
  Button,
  Card,
  DataTable,
  Dialog,
  EmptyState,
  ErrorState,
  NumberField,
  Select,
  TextField,
  Timeline,
  Toast,
} from '@tezgah/ui';
import {
  formatTimestampForLocale,
  type AdminInventoryItem,
  type AdminStockReservationItem,
  type AuditEvent,
  type InventoryAdjustmentMode,
  type InventoryAdjustmentReasonCode,
  type StockStatus,
} from '@tezgah/contracts';
import { useAuth } from '../auth/AuthContext';
import { useAppLocale, useT } from '../i18n/I18nProvider';
import { ApiProblemError, adminApi } from '../lib/api-client';

export interface InventoryFilterSearch {
  search?: string;
  status?: StockStatus;
  cursor?: string;
  __scenario?: string;
}

const STOCK_STATUS_TONE: Record<StockStatus, 'success' | 'warning' | 'critical'> = {
  in_stock: 'success',
  low: 'warning',
  out_of_stock: 'critical',
};

export function InventoryPage({
  filters,
  onFiltersChange,
}: {
  filters: InventoryFilterSearch;
  onFiltersChange: (next: InventoryFilterSearch) => void;
}): React.JSX.Element {
  const t = useT();
  const { locale } = useAppLocale();
  const { session } = useAuth();
  const queryClient = useQueryClient();

  const [thresholdDrafts, setThresholdDrafts] = useState<Record<string, string>>({});
  const [adjustTarget, setAdjustTarget] = useState<AdminInventoryItem | null>(null);
  const [adjustMode, setAdjustMode] = useState<InventoryAdjustmentMode>('increase');
  const [adjustQty, setAdjustQty] = useState<number>(10);
  const [adjustReasonCode, setAdjustReasonCode] =
    useState<InventoryAdjustmentReasonCode>('restock');
  const [adjustNote, setAdjustNote] = useState<string>('');
  const [adjustError, setAdjustError] = useState<string | null>(null);

  const [historyTarget, setHistoryTarget] = useState<AdminInventoryItem | null>(null);
  const [toastState, setToastState] = useState<{
    open: boolean;
    tone: 'success' | 'critical';
    title: string;
  }>({ open: false, tone: 'success', title: '' });

  const inventoryQuery = useQuery({
    queryKey: [
      'admin',
      'inventory',
      session?.activeTenant.id,
      filters.search ?? '',
      filters.status ?? '',
      filters.cursor ?? '',
      filters.__scenario ?? '',
    ],
    queryFn: () =>
      adminApi.listInventory({
        search: filters.search,
        status: filters.status,
        cursor: filters.cursor,
        limit: 20,
        __scenario: filters.__scenario,
      }),
    enabled: Boolean(session),
  });

  const reservationsQuery = useQuery({
    queryKey: ['admin', 'inventory', 'reservations', session?.activeTenant.id],
    queryFn: () => adminApi.listStockReservations(),
    enabled: Boolean(session),
  });

  const activeHistoryVariantId = historyTarget?.variantId ?? adjustTarget?.variantId;
  const historyQuery = useQuery({
    queryKey: ['admin', 'inventory', 'history', session?.activeTenant.id, activeHistoryVariantId],
    queryFn: () =>
      adminApi.listAuditEvents({
        entityId: activeHistoryVariantId,
        limit: 20,
      }),
    enabled: Boolean(session && activeHistoryVariantId),
  });

  const adjustMutation = useMutation({
    mutationFn: () => {
      if (!adjustTarget) throw new Error('No target variant');
      const reasonLabel = t(`inventory.adjust.reasonCode.${adjustReasonCode}`);
      const fullReason = adjustNote.trim() ? `${reasonLabel}: ${adjustNote.trim()}` : reasonLabel;
      return adminApi.adjustInventory({
        variantId: adjustTarget.variantId,
        mode: adjustMode,
        quantity: adjustQty,
        reasonCode: adjustReasonCode,
        reason: fullReason,
      });
    },
    onSuccess: (updated) => {
      setAdjustError(null);
      setAdjustTarget(null);
      setAdjustNote('');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'inventory'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      setToastState({
        open: true,
        tone: 'success',
        title: t('inventory.adjust.successToast', { sku: updated.sku }),
      });
    },
    onError: (err) => {
      if (err instanceof ApiProblemError) {
        const fieldMsg = err.problem.errors?.[0]?.message;
        setAdjustError(fieldMsg ?? err.problem.detail);
      } else {
        setAdjustError(err instanceof Error ? err.message : String(err));
      }
    },
  });

  const thresholdMutation = useMutation({
    mutationFn: ({ variantId, threshold }: { variantId: string; threshold: number }) =>
      adminApi.updateInventoryThreshold(variantId, { lowStockThreshold: threshold }),
    onSuccess: (updated) => {
      setThresholdDrafts((prev) =>
        Object.fromEntries(Object.entries(prev).filter(([k]) => k !== updated.variantId)),
      );
      void queryClient.invalidateQueries({ queryKey: ['admin', 'inventory'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      setToastState({
        open: true,
        tone: 'success',
        title: t('inventory.threshold.savedToast'),
      });
    },
  });

  const openAdjustDialog = (item: AdminInventoryItem): void => {
    setAdjustTarget(item);
    setAdjustMode('increase');
    setAdjustQty(10);
    setAdjustReasonCode('restock');
    setAdjustNote('');
    setAdjustError(null);
  };

  const computePreviewCounts = (
    item: AdminInventoryItem,
  ): { nextOnHand: number; nextAvailable: number } => {
    const nextOnHand =
      adjustMode === 'increase'
        ? item.onHand + adjustQty
        : adjustMode === 'decrease'
          ? item.onHand - adjustQty
          : adjustQty;
    const nextAvailable = nextOnHand - item.reserved;
    return { nextOnHand, nextAvailable };
  };

  const handleAdjustSubmit = (e: React.SyntheticEvent): void => {
    e.preventDefault();
    if (!adjustTarget) return;
    setAdjustError(null);
    const { nextOnHand, nextAvailable } = computePreviewCounts(adjustTarget);
    if (nextOnHand < 0 || nextAvailable < 0) {
      setAdjustError(t('inventory.adjust.error.negative'));
      return;
    }
    adjustMutation.mutate();
  };

  const formatHistoryEventTitle = (evt: AuditEvent): string => {
    if (evt.action === 'inventory.initialized') {
      const onHand = Number(evt.after?.['onHand'] ?? 0);
      return t('inventory.history.event.initialized', { onHand });
    }
    if (evt.action === 'inventory.threshold.updated') {
      const before = Number(evt.before?.['lowStockThreshold'] ?? 0);
      const after = Number(evt.after?.['lowStockThreshold'] ?? 0);
      return t('inventory.history.event.threshold', { before, after });
    }
    if (evt.action === 'inventory.adjusted') {
      const before = Number(evt.before?.['onHand'] ?? 0);
      const after = Number(evt.after?.['onHand'] ?? 0);
      const rawReason = evt.after?.['reason'];
      const reason = typeof rawReason === 'string' ? rawReason : '';
      return t('inventory.history.event.adjusted', { before, after, reason });
    }
    return evt.action;
  };

  const hasActiveFilters = Boolean(filters.search || filters.status);
  const handleClearFilters = (): void => onFiltersChange({});

  const items = inventoryQuery.data?.items ?? [];
  const reservations = reservationsQuery.data?.items ?? [];

  return (
    <div className="flex flex-col gap-[var(--tz-space-6)]">
      {/* Header */}
      <div className="flex flex-col gap-[var(--tz-space-1)] pb-[var(--tz-space-4)] border-b border-[var(--tz-border-default)]">
        <h1
          id="page-main-heading"
          tabIndex={-1}
          className="tz-text-2xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] focus:outline-none"
        >
          {t('inventory.title')}
        </h1>
        <p className="tz-text-sm text-[var(--tz-text-secondary)]">{t('inventory.description')}</p>
      </div>

      {/* Filters Card */}
      <Card>
        <div className="flex flex-col gap-[var(--tz-space-4)]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-[var(--tz-space-4)] items-end">
            <div className="md:col-span-5">
              <TextField
                id="inventory-search"
                label={t('inventory.filter.search.label')}
                value={filters.search ?? ''}
                placeholder={t('inventory.filter.search.placeholder')}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    search: e.target.value || undefined,
                    cursor: undefined,
                  })
                }
              />
            </div>

            <div className="md:col-span-7 flex flex-wrap items-center justify-between gap-[var(--tz-space-3)]">
              <div
                role="group"
                aria-label={t('inventory.filter.status.label')}
                className="flex flex-wrap items-center gap-[var(--tz-space-2)]"
              >
                <span className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-secondary)]">
                  {t('inventory.filter.status.label')}:
                </span>
                {(['all', 'in_stock', 'low', 'out_of_stock'] as const).map((st) => {
                  const pressed = st === 'all' ? !filters.status : filters.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      aria-pressed={pressed}
                      onClick={() =>
                        onFiltersChange({
                          ...filters,
                          status: st === 'all' ? undefined : st,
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
        </div>
      </Card>

      {/* Error State */}
      {inventoryQuery.isError && (
        <ErrorState
          title={t('inventory.error.title')}
          description={
            inventoryQuery.error instanceof Error
              ? inventoryQuery.error.message
              : t('inventory.error.title')
          }
          retryLabel={t('dashboard.error.retry')}
          onRetry={() => {
            void inventoryQuery.refetch();
          }}
        />
      )}

      {/* Empty State */}
      {!inventoryQuery.isLoading && !inventoryQuery.isError && items.length === 0 && (
        <EmptyState
          title={t('inventory.empty.title')}
          description={t('inventory.empty.description')}
          actionLabel={hasActiveFilters ? t('products.filter.clear') : undefined}
          onAction={hasActiveFilters ? handleClearFilters : undefined}
        />
      )}

      {/* Variant Inventory Table */}
      {(inventoryQuery.isLoading || items.length > 0) && !inventoryQuery.isError && (
        <Card>
          <DataTable<AdminInventoryItem>
            data={items}
            loading={inventoryQuery.isLoading}
            columns={[
              {
                accessorKey: 'sku',
                header: t('inventory.col.sku'),
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <span className="font-mono font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
                    {row.original.sku}
                  </span>
                ),
              },
              {
                id: 'productVariant',
                header: t('inventory.col.product'),
                cellWrap: 'clamp',
                accessorFn: (row) => `${row.productTitle ?? ''} ${row.variantTitle ?? ''}`,
                cell: ({ row }) => {
                  const inv = row.original;
                  return (
                    <div className="flex flex-col gap-[var(--tz-space-0-5)] min-w-0">
                      {inv.productId ? (
                        <RouterLink
                          to="/products/$productId"
                          params={{ productId: inv.productId }}
                          className="font-[var(--tz-weight-medium)] text-[var(--tz-accent-10)] hover:underline line-clamp-2"
                        >
                          {inv.productTitle ?? inv.sku}
                        </RouterLink>
                      ) : (
                        <span className="font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)]">
                          {inv.productTitle ?? inv.sku}
                        </span>
                      )}
                      {inv.variantTitle && (
                        <span className="tz-text-xs text-[var(--tz-text-secondary)]">
                          {inv.variantTitle}
                        </span>
                      )}
                    </div>
                  );
                },
              },
              {
                accessorKey: 'onHand',
                header: t('inventory.col.onHand'),
                align: 'end',
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <span className="font-mono tz-tabular-nums">{row.original.onHand}</span>
                ),
              },
              {
                accessorKey: 'reserved',
                header: t('inventory.col.reserved'),
                align: 'end',
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <span className="font-mono tz-tabular-nums text-[var(--tz-text-secondary)]">
                    {row.original.reserved}
                  </span>
                ),
              },
              {
                accessorKey: 'available',
                header: t('inventory.col.available'),
                align: 'end',
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <span className="font-mono font-[var(--tz-weight-semibold)] tz-tabular-nums text-[var(--tz-text-primary)]">
                    {row.original.available}
                  </span>
                ),
              },
              {
                id: 'lowStockThreshold',
                header: t('inventory.col.threshold'),
                align: 'end',
                cellWrap: 'nowrap',
                accessorFn: (row) => row.lowStockThreshold,
                cell: ({ row }) => {
                  const inv = row.original;
                  const draftVal = thresholdDrafts[inv.variantId];
                  const displayVal = draftVal ?? String(inv.lowStockThreshold);
                  const parsedNum = Number(displayVal);
                  const changed =
                    draftVal !== undefined &&
                    !Number.isNaN(parsedNum) &&
                    parsedNum >= 0 &&
                    Math.round(parsedNum) !== inv.lowStockThreshold;

                  return (
                    <div className="inline-flex items-center justify-end gap-[var(--tz-space-1)]">
                      <input
                        type="number"
                        min={0}
                        aria-label={t('inventory.threshold.editLabel', { sku: inv.sku })}
                        value={displayVal}
                        onChange={(e) =>
                          setThresholdDrafts((prev) => ({
                            ...prev,
                            [inv.variantId]: e.target.value,
                          }))
                        }
                        className="w-[var(--tz-space-16)] px-[var(--tz-space-2)] py-[var(--tz-space-1)] rounded-[var(--tz-radius-sm)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] text-right tz-text-xs font-mono tz-tabular-nums text-[var(--tz-text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]"
                      />
                      {changed && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            thresholdMutation.mutate({
                              variantId: inv.variantId,
                              threshold: Math.max(0, Math.round(parsedNum)),
                            })
                          }
                        >
                          {t('inventory.threshold.save')}
                        </Button>
                      )}
                    </div>
                  );
                },
              },
              {
                accessorKey: 'stockStatus',
                header: t('inventory.col.status'),
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <Badge tone={STOCK_STATUS_TONE[row.original.stockStatus]}>
                    {t(`stockStatus.${row.original.stockStatus}`)}
                  </Badge>
                ),
              },
              {
                id: 'actions',
                header: t('inventory.col.actions'),
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <div className="flex items-center gap-[var(--tz-space-2)]">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openAdjustDialog(row.original)}
                    >
                      {t('inventory.action.adjust')}
                    </Button>
                    <Button
                      variant="plain"
                      size="sm"
                      onClick={() => setHistoryTarget(row.original)}
                    >
                      {t('inventory.action.history')}
                    </Button>
                  </div>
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

            {inventoryQuery.data?.hasMore && inventoryQuery.data.nextCursor && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    cursor: inventoryQuery.data.nextCursor ?? undefined,
                  })
                }
              >
                {t('orders.pagination.next')}
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Active Cart Reservations Card */}
      <Card
        title={t('inventory.reservations.title')}
        subtitle={t('inventory.reservations.subtitle')}
      >
        {reservations.length === 0 && !reservationsQuery.isLoading ? (
          <p className="tz-text-sm text-[var(--tz-text-secondary)]">
            {t('inventory.reservations.empty')}
          </p>
        ) : (
          <DataTable<AdminStockReservationItem>
            data={reservations}
            loading={reservationsQuery.isLoading}
            columns={[
              {
                accessorKey: 'sku',
                header: t('inventory.reservations.col.sku'),
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <span className="font-mono tz-text-xs text-[var(--tz-text-primary)]">
                    {row.original.sku}
                  </span>
                ),
              },
              {
                id: 'reservationVariant',
                header: t('inventory.reservations.col.variant'),
                cellWrap: 'clamp',
                accessorFn: (row) => `${row.productTitle} ${row.variantTitle}`,
                cell: ({ row }) => (
                  <div className="flex flex-col gap-[var(--tz-space-0-5)] min-w-0">
                    <span className="font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)] line-clamp-2">
                      {row.original.productTitle}
                    </span>
                    <span className="tz-text-xs text-[var(--tz-text-secondary)]">
                      {row.original.variantTitle}
                    </span>
                  </div>
                ),
              },
              {
                accessorKey: 'cartId',
                header: t('inventory.reservations.col.cart'),
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <span className="font-mono tz-text-xs text-[var(--tz-text-secondary)]">
                    {row.original.cartId}
                  </span>
                ),
              },
              {
                accessorKey: 'quantity',
                header: t('inventory.reservations.col.quantity'),
                align: 'end',
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <span className="font-mono font-[var(--tz-weight-semibold)] tz-tabular-nums">
                    {row.original.quantity}
                  </span>
                ),
              },
              {
                accessorKey: 'expiresAt',
                header: t('inventory.reservations.col.expiresAt'),
                align: 'end',
                cellWrap: 'nowrap',
                cell: ({ row }) => (
                  <span className="font-mono tz-text-xs text-[var(--tz-text-secondary)] tz-tabular-nums">
                    {formatTimestampForLocale(row.original.expiresAt, locale)}
                  </span>
                ),
              },
            ]}
          />
        )}
      </Card>

      {/* Stock Adjustment Dialog */}
      <Dialog
        open={Boolean(adjustTarget)}
        onOpenChange={(open) => {
          if (!open) setAdjustTarget(null);
        }}
        title={t('inventory.adjustDialog.title', { sku: adjustTarget?.sku ?? '' })}
        description={
          adjustTarget
            ? t('inventory.adjustDialog.subtitle', {
                productTitle: adjustTarget.productTitle ?? adjustTarget.sku,
                variantTitle: adjustTarget.variantTitle ?? adjustTarget.sku,
                onHand: adjustTarget.onHand,
                reserved: adjustTarget.reserved,
                available: adjustTarget.available,
              })
            : undefined
        }
      >
        {adjustTarget && (
          <form onSubmit={handleAdjustSubmit} className="flex flex-col gap-[var(--tz-space-4)]">
            {adjustError && <Banner tone="critical" title={adjustError} />}

            <Select
              id="adjust-mode"
              label={t('inventory.adjust.mode.label')}
              value={adjustMode}
              onValueChange={(val) => {
                setAdjustError(null);
                setAdjustMode(val as InventoryAdjustmentMode);
              }}
              options={[
                { value: 'increase', label: t('inventory.adjust.mode.increase') },
                { value: 'decrease', label: t('inventory.adjust.mode.decrease') },
                { value: 'set', label: t('inventory.adjust.mode.set') },
              ]}
            />

            <NumberField
              id="adjust-quantity"
              label={t('inventory.adjust.quantity.label')}
              value={adjustQty}
              min={0}
              max={100000}
              step={1}
              onChange={(val) => {
                setAdjustError(null);
                setAdjustQty(Math.max(0, Math.round(val)));
              }}
            />

            <Select
              id="adjust-reason-code"
              label={t('inventory.adjust.reasonCode.label')}
              value={adjustReasonCode}
              onValueChange={(val) => setAdjustReasonCode(val as InventoryAdjustmentReasonCode)}
              options={[
                { value: 'restock', label: t('inventory.adjust.reasonCode.restock') },
                { value: 'recount', label: t('inventory.adjust.reasonCode.recount') },
                { value: 'damage', label: t('inventory.adjust.reasonCode.damage') },
                { value: 'return', label: t('inventory.adjust.reasonCode.return') },
              ]}
            />

            <TextField
              id="adjust-note"
              label={t('inventory.adjust.note.label')}
              value={adjustNote}
              placeholder={t('inventory.adjust.note.placeholder')}
              onChange={(e) => setAdjustNote(e.target.value)}
            />

            {(() => {
              const { nextOnHand, nextAvailable } = computePreviewCounts(adjustTarget);
              const isNegative = nextOnHand < 0 || nextAvailable < 0;
              return (
                <div
                  className={`p-[var(--tz-space-3)] rounded-[var(--tz-radius-default)] border tz-text-xs font-mono ${
                    isNegative
                      ? 'border-[var(--tz-critical-border)] bg-[var(--tz-critical-subtle)] text-[var(--tz-critical-text)]'
                      : 'border-[var(--tz-border-subtle)] bg-[var(--tz-bg-surface-subtle)] text-[var(--tz-text-secondary)]'
                  }`}
                >
                  {isNegative
                    ? t('inventory.adjust.error.negative')
                    : t('inventory.adjust.preview', { nextOnHand, nextAvailable })}
                </div>
              );
            })()}

            <div className="flex items-center justify-end gap-[var(--tz-space-2)]">
              <Button type="button" variant="secondary" onClick={() => setAdjustTarget(null)}>
                {t('orderDetail.cancelDialog.cancel')}
              </Button>
              <Button type="submit" variant="primary" loading={adjustMutation.isPending}>
                {t('inventory.adjust.submit')}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      {/* Variant Stock Audit History Timeline Dialog */}
      <Dialog
        open={Boolean(historyTarget)}
        onOpenChange={(open) => {
          if (!open) setHistoryTarget(null);
        }}
        title={t('inventory.historyDialog.title', { sku: historyTarget?.sku ?? '' })}
        description={
          historyTarget
            ? t('inventory.historyDialog.subtitle', {
                productTitle: historyTarget.productTitle ?? historyTarget.sku,
                variantTitle: historyTarget.variantTitle ?? historyTarget.sku,
              })
            : undefined
        }
      >
        {(historyQuery.data?.items ?? []).length === 0 ? (
          <p className="tz-text-sm text-[var(--tz-text-secondary)]">
            {t('inventory.history.empty')}
          </p>
        ) : (
          <Timeline
            ariaLabel={t('inventory.historyDialog.title', { sku: historyTarget?.sku ?? '' })}
            events={(historyQuery.data?.items ?? []).map((evt) => ({
              id: evt.id,
              title: formatHistoryEventTitle(evt),
              timestamp: formatTimestampForLocale(evt.createdAt, locale),
              actor: `${evt.actorName} (${evt.actorRole})`,
              tone:
                evt.action === 'inventory.adjusted'
                  ? Number(evt.after?.['delta'] ?? 0) >= 0
                    ? 'success'
                    : 'critical'
                  : 'accent',
            }))}
          />
        )}
      </Dialog>

      <Toast
        open={toastState.open}
        onOpenChange={(open) => setToastState((prev) => ({ ...prev, open }))}
        tone={toastState.tone}
        title={toastState.title}
      />
    </div>
  );
}
