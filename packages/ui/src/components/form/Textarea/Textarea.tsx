import React from 'react';
import { cn } from '../../../utils/intl';
import { FormField } from '../FormField';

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
