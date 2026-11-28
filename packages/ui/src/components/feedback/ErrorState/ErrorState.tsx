import React from 'react';
import { AlertOctagon, RefreshCw } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { Button } from '../../core/Button';

export interface ErrorStateProps {
  title: string;
  description: string;
  errorCode?: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title,
  description,
  errorCode,
  retryLabel = 'Tekrar Dene',
  onRetry,
  className,
}: ErrorStateProps): React.JSX.Element {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center text-center p-[var(--tz-space-8)]',
        'rounded-[var(--tz-radius-default)] border border-[var(--tz-critical-border)] bg-[var(--tz-critical-subtle)]',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="w-[var(--tz-space-10)] h-[var(--tz-space-10)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)] border border-[var(--tz-critical-border)] flex items-center justify-center text-[var(--tz-critical-text)] mb-[var(--tz-space-3)]"
      >
        <AlertOctagon className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />
      </div>
      <h2 className="tz-text-base font-[var(--tz-weight-semibold)] text-[var(--tz-critical-text)]">
        {title}
      </h2>
      <p className="tz-text-sm text-[var(--tz-critical-text)] max-w-md mt-[var(--tz-space-1)]">
        {description}
      </p>
      {errorCode && (
        <span className="mt-[var(--tz-space-2)] px-[var(--tz-space-2)] py-[var(--tz-space-0-5)] rounded-[var(--tz-radius-sm)] bg-[var(--tz-bg-surface)] text-[var(--tz-text-secondary)] font-[var(--tz-font-mono)] tz-text-xs border border-[var(--tz-border-default)]">
          Kod: {errorCode}
        </span>
      )}
      {onRetry && (
        <div className="mt-[var(--tz-space-4)]">
          <Button
            variant="secondary"
            size="md"
            onClick={onRetry}
            leftIcon={
              <RefreshCw
                className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                strokeWidth={1.5}
              />
            }
          >
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
