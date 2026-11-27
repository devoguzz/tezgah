import React from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { cn } from '../../../utils/intl';

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  delayDuration?: number;
}

export function Tooltip({ content, children, delayDuration = 0 }: TooltipProps): React.JSX.Element {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            sideOffset={5}
            className={cn(
              'z-50 px-[var(--tz-space-2)] py-[var(--tz-space-1)] rounded-[var(--tz-radius-sm)]',
              'bg-[var(--tz-neutral-12)] text-[var(--tz-neutral-1)] tz-text-xs font-[var(--tz-weight-medium)]',
              'shadow-[var(--tz-shadow-popover)] select-none',
            )}
          >
            {content}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
