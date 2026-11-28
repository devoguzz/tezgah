import React, { useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '../../../utils/intl';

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
