import React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { Info, CheckCircle2, AlertTriangle, AlertOctagon, X, Inbox, RefreshCw } from 'lucide-react';
import { cn } from '../../utils/intl';
import { Button } from '../core';

/* ==========================================================================
   1. BANNER (info, success, warning, critical)
   ========================================================================== */
export type FeedbackTone = 'info' | 'success' | 'warning' | 'critical';

export interface BannerProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: FeedbackTone;
  title: string;
  description?: string;
  action?: React.ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
}

const BANNER_STYLES: Record<FeedbackTone, string> = {
  info: 'bg-[var(--tz-info-subtle)] text-[var(--tz-info-text)] border-[var(--tz-info-border)]',
  success:
    'bg-[var(--tz-success-subtle)] text-[var(--tz-success-text)] border-[var(--tz-success-border)]',
  warning:
    'bg-[var(--tz-warning-subtle)] text-[var(--tz-warning-text)] border-[var(--tz-warning-border)]',
  critical:
    'bg-[var(--tz-critical-subtle)] text-[var(--tz-critical-text)] border-[var(--tz-critical-border)]',
};

const BANNER_ICONS: Record<FeedbackTone, React.ReactNode> = {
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
        BANNER_STYLES[tone],
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-[var(--tz-space-3)]">
        <span aria-hidden="true" className="mt-[var(--tz-space-0-5)]">
          {BANNER_ICONS[tone]}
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

/* ==========================================================================
   2. TOAST (Radix Toast Primitive + Shadow level: --tz-shadow-toast)
   ========================================================================== */
export interface ToastProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  tone?: FeedbackTone;
  actionLabel?: string;
  onAction?: () => void;
  closeLabel?: string;
}

export function Toast({
  open,
  onOpenChange,
  title,
  description,
  tone = 'info',
  actionLabel,
  onAction,
  closeLabel = 'Kapat',
}: ToastProps): React.JSX.Element {
  return (
    <ToastPrimitive.Provider swipeDirection="right">
      <ToastPrimitive.Root
        open={open}
        onOpenChange={onOpenChange}
        className={cn(
          'flex items-start justify-between gap-[var(--tz-space-3)] p-[var(--tz-space-4)]',
          'rounded-[var(--tz-radius-default)] border bg-[var(--tz-bg-surface-elevated)]',
          'border-[var(--tz-border-default)] shadow-[var(--tz-shadow-toast)] text-[var(--tz-text-primary)]',
        )}
      >
        <div className="flex items-start gap-[var(--tz-space-3)]">
          <span
            aria-hidden="true"
            className={cn(
              'mt-[var(--tz-space-0-5)]',
              tone === 'success' && 'text-[var(--tz-success-text)]',
              tone === 'warning' && 'text-[var(--tz-warning-text)]',
              tone === 'critical' && 'text-[var(--tz-critical-text)]',
              tone === 'info' && 'text-[var(--tz-info-text)]',
            )}
          >
            {BANNER_ICONS[tone]}
          </span>
          <div className="flex flex-col gap-[var(--tz-space-1)]">
            <ToastPrimitive.Title className="tz-text-sm font-[var(--tz-weight-semibold)]">
              {title}
            </ToastPrimitive.Title>
            {description && (
              <ToastPrimitive.Description className="tz-text-xs text-[var(--tz-text-secondary)]">
                {description}
              </ToastPrimitive.Description>
            )}
          </div>
        </div>

        <div className="flex items-center gap-[var(--tz-space-2)]">
          {actionLabel && onAction && (
            <ToastPrimitive.Action asChild altText={actionLabel}>
              <Button variant="secondary" size="sm" onClick={onAction}>
                {actionLabel}
              </Button>
            </ToastPrimitive.Action>
          )}
          <ToastPrimitive.Close
            aria-label={closeLabel}
            className="p-[var(--tz-space-1)] text-[var(--tz-text-muted)] hover:text-[var(--tz-text-primary)] rounded-[var(--tz-radius-sm)] cursor-pointer"
          >
            <X className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />
          </ToastPrimitive.Close>
        </div>
      </ToastPrimitive.Root>
      <ToastPrimitive.Viewport className="fixed bottom-[var(--tz-space-4)] right-[var(--tz-space-4)] z-50 w-96 max-w-full flex flex-col gap-[var(--tz-space-2)] outline-none" />
    </ToastPrimitive.Provider>
  );
}

/* ==========================================================================
   3. EMPTY STATE (Icon + Title + Description + Action)
   ========================================================================== */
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

/* ==========================================================================
   4. ERROR STATE
   ========================================================================== */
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

/* ==========================================================================
   5. PROGRESS BAR
   ========================================================================== */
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
