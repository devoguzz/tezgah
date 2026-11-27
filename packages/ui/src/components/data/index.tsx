import React, { useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type RowSelectionState,
} from '@tanstack/react-table';
import {
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from 'recharts';
import { ArrowUpDown, ArrowUp, ArrowDown, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../utils/intl';
import { Button, Skeleton } from '../core';
import { Checkbox } from '../form';
import { EmptyState, ErrorState } from '../feedback';

/* ==========================================================================
   1. DATA TABLE (TanStack Table)
   Features: sorting, row selection, bulk action bar, density selector,
   empty/loading/error states, sticky header.
   ========================================================================== */
export type TableDensity = 'compact' | 'normal' | 'comfortable';

export interface BulkAction<TData> {
  label: string;
  variant?: 'secondary' | 'destructive';
  onAction: (selectedRows: TData[]) => void;
}

export interface DataTableProps<TData> {
  data: TData[];
  columns: Array<ColumnDef<TData>>;
  caption?: string;
  enableRowSelection?: boolean;
  bulkActions?: Array<BulkAction<TData>>;
  defaultDensity?: TableDensity;
  showDensityToggle?: boolean;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  stickyHeader?: boolean;
}

const DENSITY_PADDING: Record<TableDensity, string> = {
  compact: 'px-[var(--tz-space-3)] py-[var(--tz-space-1)]',
  normal: 'px-[var(--tz-space-4)] py-[var(--tz-space-3)]',
  comfortable: 'px-[var(--tz-space-4)] py-[var(--tz-space-4)]',
};

export function DataTable<TData>({
  data,
  columns,
  caption = 'Veri tablosu',
  enableRowSelection = false,
  bulkActions = [],
  defaultDensity = 'normal',
  showDensityToggle = true,
  loading = false,
  error,
  onRetry,
  emptyTitle = 'Kayıt bulunamadı',
  emptyDescription = 'Seçili filtrelere uygun veri mevcut değil.',
  stickyHeader = true,
}: DataTableProps<TData>): React.JSX.Element {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [density, setDensity] = useState<TableDensity>(defaultDensity);

  const tableColumns = React.useMemo<Array<ColumnDef<TData>>>(() => {
    if (!enableRowSelection) return columns;
    const selectionCol: ColumnDef<TData> = {
      id: '__select__',
      header: ({ table }) => (
        <Checkbox
          label="Tüm satırları seç"
          checked={
            table.getIsAllRowsSelected()
              ? true
              : table.getIsSomeRowsSelected()
                ? 'indeterminate'
                : false
          }
          onCheckedChange={(val) => table.toggleAllRowsSelected(Boolean(val))}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          label={`Satır ${row.index + 1} seç`}
          checked={row.getIsSelected()}
          onCheckedChange={(val) => row.toggleSelected(Boolean(val))}
        />
      ),
    };
    return [selectionCol, ...columns];
  }, [columns, enableRowSelection]);

  const table = useReactTable({
    data,
    columns: tableColumns,
    state: {
      sorting,
      rowSelection,
    },
    enableRowSelection,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const selectedRows = table.getSelectedRowModel().rows.map((r) => r.original);

  if (error) {
    return <ErrorState title="Tablo verileri yüklenemedi" description={error} onRetry={onRetry} />;
  }

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Tablo yükleniyor"
        className="border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)] p-[var(--tz-space-4)] flex flex-col gap-[var(--tz-space-3)]"
      >
        <Skeleton className="h-[var(--tz-space-8)] w-full" />
        <Skeleton className="h-[var(--tz-space-8)] w-full" />
        <Skeleton className="h-[var(--tz-space-8)] w-full" />
      </div>
    );
  }

  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="flex flex-col gap-[var(--tz-space-2)]">
      {(selectedRows.length > 0 || showDensityToggle) && (
        <div className="flex flex-wrap items-center justify-between gap-[var(--tz-space-2)]">
          {selectedRows.length > 0 ? (
            <div
              role="region"
              aria-label="Toplu işlem çubuğu"
              className="flex items-center gap-[var(--tz-space-3)] px-[var(--tz-space-3)] py-[var(--tz-space-1)] rounded-[var(--tz-radius-default)] bg-[var(--tz-accent-2)] border border-[var(--tz-accent-5)]"
            >
              <span className="tz-text-xs font-[var(--tz-weight-semibold)] text-[var(--tz-accent-10)]">
                {selectedRows.length} kayıt seçildi
              </span>
              <div className="flex items-center gap-[var(--tz-space-2)]">
                {bulkActions.map((action) => (
                  <Button
                    key={action.label}
                    size="sm"
                    variant={action.variant ?? 'secondary'}
                    onClick={() => action.onAction(selectedRows)}
                  >
                    {action.label}
                  </Button>
                ))}
                <Button size="sm" variant="plain" onClick={() => setRowSelection({})}>
                  Seçimi Temizle
                </Button>
              </div>
            </div>
          ) : (
            <div />
          )}

          {showDensityToggle && (
            <div
              role="group"
              aria-label="Tablo yoğunluğu"
              className="inline-flex items-center rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] p-[var(--tz-space-0-5)]"
            >
              {(
                [
                  { id: 'compact', label: 'Sıkı' },
                  { id: 'normal', label: 'Normal' },
                  { id: 'comfortable', label: 'Geniş' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={density === d.id}
                  onClick={() => setDensity(d.id)}
                  className={cn(
                    'px-[var(--tz-space-2)] py-[var(--tz-space-1)] tz-text-xs rounded-[var(--tz-radius-sm)] cursor-pointer',
                    density === d.id
                      ? 'bg-[var(--tz-bg-surface-active)] font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]'
                      : 'text-[var(--tz-text-secondary)] hover:text-[var(--tz-text-primary)]',
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="overflow-x-auto border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)]">
        <table className="w-full border-collapse text-left tz-text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead
            className={cn(
              'bg-[var(--tz-bg-surface-subtle)] border-b border-[var(--tz-border-default)]',
              stickyHeader && 'sticky top-0 z-10',
            )}
          >
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={
                        sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'
                      }
                      className={cn(
                        'tz-text-xs font-[var(--tz-weight-semibold)] text-[var(--tz-text-secondary)] whitespace-nowrap',
                        DENSITY_PADDING[density],
                      )}
                    >
                      {header.isPlaceholder ? null : canSort && header.id !== '__select__' ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-[var(--tz-space-1)] hover:text-[var(--tz-text-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)] rounded-[var(--tz-radius-sm)]"
                        >
                          <span>
                            {flexRender(header.column.columnDef.header, header.getContext())}
                          </span>
                          {sorted === 'asc' ? (
                            <ArrowUp
                              className="w-[var(--tz-space-3)] h-[var(--tz-space-3)]"
                              strokeWidth={1.5}
                            />
                          ) : sorted === 'desc' ? (
                            <ArrowDown
                              className="w-[var(--tz-space-3)] h-[var(--tz-space-3)]"
                              strokeWidth={1.5}
                            />
                          ) : (
                            <ArrowUpDown
                              className="w-[var(--tz-space-3)] h-[var(--tz-space-3)] opacity-50"
                              strokeWidth={1.5}
                            />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-[var(--tz-border-subtle)]">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={cn(
                  'transition-colors duration-[var(--tz-duration-fast)] hover:bg-[var(--tz-bg-surface-hover)]',
                  row.getIsSelected() && 'bg-[var(--tz-accent-1)]',
                )}
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn(
                      'text-[var(--tz-text-primary)] tz-tabular-nums',
                      DENSITY_PADDING[density],
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. STAT CARD (Value, change percentage, sparkline)
   ========================================================================== */
export interface StatCardProps {
  label: string;
  value: string;
  changePercent: number;
  changePeriodLabel?: string;
  sparklineData?: number[];
  className?: string;
}

export function StatCard({
  label,
  value,
  changePercent,
  changePeriodLabel = 'geçen haftaya göre',
  sparklineData = [42, 48, 45, 56, 62, 59, 71],
  className,
}: StatCardProps): React.JSX.Element {
  const isPositive = changePercent >= 0;
  const min = Math.min(...sparklineData);
  const max = Math.max(...sparklineData);
  const range = Math.max(1, max - min);
  const points = sparklineData
    .map((val, idx) => {
      const x = (idx / Math.max(1, sparklineData.length - 1)) * 84;
      const y = 24 - ((val - min) / range) * 20;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-[var(--tz-space-3)] p-[var(--tz-space-4)]',
        'rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]',
        className,
      )}
    >
      <span className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-secondary)]">
        {label}
      </span>

      <div className="flex items-end justify-between gap-[var(--tz-space-3)]">
        <span className="tz-text-xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] font-[var(--tz-font-mono)] tz-tabular-nums">
          {value}
        </span>

        <svg
          width="88"
          height="28"
          viewBox="0 0 88 28"
          aria-hidden="true"
          className="shrink-0 overflow-visible"
        >
          <polyline
            fill="none"
            stroke="var(--tz-accent-8)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
        </svg>
      </div>

      <div className="flex items-center gap-[var(--tz-space-1)] tz-text-xs">
        <span
          className={cn(
            'inline-flex items-center gap-[var(--tz-space-0-5)] font-[var(--tz-weight-semibold)] font-[var(--tz-font-mono)] tz-tabular-nums',
            isPositive ? 'text-[var(--tz-success-text)]' : 'text-[var(--tz-critical-text)]',
          )}
        >
          {isPositive ? (
            <TrendingUp className="w-[var(--tz-space-3)] h-[var(--tz-space-3)]" strokeWidth={1.5} />
          ) : (
            <TrendingDown
              className="w-[var(--tz-space-3)] h-[var(--tz-space-3)]"
              strokeWidth={1.5}
            />
          )}
          {isPositive ? `+${changePercent}%` : `${changePercent}%`}
        </span>
        <span className="text-[var(--tz-text-muted)]">{changePeriodLabel}</span>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. CHART WRAPPERS (Line & Bar with Token Colors)
   ========================================================================== */
export interface ChartPoint {
  label: string;
  value: number;
}

export interface TokenChartProps {
  title: string;
  subtitle?: string;
  data: ChartPoint[];
  height?: number;
}

export function LineChartCard({
  title,
  subtitle,
  data,
  height = 240,
}: TokenChartProps): React.JSX.Element {
  return (
    <div className="p-[var(--tz-space-4)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]">
      <div className="mb-[var(--tz-space-4)]">
        <h2 className="tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
          {title}
        </h2>
        {subtitle && <p className="tz-text-xs text-[var(--tz-text-secondary)]">{subtitle}</p>}
      </div>
      <div style={{ width: '100%', height }} aria-label={title} role="img">
        <ResponsiveContainer width={560} height={height}>
          <RechartsLineChart data={data}>
            <CartesianGrid stroke="var(--tz-border-subtle)" strokeDasharray="3 3" />
            <XAxis dataKey="label" stroke="var(--tz-text-muted)" fontSize={12} tickLine={false} />
            <YAxis stroke="var(--tz-text-muted)" fontSize={12} tickLine={false} />
            <RechartsTooltip
              contentStyle={{
                backgroundColor: 'var(--tz-bg-surface-elevated)',
                borderColor: 'var(--tz-border-default)',
                color: 'var(--tz-text-primary)',
                borderRadius: 'var(--tz-radius-default)',
              }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="var(--tz-accent-9)"
              strokeWidth={2}
              dot={{ fill: 'var(--tz-accent-9)', r: 3 }}
            />
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function BarChartCard({
  title,
  subtitle,
  data,
  height = 240,
}: TokenChartProps): React.JSX.Element {
  return (
    <div className="p-[var(--tz-space-4)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]">
      <div className="mb-[var(--tz-space-4)]">
        <h2 className="tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
          {title}
        </h2>
        {subtitle && <p className="tz-text-xs text-[var(--tz-text-secondary)]">{subtitle}</p>}
      </div>
      <div style={{ width: '100%', height }} aria-label={title} role="img">
        <ResponsiveContainer width={560} height={height}>
          <RechartsBarChart data={data}>
            <CartesianGrid stroke="var(--tz-border-subtle)" strokeDasharray="3 3" />
            <XAxis dataKey="label" stroke="var(--tz-text-muted)" fontSize={12} tickLine={false} />
            <YAxis stroke="var(--tz-text-muted)" fontSize={12} tickLine={false} />
            <RechartsTooltip
              contentStyle={{
                backgroundColor: 'var(--tz-bg-surface-elevated)',
                borderColor: 'var(--tz-border-default)',
                color: 'var(--tz-text-primary)',
                borderRadius: 'var(--tz-radius-default)',
              }}
            />
            <Bar dataKey="value" fill="var(--tz-accent-8)" radius={[4, 4, 0, 0]} />
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. DESCRIPTION LIST
   ========================================================================== */
export interface DescriptionItem {
  term: string;
  details: React.ReactNode;
}

export interface DescriptionListProps {
  items: DescriptionItem[];
  columns?: 1 | 2;
  className?: string;
}

export function DescriptionList({
  items,
  columns = 2,
  className,
}: DescriptionListProps): React.JSX.Element {
  return (
    <dl
      className={cn(
        'grid gap-[var(--tz-space-4)] p-[var(--tz-space-4)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]',
        columns === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1',
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.term}
          className="flex flex-col gap-[var(--tz-space-1)] pb-[var(--tz-space-2)] border-b border-[var(--tz-border-subtle)] last:border-b-0"
        >
          <dt className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-muted)]">
            {item.term}
          </dt>
          <dd className="tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)] tz-tabular-nums">
            {item.details}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ==========================================================================
   5. TIMELINE (For order history)
   ========================================================================== */
export interface TimelineEvent {
  id: string;
  title: string;
  timestamp: string;
  description?: string;
  actor?: string;
  tone?: 'default' | 'accent' | 'success' | 'critical';
}

export interface TimelineProps {
  events: TimelineEvent[];
  ariaLabel?: string;
}

export function Timeline({
  events,
  ariaLabel = 'Sipariş geçmişi',
}: TimelineProps): React.JSX.Element {
  return (
    <ol
      aria-label={ariaLabel}
      className="relative border-l border-[var(--tz-border-default)] ml-[var(--tz-space-3)] space-y-[var(--tz-space-4)]"
    >
      {events.map((ev) => {
        const dotColor =
          ev.tone === 'success'
            ? 'bg-[var(--tz-success-solid)]'
            : ev.tone === 'critical'
              ? 'bg-[var(--tz-critical-solid)]'
              : ev.tone === 'accent'
                ? 'bg-[var(--tz-accent-9)]'
                : 'bg-[var(--tz-neutral-7)]';

        return (
          <li key={ev.id} className="ml-[var(--tz-space-4)]">
            <span
              aria-hidden="true"
              className={cn(
                'absolute -left-[5px] mt-[var(--tz-space-1)] w-[var(--tz-space-2)] h-[var(--tz-space-2)] rounded-[var(--tz-radius-pill)] ring-4 ring-[var(--tz-bg-surface)]',
                dotColor,
              )}
            />
            <div className="flex flex-wrap items-center justify-between gap-[var(--tz-space-2)]">
              <p className="tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
                {ev.title}
              </p>
              <time className="tz-text-xs font-[var(--tz-font-mono)] text-[var(--tz-text-muted)] tz-tabular-nums">
                {ev.timestamp}
              </time>
            </div>
            {ev.description && (
              <p className="tz-text-xs text-[var(--tz-text-secondary)] mt-[var(--tz-space-0-5)]">
                {ev.description}
              </p>
            )}
            {ev.actor && (
              <span className="tz-text-xs text-[var(--tz-text-muted)]">
                İşlemi yapan: {ev.actor}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
