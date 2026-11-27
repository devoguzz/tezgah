import React, { useId } from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { cn } from '../../../utils/intl';
import { FormField } from '../FormField';

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  label: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  helpText?: string;
  error?: string;
}

export function RadioGroup({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  helpText,
  error,
}: RadioGroupProps): React.JSX.Element {
  const baseId = useId();
  return (
    <FormField label={label} helpText={helpText} error={error}>
      {(controlProps) => (
        <RadioGroupPrimitive.Root
          aria-label={label}
          aria-describedby={controlProps['aria-describedby']}
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}
          className="flex flex-col gap-[var(--tz-space-2)] pt-[var(--tz-space-1)]"
        >
          {options.map((opt) => {
            const itemId = `${baseId}-${opt.value}`;
            return (
              <div key={opt.value} className="flex items-start gap-[var(--tz-space-2)]">
                <RadioGroupPrimitive.Item
                  id={itemId}
                  value={opt.value}
                  disabled={opt.disabled}
                  className={cn(
                    'mt-[var(--tz-space-0-5)] w-[var(--tz-space-4)] h-[var(--tz-space-4)] shrink-0',
                    'rounded-[var(--tz-radius-pill)] border border-[var(--tz-border-strong)] bg-[var(--tz-bg-surface)]',
                    'data-[state=checked]:border-[var(--tz-accent-9)] flex items-center justify-center',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tz-border-focus)]',
                    'disabled:opacity-50 cursor-pointer',
                  )}
                >
                  <RadioGroupPrimitive.Indicator className="w-[var(--tz-space-2)] h-[var(--tz-space-2)] rounded-[var(--tz-radius-pill)] bg-[var(--tz-accent-9)]" />
                </RadioGroupPrimitive.Item>
                <div className="flex flex-col">
                  <label
                    htmlFor={itemId}
                    className="tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)] cursor-pointer"
                  >
                    {opt.label}
                  </label>
                  {opt.description && (
                    <span className="tz-text-xs text-[var(--tz-text-muted)]">
                      {opt.description}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </RadioGroupPrimitive.Root>
      )}
    </FormField>
  );
}
