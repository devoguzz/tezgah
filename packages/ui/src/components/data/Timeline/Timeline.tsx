import React from 'react';
import { cn } from '../../../utils/intl';

export interface TimelineEvent {
  id: string;
  title: string;
  timestamp: string;
  description?: string;
  actor?: string;
  tone?: 'default' | 'accent' | 'success' | 'critical';
}

export interface TimelineProps {
  events: TimelineEvent[];
  ariaLabel?: string;
}

export function Timeline({
  events,
  ariaLabel = 'Sipariş geçmişi',
}: TimelineProps): React.JSX.Element {
  return (
    <ol
      aria-label={ariaLabel}
      className="relative border-l border-[var(--tz-border-default)] ml-[var(--tz-space-3)] space-y-[var(--tz-space-4)]"
    >
      {events.map((ev) => {
        const dotColor =
          ev.tone === 'success'
            ? 'bg-[var(--tz-success-solid)]'
            : ev.tone === 'critical'
              ? 'bg-[var(--tz-critical-solid)]'
              : ev.tone === 'accent'
                ? 'bg-[var(--tz-accent-9)]'
                : 'bg-[var(--tz-neutral-7)]';

        return (
          <li key={ev.id} className="ml-[var(--tz-space-4)]">
            <span
              aria-hidden="true"
              className={cn(
                'absolute -left-[5px] mt-[var(--tz-space-1)] w-[var(--tz-space-2)] h-[var(--tz-space-2)] rounded-[var(--tz-radius-pill)] ring-4 ring-[var(--tz-bg-surface)]',
                dotColor,
              )}
            />
            <div className="flex flex-wrap items-center justify-between gap-[var(--tz-space-2)]">
              <p className="tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
                {ev.title}
              </p>
              <time className="tz-text-xs font-[var(--tz-font-mono)] text-[var(--tz-text-muted)] tz-tabular-nums">
                {ev.timestamp}
              </time>
            </div>
            {ev.description && (
              <p className="tz-text-xs text-[var(--tz-text-secondary)] mt-[var(--tz-space-0-5)]">
                {ev.description}
              </p>
            )}
            {ev.actor && (
              <span className="tz-text-xs text-[var(--tz-text-muted)]">
                İşlemi yapan: {ev.actor}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
