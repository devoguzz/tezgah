import React, { useId, useState } from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Check, ChevronDown, Search, Upload, X, AlertCircle, Calendar } from 'lucide-react';
import { cn, formatCurrency, type SupportedCurrency, type SupportedLocale } from '../../utils/intl';

/* ==========================================================================
   0. FORM FIELD PATTERN (Label + Control + Help Text + Error Message)
   ========================================================================== */
export interface FormFieldProps {
  id?: string;
  label: string;
  helpText?: string;
  error?: string;
  required?: boolean;
  children: (controlProps: {
    id: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
  }) => React.ReactNode;
  className?: string;
}

export function FormField({
  id: providedId,
  label,
  helpText,
  error,
  required,
  children,
  className,
}: FormFieldProps): React.JSX.Element {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const helpId = helpText ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, helpId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-[var(--tz-space-1)]', className)}>
      <label
        htmlFor={id}
        className="tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)] flex items-center gap-[var(--tz-space-1)]"
      >
        <span>{label}</span>
        {required && (
          <span aria-hidden="true" className="text-[var(--tz-critical-text)]">
            *
          </span>
        )}
      </label>

      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': Boolean(error) || undefined,
      })}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="tz-text-xs text-[var(--tz-critical-text)] flex items-center gap-[var(--tz-space-1)]"
        >
          <AlertCircle
            className="w-[var(--tz-space-4)] h-[var(--tz-space-4)] shrink-0"
            strokeWidth={1.5}
          />
          <span>{error}</span>
        </p>
      )}

      {helpText && !error && (
        <p id={helpId} className="tz-text-xs text-[var(--tz-text-muted)]">
          {helpText}
        </p>
      )}
    </div>
  );
}

/* ==========================================================================
   1. TEXT FIELD
   ========================================================================== */
export interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helpText?: string;
  error?: string;
  prefixNode?: React.ReactNode;
  suffixNode?: React.ReactNode;
}

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  (
    { label, helpText, error, required, prefixNode, suffixNode, id, className, disabled, ...props },
    ref,
  ) => {
    return (
      <FormField id={id} label={label} helpText={helpText} error={error} required={required}>
        {(controlProps) => (
          <div
            className={cn(
              'flex items-center rounded-[var(--tz-radius-default)] border bg-[var(--tz-bg-surface)]',
              'transition-colors duration-[var(--tz-duration-fast)]',
              error
                ? 'border-[var(--tz-critical-border)] focus-within:outline-2 focus-within:outline-[var(--tz-critical-text)]'
                : 'border-[var(--tz-border-strong)] focus-within:outline-2 focus-within:outline-[var(--tz-border-focus)]',
              disabled && 'opacity-60 bg-[var(--tz-bg-surface-subtle)] cursor-not-allowed',
            )}
          >
            {prefixNode && (
              <span className="pl-[var(--tz-space-3)] text-[var(--tz-text-muted)] tz-text-sm select-none">
                {prefixNode}
              </span>
            )}
            <input
              ref={ref}
              disabled={disabled}
              required={required}
              className={cn(
                'w-full px-[var(--tz-space-3)] py-[var(--tz-space-2)] tz-text-sm text-[var(--tz-text-primary)]',
                'bg-transparent placeholder:text-[var(--tz-text-muted)] focus:outline-none disabled:cursor-not-allowed',
                className,
              )}
              {...controlProps}
              {...props}
            />
            {suffixNode && (
              <span className="pr-[var(--tz-space-3)] text-[var(--tz-text-muted)] tz-text-sm">
                {suffixNode}
              </span>
            )}
          </div>
        )}
      </FormField>
    );
  },
);
TextField.displayName = 'TextField';

/* ==========================================================================
   2. TEXTAREA
   ========================================================================== */
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  helpText?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, helpText, error, required, id, className, disabled, rows = 4, ...props }, ref) => {
    return (
      <FormField id={id} label={label} helpText={helpText} error={error} required={required}>
        {(controlProps) => (
          <textarea
            ref={ref}
            rows={rows}
            disabled={disabled}
            required={required}
            className={cn(
              'w-full px-[var(--tz-space-3)] py-[var(--tz-space-2)] tz-text-sm text-[var(--tz-text-primary)]',
              'rounded-[var(--tz-radius-default)] border bg-[var(--tz-bg-surface)]',
              'placeholder:text-[var(--tz-text-muted)] transition-colors duration-[var(--tz-duration-fast)]',
              error
                ? 'border-[var(--tz-critical-border)] focus-visible:outline-2 focus-visible:outline-[var(--tz-critical-text)]'
                : 'border-[var(--tz-border-strong)] focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]',
              disabled && 'opacity-60 bg-[var(--tz-bg-surface-subtle)] cursor-not-allowed',
              className,
            )}
            {...controlProps}
            {...props}
          />
        )}
      </FormField>
    );
  },
);
Textarea.displayName = 'Textarea';

/* ==========================================================================
   3. SELECT (Radix Select Primitive)
   ========================================================================== */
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

/* ==========================================================================
   4. COMBOBOX (Searchable Select with Keyboard Support)
   ========================================================================== */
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

/* ==========================================================================
   5. CHECKBOX
   ========================================================================== */
export interface CheckboxProps {
  id?: string;
  label: string;
  description?: string;
  checked?: boolean | 'indeterminate';
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean | 'indeterminate') => void;
  disabled?: boolean;
}

export function Checkbox({
  id: providedId,
  label,
  description,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
}: CheckboxProps): React.JSX.Element {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <div className="flex items-start gap-[var(--tz-space-2)]">
      <CheckboxPrimitive.Root
        id={id}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className={cn(
          'mt-[var(--tz-space-0-5)] w-[var(--tz-space-4)] h-[var(--tz-space-4)] shrink-0',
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
      <div className="flex flex-col">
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

/* ==========================================================================
   6. RADIO GROUP
   ========================================================================== */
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

/* ==========================================================================
   7. SWITCH
   ========================================================================== */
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

/* ==========================================================================
   8. NUMBER FIELD (Currency-aware with Intl preview)
   ========================================================================== */
export interface NumberFieldProps {
  id?: string;
  label: string;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  currency?: SupportedCurrency;
  locale?: SupportedLocale;
  min?: number;
  max?: number;
  step?: number;
  helpText?: string;
  error?: string;
  disabled?: boolean;
}

export function NumberField({
  id,
  label,
  value,
  defaultValue = 0,
  onChange,
  currency,
  locale = 'tr',
  min,
  max,
  step = 1,
  helpText,
  error,
  disabled,
}: NumberFieldProps): React.JSX.Element {
  const [internalVal, setInternalVal] = useState<number>(value ?? defaultValue);
  const currentVal = value !== undefined ? value : internalVal;

  const updateValue = (next: number): void => {
    const clamped =
      min !== undefined && next < min ? min : max !== undefined && next > max ? max : next;
    setInternalVal(clamped);
    onChange?.(clamped);
  };

  const formattedHint = currency ? formatCurrency(currentVal, currency, locale) : undefined;

  return (
    <FormField
      id={id}
      label={label}
      helpText={formattedHint ? `${helpText ? `${helpText} · ` : ''}${formattedHint}` : helpText}
      error={error}
    >
      {(controlProps) => (
        <div
          className={cn(
            'flex items-center rounded-[var(--tz-radius-default)] border bg-[var(--tz-bg-surface)]',
            error ? 'border-[var(--tz-critical-border)]' : 'border-[var(--tz-border-strong)]',
            'focus-within:outline-2 focus-within:outline-[var(--tz-border-focus)]',
          )}
        >
          {currency && (
            <span className="px-[var(--tz-space-3)] tz-text-xs font-[var(--tz-font-mono)] font-[var(--tz-weight-semibold)] text-[var(--tz-text-secondary)] border-r border-[var(--tz-border-subtle)]">
              {currency}
            </span>
          )}
          <input
            type="number"
            value={currentVal}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            onChange={(e) => updateValue(Number(e.target.value))}
            className="w-full px-[var(--tz-space-3)] py-[var(--tz-space-2)] tz-text-sm font-[var(--tz-font-mono)] tz-tabular-nums text-[var(--tz-text-primary)] bg-transparent focus:outline-none"
            {...controlProps}
          />
          <div className="flex items-center border-l border-[var(--tz-border-subtle)]">
            <button
              type="button"
              disabled={disabled}
              aria-label="Azalt"
              onClick={() => updateValue(Number((currentVal - step).toFixed(2)))}
              className="px-[var(--tz-space-2)] py-[var(--tz-space-2)] tz-text-sm text-[var(--tz-text-secondary)] hover:bg-[var(--tz-bg-surface-hover)] cursor-pointer"
            >
              −
            </button>
            <button
              type="button"
              disabled={disabled}
              aria-label="Artır"
              onClick={() => updateValue(Number((currentVal + step).toFixed(2)))}
              className="px-[var(--tz-space-2)] py-[var(--tz-space-2)] tz-text-sm text-[var(--tz-text-secondary)] hover:bg-[var(--tz-bg-surface-hover)] cursor-pointer"
            >
              +
            </button>
          </div>
        </div>
      )}
    </FormField>
  );
}

/* ==========================================================================
   9. DATE PICKER (Intl formatted date display + keyboard accessible calendar input)
   ========================================================================== */
export interface DatePickerProps {
  id?: string;
  label: string;
  value?: string;
  defaultValue?: string;
  onChange?: (isoDate: string) => void;
  helpText?: string;
  error?: string;
  disabled?: boolean;
}

export function DatePicker({
  id,
  label,
  value,
  defaultValue = '2026-11-27',
  onChange,
  helpText,
  error,
  disabled,
}: DatePickerProps): React.JSX.Element {
  const [internalDate, setInternalDate] = useState(value ?? defaultValue);
  const currentDate = value !== undefined ? value : internalDate;

  const handleDateChange = (next: string): void => {
    setInternalDate(next);
    onChange?.(next);
  };

  return (
    <FormField id={id} label={label} helpText={helpText} error={error}>
      {(controlProps) => (
        <div
          className={cn(
            'relative flex items-center rounded-[var(--tz-radius-default)] border bg-[var(--tz-bg-surface)]',
            error ? 'border-[var(--tz-critical-border)]' : 'border-[var(--tz-border-strong)]',
            'focus-within:outline-2 focus-within:outline-[var(--tz-border-focus)]',
          )}
        >
          <Calendar
            className="ml-[var(--tz-space-3)] w-[var(--tz-space-4)] h-[var(--tz-space-4)] text-[var(--tz-text-muted)] shrink-0"
            strokeWidth={1.5}
          />
          <input
            type="date"
            value={currentDate}
            disabled={disabled}
            onChange={(e) => handleDateChange(e.target.value)}
            className="w-full px-[var(--tz-space-3)] py-[var(--tz-space-2)] tz-text-sm font-[var(--tz-font-mono)] text-[var(--tz-text-primary)] bg-transparent focus:outline-none"
            {...controlProps}
          />
        </div>
      )}
    </FormField>
  );
}

/* ==========================================================================
   10. FILE UPLOAD (Drag & Drop + Product Image Preview)
   ========================================================================== */
export interface UploadedPreviewFile {
  name: string;
  sizeBytes: number;
  previewUrl?: string;
}

export interface FileUploadProps {
  id?: string;
  label: string;
  helpText?: string;
  error?: string;
  accept?: string;
  defaultFiles?: UploadedPreviewFile[];
  onFilesChange?: (files: UploadedPreviewFile[]) => void;
}

export function FileUpload({
  id,
  label,
  helpText = 'PNG, JPG veya WEBP (Maks. 5MB)',
  error,
  accept = 'image/*',
  defaultFiles = [],
  onFilesChange,
}: FileUploadProps): React.JSX.Element {
  const [files, setFiles] = useState<UploadedPreviewFile[]>(defaultFiles);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileList = (fileList: FileList | null): void => {
    if (!fileList || fileList.length === 0) return;
    const mapped: UploadedPreviewFile[] = Array.from(fileList).map((f) => ({
      name: f.name,
      sizeBytes: f.size,
      previewUrl:
        typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(f)
          : undefined,
    }));
    const next = [...files, ...mapped];
    setFiles(next);
    onFilesChange?.(next);
  };

  const removeFile = (name: string): void => {
    const next = files.filter((f) => f.name !== name);
    setFiles(next);
    onFilesChange?.(next);
  };

  return (
    <FormField id={id} label={label} helpText={helpText} error={error}>
      {(controlProps) => (
        <div className="flex flex-col gap-[var(--tz-space-3)]">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFileList(e.dataTransfer.files);
            }}
            className={cn(
              'flex flex-col items-center justify-center p-[var(--tz-space-6)] border border-dashed rounded-[var(--tz-radius-default)]',
              'transition-colors duration-[var(--tz-duration-fast)] text-center',
              isDragging
                ? 'border-[var(--tz-accent-8)] bg-[var(--tz-accent-1)]'
                : 'border-[var(--tz-border-strong)] bg-[var(--tz-bg-surface-subtle)]',
            )}
          >
            <Upload
              className="w-[var(--tz-space-5)] h-[var(--tz-space-5)] text-[var(--tz-text-secondary)] mb-[var(--tz-space-2)]"
              strokeWidth={1.5}
            />
            <label
              htmlFor={controlProps.id}
              className="tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-accent-10)] hover:underline cursor-pointer"
            >
              Ürün görseli seçin veya buraya sürükleyin
              <input
                type="file"
                accept={accept}
                multiple
                onChange={(e) => handleFileList(e.target.files)}
                className="sr-only"
                {...controlProps}
              />
            </label>
          </div>

          {files.length > 0 && (
            <ul
              className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--tz-space-2)]"
              aria-label="Yüklenen dosyalar"
            >
              {files.map((file) => (
                <li
                  key={file.name}
                  className="flex items-center justify-between gap-[var(--tz-space-2)] p-[var(--tz-space-2)] border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)]"
                >
                  <div className="flex items-center gap-[var(--tz-space-2)] min-w-0">
                    {file.previewUrl ? (
                      <img
                        src={file.previewUrl}
                        alt={file.name}
                        className="w-[var(--tz-space-10)] h-[var(--tz-space-10)] object-cover rounded-[var(--tz-radius-sm)] border border-[var(--tz-border-subtle)]"
                      />
                    ) : (
                      <div className="w-[var(--tz-space-10)] h-[var(--tz-space-10)] rounded-[var(--tz-radius-sm)] bg-[var(--tz-neutral-3)] flex items-center justify-center tz-text-xs font-[var(--tz-font-mono)] text-[var(--tz-text-secondary)]">
                        IMG
                      </div>
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)] truncate">
                        {file.name}
                      </span>
                      <span className="tz-text-xs text-[var(--tz-text-muted)] font-[var(--tz-font-mono)]">
                        {Math.max(1, Math.round(file.sizeBytes / 1024))} KB
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`${file.name} görselini kaldır`}
                    onClick={() => removeFile(file.name)}
                    className="p-[var(--tz-space-1)] text-[var(--tz-text-muted)] hover:text-[var(--tz-critical-text)] rounded-[var(--tz-radius-sm)] cursor-pointer"
                  >
                    <X className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </FormField>
  );
}
