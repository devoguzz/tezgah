import React, { useState } from 'react';
import {
  useTable,
  tableFeatures,
  rowSortingFeature,
  rowSelectionFeature,
  createSortedRowModel,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_text,
  flexRender,
  type ColumnDef,
  type SortingState,
  type RowSelectionState,
  type RowData,
} from '@tanstack/react-table';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { Button } from '../../core/Button';
import { Skeleton } from '../../core/Skeleton';
import { Checkbox } from '../../form/Checkbox';
import { EmptyState } from '../../feedback/EmptyState';
import { ErrorState } from '../../feedback/ErrorState';

export const TEZGAH_TABLE_FEATURES = tableFeatures({
  rowSortingFeature,
  rowSelectionFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    text: sortFn_text,
  },
});

export type TezgahTableFeatures = typeof TEZGAH_TABLE_FEATURES;
export type ColumnAlignment = 'start' | 'end';
export type ColumnWrapMode = 'nowrap' | 'clamp';

export interface DataTableColumnExtras {
  align?: ColumnAlignment;
  cellWrap?: ColumnWrapMode;
}

export type DataTableColumnDef<TData extends RowData> = ColumnDef<
  TezgahTableFeatures,
  TData,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
> &
  DataTableColumnExtras;

export type TableDensity = 'compact' | 'normal' | 'comfortable';
export const DATATABLE_DENSITY_STORAGE_KEY = 'tezgah:datatable:density';

export interface BulkAction<TData> {
  label: string;
  variant?: 'secondary' | 'destructive';
  onAction: (selectedRows: TData[]) => void;
}

export interface DataTableProps<TData extends RowData> {
  data: TData[];
  columns: Array<DataTableColumnDef<TData>>;
  caption?: string;
  enableRowSelection?: boolean;
  bulkActions?: Array<BulkAction<TData>>;
  defaultDensity?: TableDensity;
  storageKey?: string;
  showDensityToggle?: boolean;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  stickyHeader?: boolean;
}

// Normal density ensures 40px (--tz-space-10) row height
const DENSITY_PADDING: Record<TableDensity, string> = {
  compact: 'px-[var(--tz-space-3)] py-[var(--tz-space-1)] min-h-[var(--tz-space-8)]',
  normal: 'px-[var(--tz-space-4)] py-[var(--tz-space-2)] min-h-[var(--tz-space-10)]',
  comfortable: 'px-[var(--tz-space-4)] py-[var(--tz-space-3)] min-h-[var(--tz-space-12)]',
};

function readInitialDensity(storageKey: string, fallback: TableDensity): TableDensity {
  if (typeof window === 'undefined') return fallback;
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === 'compact' || saved === 'normal' || saved === 'comfortable') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function getColumnExtras<TData extends RowData>(
  colDef: DataTableColumnDef<TData>,
): DataTableColumnExtras {
  const meta = (colDef.meta ?? {}) as DataTableColumnExtras;
  return {
    align: colDef.align ?? meta.align ?? 'start',
    cellWrap: colDef.cellWrap ?? meta.cellWrap,
  };
}

export function DataTable<TData extends RowData>({
  data,
  columns,
  caption = 'Veri tablosu',
  enableRowSelection = false,
  bulkActions = [],
  defaultDensity = 'normal',
  storageKey = DATATABLE_DENSITY_STORAGE_KEY,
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
  const [density, setDensityState] = useState<TableDensity>(() =>
    readInitialDensity(storageKey, defaultDensity),
  );

  const handleDensityChange = (next: TableDensity): void => {
    setDensityState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(storageKey, next);
      } catch {
        // ignore storage errors
      }
    }
  };

  const tableColumns = React.useMemo<Array<DataTableColumnDef<TData>>>(() => {
    if (!enableRowSelection) return columns;
    const selectionCol: DataTableColumnDef<TData> = {
      id: '__select__',
      header: ({ table }) => (
        <Checkbox
          hideLabel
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
          hideLabel
          label={`Satır ${row.index + 1} seç`}
          checked={row.getIsSelected()}
          onCheckedChange={(val) => row.toggleSelected(Boolean(val))}
        />
      ),
    };
    return [selectionCol, ...columns];
  }, [columns, enableRowSelection]);

  const table = useTable<TezgahTableFeatures, TData>({
    features: TEZGAH_TABLE_FEATURES,
    data,
    columns: tableColumns,
    state: {
      sorting,
      rowSelection,
    },
    enableRowSelection,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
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
                  onClick={() => handleDensityChange(d.id)}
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

      {/* Desktop & Tablet Table View (>= 768px) */}
      <div className="hidden md:block overflow-x-auto border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)]">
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
                  const isSelectCol = header.id === '__select__';
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  const colDef = header.column.columnDef as DataTableColumnDef<TData>;
                  const { align } = getColumnExtras(colDef);

                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={
                        sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'
                      }
                      className={cn(
                        'tz-text-xs font-[var(--tz-weight-semibold)] text-[var(--tz-text-secondary)] whitespace-nowrap',
                        isSelectCol
                          ? 'w-[var(--tz-space-10)] min-w-[var(--tz-space-10)] max-w-[var(--tz-space-10)] px-[var(--tz-space-3)] text-center'
                          : DENSITY_PADDING[density],
                        align === 'end' && 'text-right tz-tabular-nums',
                      )}
                    >
                      {header.isPlaceholder ? null : canSort && !isSelectCol ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn(
                            'inline-flex items-center gap-[var(--tz-space-1)] hover:text-[var(--tz-text-primary)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)] rounded-[var(--tz-radius-sm)]',
                            align === 'end' && 'ml-auto justify-end',
                          )}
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
                data-density={density}
                className={cn(
                  'transition-colors duration-[var(--tz-duration-fast)] hover:bg-[var(--tz-bg-surface-hover)]',
                  row.getIsSelected() && 'bg-[var(--tz-accent-1)]',
                )}
              >
                {row.getAllCells().map((cell) => {
                  const isSelectCol = cell.column.id === '__select__';
                  const colDef = cell.column.columnDef as DataTableColumnDef<TData>;
                  const { align, cellWrap } = getColumnExtras(colDef);
                  const content = flexRender(cell.column.columnDef.cell, cell.getContext());

                  return (
                    <td
                      key={cell.id}
                      className={cn(
                        'text-[var(--tz-text-primary)] tz-tabular-nums align-middle',
                        isSelectCol
                          ? 'w-[var(--tz-space-10)] min-w-[var(--tz-space-10)] max-w-[var(--tz-space-10)] px-[var(--tz-space-3)] text-center'
                          : DENSITY_PADDING[density],
                        align === 'end' && 'text-right',
                        cellWrap === 'nowrap' && 'whitespace-nowrap',
                      )}
                    >
                      {cellWrap === 'clamp' ? (
                        <div className="line-clamp-2 max-w-xs">{content}</div>
                      ) : (
                        content
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View (< 768px) */}
      <div
        role="list"
        aria-label={`${caption} mobil kart listesi`}
        className="flex flex-col gap-[var(--tz-space-3)] md:hidden"
      >
        {table.getRowModel().rows.map((row) => {
          const dataCells = row.getAllCells().filter((cell) => cell.column.id !== '__select__');
          const primaryCell = dataCells[0];
          const remainingCells = dataCells.slice(1);

          return (
            <div
              key={row.id}
              role="listitem"
              className={cn(
                'p-[var(--tz-space-4)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]',
                'flex flex-col gap-[var(--tz-space-3)]',
                row.getIsSelected() && 'border-[var(--tz-accent-8)] bg-[var(--tz-accent-1)]',
              )}
            >
              {primaryCell && (
                <div className="flex items-center justify-between gap-[var(--tz-space-2)] pb-[var(--tz-space-2)] border-b border-[var(--tz-border-subtle)]">
                  <div className="tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] tz-tabular-nums">
                    {flexRender(primaryCell.column.columnDef.cell, primaryCell.getContext())}
                  </div>
                  {typeof primaryCell.column.columnDef.header === 'string' && (
                    <span className="tz-text-xs text-[var(--tz-text-muted)]">
                      {primaryCell.column.columnDef.header}
                    </span>
                  )}
                </div>
              )}

              <dl className="grid grid-cols-2 gap-x-[var(--tz-space-3)] gap-y-[var(--tz-space-2)] tz-text-xs">
                {remainingCells.map((cell) => {
                  const headerLabel =
                    typeof cell.column.columnDef.header === 'string'
                      ? cell.column.columnDef.header
                      : cell.column.id;
                  const colDef = cell.column.columnDef as DataTableColumnDef<TData>;
                  const { align } = getColumnExtras(colDef);

                  return (
                    <div
                      key={cell.id}
                      className={cn(
                        'flex flex-col gap-[var(--tz-space-0-5)] min-w-0',
                        align === 'end' && 'items-end text-right',
                      )}
                    >
                      <dt className="text-[var(--tz-text-muted)] font-[var(--tz-weight-medium)]">
                        {headerLabel}
                      </dt>
                      <dd className="text-[var(--tz-text-primary)] tz-text-sm tz-tabular-nums break-words">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          );
        })}
      </div>
    </div>
  );
}
