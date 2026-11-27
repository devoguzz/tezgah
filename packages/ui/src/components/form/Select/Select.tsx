import React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { FormField } from '../FormField';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  id?: string;
  label: string;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  helpText?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}

export function Select({
  id,
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = 'Seçiniz...',
  helpText,
  error,
  disabled,
  required,
}: SelectProps): React.JSX.Element {
  return (
    <FormField id={id} label={label} helpText={helpText} error={error} required={required}>
      {(controlProps) => (
        <SelectPrimitive.Root
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}
          disabled={disabled}
          required={required}
        >
          <SelectPrimitive.Trigger
            id={controlProps.id}
            aria-label={label}
            aria-describedby={controlProps['aria-describedby']}
            aria-invalid={controlProps['aria-invalid']}
            className={cn(
              'inline-flex items-center justify-between w-full px-[var(--tz-space-3)] py-[var(--tz-space-2)]',
              'min-h-[var(--tz-space-10)] tz-text-sm text-[var(--tz-text-primary)] bg-[var(--tz-bg-surface)]',
              'rounded-[var(--tz-radius-default)] border transition-colors duration-[var(--tz-duration-fast)]',
              error ? 'border-[var(--tz-critical-border)]' : 'border-[var(--tz-border-strong)]',
              'focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]',
              'disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer',
            )}
          >
            <SelectPrimitive.Value placeholder={placeholder} />
            <SelectPrimitive.Icon className="text-[var(--tz-text-muted)]">
              <ChevronDown
                className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                strokeWidth={1.5}
              />
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>

          <SelectPrimitive.Portal>
            <SelectPrimitive.Content
              position="popper"
              sideOffset={4}
              className={cn(
                'z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden',
                'bg-[var(--tz-bg-surface-elevated)] border border-[var(--tz-border-default)]',
                'rounded-[var(--tz-radius-default)] shadow-[var(--tz-shadow-popover)]',
              )}
            >
              <SelectPrimitive.Viewport className="p-[var(--tz-space-1)]">
                {options.map((opt) => (
                  <SelectPrimitive.Item
                    key={opt.value}
                    value={opt.value}
                    disabled={opt.disabled}
                    className={cn(
                      'relative flex items-center justify-between px-[var(--tz-space-3)] py-[var(--tz-space-2)]',
                      'tz-text-sm text-[var(--tz-text-primary)] rounded-[var(--tz-radius-sm)] select-none cursor-pointer',
                      'data-[highlighted]:bg-[var(--tz-bg-surface-hover)] focus:outline-none',
                      'data-[disabled]:opacity-50 data-[disabled]:pointer-events-none',
                    )}
                  >
                    <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator className="text-[var(--tz-accent-9)]">
                      <Check
                        className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                        strokeWidth={1.5}
                      />
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.Viewport>
            </SelectPrimitive.Content>
          </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
      )}
    </FormField>
  );
}
