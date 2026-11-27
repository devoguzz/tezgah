import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../../utils/intl';

export interface StatCardProps {
  label: string;
  value: string;
  changePercent: number;
  changePeriodLabel?: string;
  sparklineData?: number[];
  className?: string;
}

export function StatCard({
  label,
  value,
  changePercent,
  changePeriodLabel = 'geçen haftaya göre',
  sparklineData = [42, 48, 45, 56, 62, 59, 71],
  className,
}: StatCardProps): React.JSX.Element {
  const isPositive = changePercent >= 0;
  const min = Math.min(...sparklineData);
  const max = Math.max(...sparklineData);
  const range = Math.max(1, max - min);
  const points = sparklineData
    .map((val, idx) => {
      const x = (idx / Math.max(1, sparklineData.length - 1)) * 84;
      const y = 24 - ((val - min) / range) * 20;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-[var(--tz-space-3)] p-[var(--tz-space-4)]',
        'rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]',
        className,
      )}
    >
      <span className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-secondary)]">
        {label}
      </span>

      <div className="flex items-end justify-between gap-[var(--tz-space-3)]">
        <span className="tz-text-xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] font-[var(--tz-font-mono)] tz-tabular-nums">
          {value}
        </span>

        <svg
          width="88"
          height="28"
          viewBox="0 0 88 28"
          aria-hidden="true"
          className="shrink-0 overflow-visible"
        >
          <polyline
            fill="none"
            stroke="var(--tz-accent-8)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
        </svg>
      </div>

      <div className="flex items-center gap-[var(--tz-space-1)] tz-text-xs">
        <span
          className={cn(
            'inline-flex items-center gap-[var(--tz-space-0-5)] font-[var(--tz-weight-semibold)] font-[var(--tz-font-mono)] tz-tabular-nums',
            isPositive ? 'text-[var(--tz-success-text)]' : 'text-[var(--tz-critical-text)]',
          )}
        >
          {isPositive ? (
            <TrendingUp className="w-[var(--tz-space-3)] h-[var(--tz-space-3)]" strokeWidth={1.5} />
          ) : (
            <TrendingDown
              className="w-[var(--tz-space-3)] h-[var(--tz-space-3)]"
              strokeWidth={1.5}
            />
          )}
          {isPositive ? `+${changePercent}%` : `${changePercent}%`}
        </span>
        <span className="text-[var(--tz-text-muted)]">{changePeriodLabel}</span>
      </div>
    </div>
  );
}
