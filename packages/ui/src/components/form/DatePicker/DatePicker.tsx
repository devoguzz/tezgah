import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { FormField } from '../FormField';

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
