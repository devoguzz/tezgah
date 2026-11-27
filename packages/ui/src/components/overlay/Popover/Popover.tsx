import React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cn } from '../../../utils/intl';

export interface PopoverProps {
  trigger: React.ReactNode;
  title?: string;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Popover({
  trigger,
  title,
  children,
  open,
  onOpenChange,
}: PopoverProps): React.JSX.Element {
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          sideOffset={6}
          align="start"
          className={cn(
            'z-50 w-72 p-[var(--tz-space-4)] rounded-[var(--tz-radius-default)]',
            'bg-[var(--tz-bg-surface-elevated)] border border-[var(--tz-border-default)]',
            'shadow-[var(--tz-shadow-popover)] text-[var(--tz-text-primary)] focus:outline-none',
          )}
        >
          {title && (
            <p className="tz-text-sm font-[var(--tz-weight-semibold)] mb-[var(--tz-space-2)]">
              {title}
            </p>
          )}
          <div className="tz-text-sm text-[var(--tz-text-secondary)]">{children}</div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
