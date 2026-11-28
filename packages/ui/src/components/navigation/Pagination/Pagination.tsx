import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../../core/Button';

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  prevLabel?: string;
  nextLabel?: string;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  totalItems,
  prevLabel = 'Önceki',
  nextLabel = 'Sonraki',
}: PaginationProps): React.JSX.Element {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Sayfalama"
      className="flex flex-wrap items-center justify-between gap-[var(--tz-space-3)] py-[var(--tz-space-2)]"
    >
      <div className="tz-text-xs text-[var(--tz-text-secondary)] font-[var(--tz-font-mono)] tz-tabular-nums">
        Sayfa {page} / {totalPages}
        {totalItems !== undefined ? ` (Toplam ${totalItems})` : ''}
      </div>

      <div className="flex items-center gap-[var(--tz-space-1)]">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          leftIcon={
            <ChevronLeft
              className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
              strokeWidth={1.5}
            />
          }
        >
          {prevLabel}
        </Button>

        {pages.map((p) => (
          <Button
            key={p}
            variant={p === page ? 'primary' : 'plain'}
            size="sm"
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPageChange(p)}
            className="font-[var(--tz-font-mono)] tz-tabular-nums min-w-[var(--tz-space-8)]"
          >
            {p}
          </Button>
        ))}

        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          rightIcon={
            <ChevronRight
              className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
              strokeWidth={1.5}
            />
          }
        >
          {nextLabel}
        </Button>
      </div>
    </nav>
  );
}
