import React from 'react';
import { cn } from '../../../utils/intl';

export interface DescriptionItem {
  term: string;
  details: React.ReactNode;
}

export interface DescriptionListProps {
  items: DescriptionItem[];
  columns?: 1 | 2;
  variant?: 'bordered' | 'plain';
  className?: string;
}

export function DescriptionList({
  items,
  columns = 2,
  variant = 'bordered',
  className,
}: DescriptionListProps): React.JSX.Element {
  return (
    <dl
      className={cn(
        'grid gap-[var(--tz-space-3)]',
        variant === 'bordered' &&
          'p-[var(--tz-space-4)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]',
        columns === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1',
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.term}
          className={cn(
            'min-w-0 flex flex-col gap-[var(--tz-space-1)] pb-[var(--tz-space-3)] border-b border-[var(--tz-border-subtle)] last:border-b-0 last:pb-0',
            columns === 2 &&
              'sm:[&:nth-last-child(-n+2)]:border-b-0 sm:[&:nth-last-child(-n+2)]:pb-0',
          )}
        >
          <dt className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-muted)]">
            {item.term}
          </dt>
          <dd className="tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)] tz-tabular-nums break-words [overflow-wrap:anywhere]">
            {item.details}
          </dd>
        </div>
      ))}
    </dl>
  );
}
