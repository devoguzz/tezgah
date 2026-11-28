import React, { useId } from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '../../../utils/intl';

export interface SwitchProps {
  id?: string;
  label: string;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
}

export function Switch({
  id: providedId,
  label,
  description,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
}: SwitchProps): React.JSX.Element {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <div className="flex items-center justify-between gap-[var(--tz-space-3)]">
      <div className="flex flex-col">
        <label
          htmlFor={id}
          className="tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)] cursor-pointer"
        >
          {label}
        </label>
        {description && (
          <span className="tz-text-xs text-[var(--tz-text-muted)]">{description}</span>
        )}
      </div>

      <SwitchPrimitive.Root
        id={id}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className={cn(
          'w-[var(--tz-space-10)] h-[var(--tz-space-6)] rounded-[var(--tz-radius-pill)] p-[var(--tz-space-0-5)]',
          'bg-[var(--tz-neutral-6)] data-[state=checked]:bg-[var(--tz-accent-9)]',
          'transition-colors duration-[var(--tz-duration-fast)] relative inline-flex items-center shrink-0',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tz-border-focus)]',
          'disabled:opacity-50 cursor-pointer',
        )}
      >
        <SwitchPrimitive.Thumb
          className={cn(
            'block w-[var(--tz-space-5)] h-[var(--tz-space-5)] rounded-[var(--tz-radius-pill)] bg-[var(--tz-bg-surface)]',
            'transition-transform duration-[var(--tz-duration-fast)] translate-x-0 data-[state=checked]:translate-x-[var(--tz-space-4)]',
          )}
        />
      </SwitchPrimitive.Root>
    </div>
  );
}
