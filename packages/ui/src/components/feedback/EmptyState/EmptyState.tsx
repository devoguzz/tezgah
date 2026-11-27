import React from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { Button } from '../../core/Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryAction?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryAction,
  className,
}: EmptyStateProps): React.JSX.Element {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-[var(--tz-space-10)]',
        'rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="w-[var(--tz-space-10)] h-[var(--tz-space-10)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface-subtle)] border border-[var(--tz-border-subtle)] flex items-center justify-center text-[var(--tz-text-secondary)] mb-[var(--tz-space-3)]"
      >
        {icon ?? (
          <Inbox className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />
        )}
      </div>
      <h2 className="tz-text-base font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
        {title}
      </h2>
      <p className="tz-text-sm text-[var(--tz-text-secondary)] max-w-md mt-[var(--tz-space-1)]">
        {description}
      </p>
      {(actionLabel || secondaryAction) && (
        <div className="flex items-center gap-[var(--tz-space-2)] mt-[var(--tz-space-4)]">
          {actionLabel && onAction && (
            <Button variant="primary" size="md" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
