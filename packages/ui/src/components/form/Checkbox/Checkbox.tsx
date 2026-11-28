import React, { useId } from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';
import { cn } from '../../../utils/intl';

export interface CheckboxProps {
  id?: string;
  label: string;
  hideLabel?: boolean;
  description?: string;
  checked?: boolean | 'indeterminate';
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean | 'indeterminate') => void;
  disabled?: boolean;
}

export function Checkbox({
  id: providedId,
  label,
  hideLabel = false,
  description,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
}: CheckboxProps): React.JSX.Element {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <div className={cn('inline-flex items-start', !hideLabel && 'gap-[var(--tz-space-2)]')}>
      <CheckboxPrimitive.Root
        id={id}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className={cn(
          !hideLabel && 'mt-[var(--tz-space-0-5)]',
          'w-[var(--tz-space-4)] h-[var(--tz-space-4)] shrink-0',
          'flex items-center justify-center rounded-[var(--tz-radius-sm)] border border-[var(--tz-border-strong)]',
          'bg-[var(--tz-bg-surface)] data-[state=checked]:bg-[var(--tz-accent-9)] data-[state=checked]:border-[var(--tz-accent-9)]',
          'data-[state=checked]:text-[var(--tz-text-on-accent)]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tz-border-focus)]',
          'disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer',
        )}
      >
        <CheckboxPrimitive.Indicator>
          <Check className="w-[var(--tz-space-3)] h-[var(--tz-space-3)]" strokeWidth={2} />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <div className={cn('flex flex-col', hideLabel && 'sr-only')}>
        <label
          htmlFor={id}
          className="tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)] cursor-pointer select-none"
        >
          {label}
        </label>
        {description && (
          <span className="tz-text-xs text-[var(--tz-text-muted)]">{description}</span>
        )}
      </div>
    </div>
  );
}
