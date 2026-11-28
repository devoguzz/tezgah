import React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../../utils/intl';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  current?: boolean;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  ariaLabel?: string;
}

export function Breadcrumbs({
  items,
  ariaLabel = 'Sayfa konumu',
}: BreadcrumbsProps): React.JSX.Element {
  return (
    <nav aria-label={ariaLabel}>
      <ol className="flex flex-wrap items-center gap-[var(--tz-space-1)] tz-text-xs text-[var(--tz-text-secondary)]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1 || item.current;
          return (
            <li key={item.label} className="inline-flex items-center gap-[var(--tz-space-1)]">
              {idx > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="w-[var(--tz-space-3)] h-[var(--tz-space-3)] text-[var(--tz-text-muted)]"
                  strokeWidth={1.5}
                />
              )}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={cn(
                    isLast && 'font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)]',
                  )}
                >
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  onClick={item.onClick}
                  className="hover:text-[var(--tz-text-primary)] hover:underline rounded-[var(--tz-radius-sm)] focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]"
                >
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
