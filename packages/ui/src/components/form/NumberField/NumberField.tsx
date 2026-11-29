import React, { useState } from 'react';
import {
  cn,
  formatCurrency,
  type SupportedCurrency,
  type SupportedLocale,
} from '../../../utils/intl';
import { FormField } from '../FormField';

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
  readOnly?: boolean;
  decrementLabel?: string;
  incrementLabel?: string;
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
  disabled = false,
  readOnly = false,
  decrementLabel = 'Azalt',
  incrementLabel = 'Artır',
}: NumberFieldProps): React.JSX.Element {
  const [internalVal, setInternalVal] = useState<number>(value ?? defaultValue);
  const currentVal = value !== undefined ? value : internalVal;

  const updateValue = (next: number): void => {
    if (disabled || readOnly || Number.isNaN(next)) return;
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
            'flex items-center rounded-[var(--tz-radius-default)] border',
            readOnly || disabled ? 'bg-[var(--tz-bg-surface-subtle)]' : 'bg-[var(--tz-bg-surface)]',
            error ? 'border-[var(--tz-critical-border)]' : 'border-[var(--tz-border-strong)]',
            'focus-within:outline-2 focus-within:outline-[var(--tz-border-focus)]',
          )}
        >
          {currency && (
            <span className="px-[var(--tz-space-3)] tz-text-xs font-mono font-[var(--tz-weight-semibold)] text-[var(--tz-text-secondary)] border-r border-[var(--tz-border-subtle)]">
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
            readOnly={readOnly}
            aria-readonly={readOnly || undefined}
            onChange={(e) => {
              const raw = e.target.value;
              updateValue(raw === '' ? 0 : Number(raw));
            }}
            className={cn(
              'w-full px-[var(--tz-space-3)] py-[var(--tz-space-2)] tz-text-sm font-mono tz-tabular-nums text-[var(--tz-text-primary)] bg-transparent focus:outline-none',
              readOnly && 'cursor-default text-[var(--tz-text-secondary)]',
            )}
            {...controlProps}
          />
          <div className="flex items-center border-l border-[var(--tz-border-subtle)]">
            <button
              type="button"
              disabled={disabled || readOnly}
              aria-label={decrementLabel}
              onClick={() => updateValue(Number((currentVal - step).toFixed(2)))}
              className="px-[var(--tz-space-2)] py-[var(--tz-space-2)] tz-text-sm text-[var(--tz-text-secondary)] hover:bg-[var(--tz-bg-surface-hover)] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              −
            </button>
            <button
              type="button"
              disabled={disabled || readOnly}
              aria-label={incrementLabel}
              onClick={() => updateValue(Number((currentVal + step).toFixed(2)))}
              className="px-[var(--tz-space-2)] py-[var(--tz-space-2)] tz-text-sm text-[var(--tz-text-secondary)] hover:bg-[var(--tz-bg-surface-hover)] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              +
            </button>
          </div>
        </div>
      )}
    </FormField>
  );
}
