import React from 'react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { cn } from '../../../utils/intl';

export interface ProgressBarProps {
  value: number;
  max?: number;
  label: string;
  showValue?: boolean;
  tone?: 'accent' | 'success' | 'warning' | 'critical';
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  showValue = true,
  tone = 'accent',
  className,
}: ProgressBarProps): React.JSX.Element {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));
  const fillClass =
    tone === 'success'
      ? 'bg-[var(--tz-success-solid)]'
      : tone === 'warning'
        ? 'bg-[var(--tz-warning-solid)]'
        : tone === 'critical'
          ? 'bg-[var(--tz-critical-solid)]'
          : 'bg-[var(--tz-accent-9)]';

  return (
    <div className={cn('flex flex-col gap-[var(--tz-space-1)] w-full', className)}>
      <div className="flex items-center justify-between tz-text-xs">
        <span className="font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)]">
          {label}
        </span>
        {showValue && (
          <span className="font-[var(--tz-font-mono)] tz-tabular-nums text-[var(--tz-text-secondary)]">
            %{percentage}
          </span>
        )}
      </div>
      <ProgressPrimitive.Root
        value={value}
        max={max}
        aria-label={label}
        className="relative overflow-hidden bg-[var(--tz-neutral-4)] rounded-[var(--tz-radius-pill)] w-full h-[var(--tz-space-2)]"
      >
        <ProgressPrimitive.Indicator
          style={{ width: `${percentage}%` }}
          className={cn(
            'h-full transition-all duration-[var(--tz-duration-normal)] ease-[var(--tz-ease-out)]',
            fillClass,
          )}
        />
      </ProgressPrimitive.Root>
    </div>
  );
}
