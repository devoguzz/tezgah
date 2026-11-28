import React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import { X } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { Button } from '../../core/Button';
import { FEEDBACK_ICONS, type FeedbackTone } from '../Banner';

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
            {FEEDBACK_ICONS[tone]}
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
