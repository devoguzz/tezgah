import React from 'react';
import { cn } from '../../../utils/intl';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  footer?: React.ReactNode;
  padding?: 'none' | 'normal';
}

export function Card({
  title,
  subtitle,
  headerAction,
  footer,
  padding = 'normal',
  children,
  className,
  ...props
}: CardProps): React.JSX.Element {
  return (
    <div
      className={cn(
        'rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]',
        'shadow-[var(--tz-shadow-none)]',
        className,
      )}
      {...props}
    >
      {(title || headerAction) && (
        <div className="flex items-center justify-between gap-[var(--tz-space-3)] px-[var(--tz-space-4)] py-[var(--tz-space-3)] border-b border-[var(--tz-border-subtle)]">
          <div>
            {title && (
              <h2 className="tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
                {title}
              </h2>
            )}
            {subtitle && <p className="tz-text-xs text-[var(--tz-text-secondary)]">{subtitle}</p>}
          </div>
          {headerAction}
        </div>
      )}

      <div className={cn(padding === 'normal' && 'p-[var(--tz-space-4)]')}>{children}</div>

      {footer && (
        <div className="px-[var(--tz-space-4)] py-[var(--tz-space-3)] border-t border-[var(--tz-border-subtle)] bg-[var(--tz-bg-surface-subtle)] rounded-b-[var(--tz-radius-default)]">
          {footer}
        </div>
      )}
    </div>
  );
}
