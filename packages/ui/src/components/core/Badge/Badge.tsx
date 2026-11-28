import React from 'react';
import {
  Clock,
  CreditCard,
  PackageCheck,
  Truck,
  CircleCheck,
  CircleX,
  RotateCcw,
} from 'lucide-react';
import { cn } from '../../../utils/intl';
import type { OrderStatusType } from '../../../tokens';

export type BadgeTone =
  'neutral' | 'accent' | 'success' | 'warning' | 'critical' | 'info' | OrderStatusType;

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  dot?: boolean;
}

const BADGE_TONE_STYLES: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--tz-neutral-3)] text-[var(--tz-neutral-11)] border-[var(--tz-neutral-6)]',
  accent: 'bg-[var(--tz-accent-2)] text-[var(--tz-accent-10)] border-[var(--tz-accent-5)]',
  success:
    'bg-[var(--tz-success-subtle)] text-[var(--tz-success-text)] border-[var(--tz-success-border)]',
  warning:
    'bg-[var(--tz-warning-subtle)] text-[var(--tz-warning-text)] border-[var(--tz-warning-border)]',
  critical:
    'bg-[var(--tz-critical-subtle)] text-[var(--tz-critical-text)] border-[var(--tz-critical-border)]',
  info: 'bg-[var(--tz-info-subtle)] text-[var(--tz-info-text)] border-[var(--tz-info-border)]',
  pending:
    'bg-[var(--tz-order-pending-bg)] text-[var(--tz-order-pending-text)] border-[var(--tz-order-pending-border)]',
  paid: 'bg-[var(--tz-order-paid-bg)] text-[var(--tz-order-paid-text)] border-[var(--tz-order-paid-border)]',
  fulfilled:
    'bg-[var(--tz-order-fulfilled-bg)] text-[var(--tz-order-fulfilled-text)] border-[var(--tz-order-fulfilled-border)]',
  shipped:
    'bg-[var(--tz-order-shipped-bg)] text-[var(--tz-order-shipped-text)] border-[var(--tz-order-shipped-border)]',
  delivered:
    'bg-[var(--tz-order-delivered-bg)] text-[var(--tz-order-delivered-text)] border-[var(--tz-order-delivered-border)]',
  cancelled:
    'bg-[var(--tz-order-cancelled-bg)] text-[var(--tz-order-cancelled-text)] border-[var(--tz-order-cancelled-border)]',
  refunded:
    'bg-[var(--tz-order-refunded-bg)] text-[var(--tz-order-refunded-text)] border-[var(--tz-order-refunded-border)]',
};

const ORDER_STATUS_ICONS: Partial<
  Record<BadgeTone, React.ComponentType<{ className?: string; strokeWidth?: number }>>
> = {
  pending: Clock,
  paid: CreditCard,
  fulfilled: PackageCheck,
  shipped: Truck,
  delivered: CircleCheck,
  cancelled: CircleX,
  refunded: RotateCcw,
};

export function Badge({
  tone = 'neutral',
  dot = true,
  className,
  children,
  ...props
}: BadgeProps): React.JSX.Element {
  const StatusIcon = ORDER_STATUS_ICONS[tone];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-[var(--tz-space-1)] px-[var(--tz-space-2)] py-[var(--tz-space-0-5)]',
        'tz-text-xs font-[var(--tz-weight-medium)] rounded-[var(--tz-radius-default)] border whitespace-nowrap',
        BADGE_TONE_STYLES[tone],
        className,
      )}
      {...props}
    >
      {StatusIcon ? (
        <StatusIcon
          aria-hidden="true"
          strokeWidth={1.5}
          className="w-[var(--tz-space-3)] h-[var(--tz-space-3)] shrink-0"
        />
      ) : (
        dot && (
          <span
            aria-hidden="true"
            className="w-[var(--tz-space-1)] h-[var(--tz-space-1)] rounded-[var(--tz-radius-pill)] bg-current shrink-0"
          />
        )
      )}
      {children}
    </span>
  );
}
