import React from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { cn } from '../../../utils/intl';
import { Kbd } from '../../core/Kbd';

export interface DropdownMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  destructive?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface DropdownMenuProps {
  trigger: React.ReactNode;
  items: DropdownMenuItem[];
  label?: string;
}

export function DropdownMenu({ trigger, items, label }: DropdownMenuProps): React.JSX.Element {
  return (
    <DropdownMenuPrimitive.Root>
      <DropdownMenuPrimitive.Trigger asChild>{trigger}</DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          sideOffset={6}
          align="end"
          className={cn(
            'z-50 min-w-48 p-[var(--tz-space-1)] rounded-[var(--tz-radius-default)]',
            'bg-[var(--tz-bg-surface-elevated)] border border-[var(--tz-border-default)]',
            'shadow-[var(--tz-shadow-popover)] text-[var(--tz-text-primary)]',
          )}
        >
          {label && (
            <DropdownMenuPrimitive.Label className="px-[var(--tz-space-3)] py-[var(--tz-space-1)] tz-text-xs font-[var(--tz-weight-semibold)] text-[var(--tz-text-muted)]">
              {label}
            </DropdownMenuPrimitive.Label>
          )}
          {items.map((item) => (
            <DropdownMenuPrimitive.Item
              key={item.id}
              disabled={item.disabled}
              onSelect={item.onSelect}
              className={cn(
                'flex items-center justify-between gap-[var(--tz-space-4)] px-[var(--tz-space-3)] py-[var(--tz-space-2)]',
                'tz-text-sm rounded-[var(--tz-radius-sm)] select-none cursor-pointer focus:outline-none',
                'data-[highlighted]:bg-[var(--tz-bg-surface-hover)]',
                item.destructive
                  ? 'text-[var(--tz-critical-text)]'
                  : 'text-[var(--tz-text-primary)]',
                'data-[disabled]:opacity-50 data-[disabled]:pointer-events-none',
              )}
            >
              <span>{item.label}</span>
              {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
            </DropdownMenuPrimitive.Item>
          ))}
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
}
