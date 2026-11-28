import React, { useState } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Check, ChevronDown, Search } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { FormField } from '../FormField';
import type { SelectOption } from '../Select';

export interface ComboboxProps {
  id?: string;
  label: string;
  options: SelectOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  helpText?: string;
  error?: string;
  disabled?: boolean;
}

export function Combobox({
  id,
  label,
  options,
  value,
  onValueChange,
  placeholder = 'Seçiniz...',
  searchPlaceholder = 'Ara...',
  emptyText = 'Sonuç bulunamadı.',
  helpText,
  error,
  disabled,
}: ComboboxProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [internalValue, setInternalValue] = useState(value ?? '');

  const currentValue = value !== undefined ? value : internalValue;
  const selectedOption = options.find((o) => o.value === currentValue);
  const filtered = options.filter((o) =>
    o.label.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr')),
  );

  const handleSelect = (val: string): void => {
    setInternalValue(val);
    onValueChange?.(val);
    setOpen(false);
    setQuery('');
  };

  return (
    <FormField id={id} label={label} helpText={helpText} error={error}>
      {(controlProps) => (
        <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
          <PopoverPrimitive.Trigger asChild>
            <button
              type="button"
              id={controlProps.id}
              role="combobox"
              aria-expanded={open}
              aria-label={label}
              aria-describedby={controlProps['aria-describedby']}
              aria-invalid={controlProps['aria-invalid']}
              disabled={disabled}
              className={cn(
                'inline-flex items-center justify-between w-full px-[var(--tz-space-3)] py-[var(--tz-space-2)]',
                'min-h-[var(--tz-space-10)] tz-text-sm text-[var(--tz-text-primary)] bg-[var(--tz-bg-surface)]',
                'rounded-[var(--tz-radius-default)] border transition-colors duration-[var(--tz-duration-fast)]',
                error ? 'border-[var(--tz-critical-border)]' : 'border-[var(--tz-border-strong)]',
                'focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]',
                'disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer',
              )}
            >
              <span className={cn(!selectedOption && 'text-[var(--tz-text-muted)]')}>
                {selectedOption ? selectedOption.label : placeholder}
              </span>
              <ChevronDown
                className="w-[var(--tz-space-4)] h-[var(--tz-space-4)] text-[var(--tz-text-muted)]"
                strokeWidth={1.5}
              />
            </button>
          </PopoverPrimitive.Trigger>

          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
              align="start"
              sideOffset={4}
              className={cn(
                'z-50 w-72 bg-[var(--tz-bg-surface-elevated)] border border-[var(--tz-border-default)]',
                'rounded-[var(--tz-radius-default)] shadow-[var(--tz-shadow-popover)] p-[var(--tz-space-2)]',
              )}
            >
              <div className="flex items-center gap-[var(--tz-space-2)] px-[var(--tz-space-2)] py-[var(--tz-space-1)] border-b border-[var(--tz-border-subtle)]">
                <Search
                  className="w-[var(--tz-space-4)] h-[var(--tz-space-4)] text-[var(--tz-text-muted)]"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="w-full tz-text-sm bg-transparent text-[var(--tz-text-primary)] focus:outline-none"
                />
              </div>

              <ul
                role="listbox"
                aria-label={label}
                className="max-h-56 overflow-y-auto pt-[var(--tz-space-1)] flex flex-col gap-[var(--tz-space-0-5)]"
              >
                {filtered.length === 0 ? (
                  <li className="px-[var(--tz-space-3)] py-[var(--tz-space-2)] tz-text-xs text-[var(--tz-text-muted)]">
                    {emptyText}
                  </li>
                ) : (
                  filtered.map((opt) => {
                    const isSelected = opt.value === currentValue;
                    return (
                      <li key={opt.value} role="presentation">
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          disabled={opt.disabled}
                          onClick={() => handleSelect(opt.value)}
                          className={cn(
                            'w-full flex items-center justify-between px-[var(--tz-space-3)] py-[var(--tz-space-2)]',
                            'tz-text-sm text-left rounded-[var(--tz-radius-sm)] cursor-pointer',
                            'hover:bg-[var(--tz-bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]',
                            isSelected &&
                              'bg-[var(--tz-accent-2)] text-[var(--tz-accent-10)] font-[var(--tz-weight-medium)]',
                          )}
                        >
                          <span>{opt.label}</span>
                          {isSelected && (
                            <Check
                              className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                              strokeWidth={1.5}
                            />
                          )}
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>
      )}
    </FormField>
  );
}
