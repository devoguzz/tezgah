import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn, formatPercent, type SupportedLocale } from '../../../utils/intl';

export type TrendSentiment = 'positive-is-good' | 'negative-is-good' | 'neutral';

export interface StatCardProps {
  label: string;
  value: string;
  changePercent?: number;
  changeLabel?: string;
  trendSentiment?: TrendSentiment;
  locale?: SupportedLocale;
  icon?: React.ReactNode;
  className?: string;
}

export function StatCard({
  label,
  value,
  changePercent,
  changeLabel,
  trendSentiment = 'positive-is-good',
  locale = 'tr',
  icon,
  className,
}: StatCardProps): React.JSX.Element {
  const isPositive = changePercent !== undefined && changePercent > 0;
  const isNegative = changePercent !== undefined && changePercent < 0;

  let sentimentColorClass = 'text-[var(--tz-text-secondary)]';
  if (changePercent !== undefined && changePercent !== 0 && trendSentiment !== 'neutral') {
    const isGood =
      (isPositive && trendSentiment === 'positive-is-good') ||
      (isNegative && trendSentiment === 'negative-is-good');
    sentimentColorClass = isGood
      ? 'text-[var(--tz-success-text)]'
      : 'text-[var(--tz-critical-text)]';
  }

  return (
    <div
      className={cn(
        'p-[var(--tz-space-4)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]',
        'flex flex-col gap-[var(--tz-space-2)]',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-[var(--tz-space-2)]">
        <span className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-secondary)]">
          {label}
        </span>
        {icon && <span className="text-[var(--tz-text-muted)]">{icon}</span>}
      </div>
      <div className="tz-text-xl font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] tz-tabular-nums">
        {value}
      </div>
      {(changePercent !== undefined || changeLabel) && (
        <div className="flex items-center gap-[var(--tz-space-1-5)] tz-text-xs">
          {changePercent !== undefined && (
            <span
              className={cn(
                'inline-flex items-center gap-[var(--tz-space-0-5)] font-[var(--tz-weight-medium)] tz-tabular-nums',
                sentimentColorClass,
              )}
            >
              {isPositive && (
                <TrendingUp
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="w-[var(--tz-space-3)] h-[var(--tz-space-3)]"
                />
              )}
              {isNegative && (
                <TrendingDown
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="w-[var(--tz-space-3)] h-[var(--tz-space-3)]"
                />
              )}
              {formatPercent(changePercent, locale)}
            </span>
          )}
          {changeLabel && <span className="text-[var(--tz-text-muted)]">{changeLabel}</span>}
        </div>
      )}
    </div>
  );
}
