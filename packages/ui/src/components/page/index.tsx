import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { cn } from '../../utils/intl';

/* ==========================================================================
   1. PAGE HEADER (Title, description, primary/secondary actions, back link)
   ========================================================================== */
export interface PageHeaderProps {
  title: string;
  description?: string;
  backLabel?: string;
  backHref?: string;
  onBack?: () => void;
  badge?: React.ReactNode;
  primaryAction?: React.ReactNode;
  secondaryActions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  backLabel,
  backHref,
  onBack,
  badge,
  primaryAction,
  secondaryActions,
  className,
}: PageHeaderProps): React.JSX.Element {
  return (
    <div
      className={cn(
        'flex flex-col gap-[var(--tz-space-2)] pb-[var(--tz-space-6)] border-b border-[var(--tz-border-default)]',
        className,
      )}
    >
      {(backLabel || onBack) && (
        <div>
          {backHref ? (
            <a
              href={backHref}
              className="inline-flex items-center gap-[var(--tz-space-1)] tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-secondary)] hover:text-[var(--tz-text-primary)] rounded-[var(--tz-radius-sm)] focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]"
            >
              <ArrowLeft
                className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                strokeWidth={1.5}
              />
              <span>{backLabel ?? 'Geri'}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-[var(--tz-space-1)] tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-secondary)] hover:text-[var(--tz-text-primary)] rounded-[var(--tz-radius-sm)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]"
            >
              <ArrowLeft
                className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                strokeWidth={1.5}
              />
              <span>{backLabel ?? 'Geri'}</span>
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-[var(--tz-space-4)]">
        <div className="flex flex-col gap-[var(--tz-space-1)]">
          <div className="flex items-center gap-[var(--tz-space-3)]">
            <h1 className="tz-text-xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
              {title}
            </h1>
            {badge}
          </div>
          {description && (
            <p className="tz-text-sm text-[var(--tz-text-secondary)] max-w-2xl">{description}</p>
          )}
        </div>

        {(secondaryActions || primaryAction) && (
          <div className="flex items-center gap-[var(--tz-space-2)]">
            {secondaryActions}
            {primaryAction}
          </div>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   2. SECTION (Semantic grouping without unnecessary card borders)
   ========================================================================== */
export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function Section({
  title,
  description,
  action,
  children,
  className,
  ...props
}: SectionProps): React.JSX.Element {
  return (
    <section className={cn('flex flex-col gap-[var(--tz-space-4)]', className)} {...props}>
      <div className="flex items-start justify-between gap-[var(--tz-space-4)]">
        <div>
          <h2 className="tz-text-base font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
            {title}
          </h2>
          {description && (
            <p className="tz-text-xs text-[var(--tz-text-secondary)] mt-[var(--tz-space-0-5)]">
              {description}
            </p>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div>{children}</div>
    </section>
  );
}

/* ==========================================================================
   3. CARD (Strictly shadowless, bordered container for distinct grouped units)
   ========================================================================== */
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
