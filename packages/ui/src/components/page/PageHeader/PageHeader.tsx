import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { cn } from '../../../utils/intl';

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
