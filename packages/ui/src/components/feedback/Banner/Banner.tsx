import React from 'react';
import { Info, CheckCircle2, AlertTriangle, AlertOctagon, X } from 'lucide-react';
import { cn } from '../../../utils/intl';

export type FeedbackTone = 'info' | 'success' | 'warning' | 'critical';

export interface BannerProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: FeedbackTone;
  title: string;
  description?: string;
  action?: React.ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
}

export const FEEDBACK_STYLES: Record<FeedbackTone, string> = {
  info: 'bg-[var(--tz-info-subtle)] text-[var(--tz-info-text)] border-[var(--tz-info-border)]',
  success:
    'bg-[var(--tz-success-subtle)] text-[var(--tz-success-text)] border-[var(--tz-success-border)]',
  warning:
    'bg-[var(--tz-warning-subtle)] text-[var(--tz-warning-text)] border-[var(--tz-warning-border)]',
  critical:
    'bg-[var(--tz-critical-subtle)] text-[var(--tz-critical-text)] border-[var(--tz-critical-border)]',
};

export const FEEDBACK_ICONS: Record<FeedbackTone, React.ReactNode> = {
  info: <Info className="w-[var(--tz-space-5)] h-[var(--tz-space-5)] shrink-0" strokeWidth={1.5} />,
  success: (
    <CheckCircle2
      className="w-[var(--tz-space-5)] h-[var(--tz-space-5)] shrink-0"
      strokeWidth={1.5}
    />
  ),
  warning: (
    <AlertTriangle
      className="w-[var(--tz-space-5)] h-[var(--tz-space-5)] shrink-0"
      strokeWidth={1.5}
    />
  ),
  critical: (
    <AlertOctagon
      className="w-[var(--tz-space-5)] h-[var(--tz-space-5)] shrink-0"
      strokeWidth={1.5}
    />
  ),
};

export function Banner({
  tone = 'info',
  title,
  description,
  action,
  onDismiss,
  dismissLabel = 'Bildirimi kapat',
  className,
  ...props
}: BannerProps): React.JSX.Element {
  return (
    <div
      role={tone === 'critical' || tone === 'warning' ? 'alert' : 'status'}
      className={cn(
        'flex items-start justify-between gap-[var(--tz-space-3)] p-[var(--tz-space-4)]',
        'rounded-[var(--tz-radius-default)] border',
        FEEDBACK_STYLES[tone],
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-[var(--tz-space-3)]">
        <span aria-hidden="true" className="mt-[var(--tz-space-0-5)]">
          {FEEDBACK_ICONS[tone]}
        </span>
        <div className="flex flex-col gap-[var(--tz-space-1)]">
          <p className="tz-text-sm font-[var(--tz-weight-semibold)]">{title}</p>
          {description && <p className="tz-text-sm opacity-95">{description}</p>}
          {action && <div className="pt-[var(--tz-space-1)]">{action}</div>}
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel}
          className="p-[var(--tz-space-1)] rounded-[var(--tz-radius-sm)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}
