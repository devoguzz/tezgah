import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../../utils/intl';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeLabel?: string;
}

export function Dialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  closeLabel = 'Pencereyi kapat',
}: DialogProps): React.JSX.Element {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--tz-bg-overlay)]" />
        <DialogPrimitive.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2',
            'bg-[var(--tz-bg-surface-elevated)] border border-[var(--tz-border-default)]',
            'rounded-[var(--tz-radius-lg)] shadow-[var(--tz-shadow-dialog)] p-[var(--tz-space-6)]',
            'focus:outline-none',
          )}
        >
          <div className="flex items-start justify-between gap-[var(--tz-space-3)] pb-[var(--tz-space-4)] border-b border-[var(--tz-border-subtle)]">
            <div className="flex flex-col gap-[var(--tz-space-1)]">
              <DialogPrimitive.Title className="tz-text-lg font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="tz-text-sm text-[var(--tz-text-secondary)]">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close
              aria-label={closeLabel}
              className="p-[var(--tz-space-1)] text-[var(--tz-text-muted)] hover:text-[var(--tz-text-primary)] rounded-[var(--tz-radius-sm)] cursor-pointer"
            >
              <X className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />
            </DialogPrimitive.Close>
          </div>

          <div className="py-[var(--tz-space-4)] text-[var(--tz-text-primary)] tz-text-sm">
            {children}
          </div>

          {footer && (
            <div className="flex items-center justify-end gap-[var(--tz-space-2)] pt-[var(--tz-space-4)] border-t border-[var(--tz-border-subtle)]">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
