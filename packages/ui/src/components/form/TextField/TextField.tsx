import React from 'react';
import { cn } from '../../../utils/intl';
import { FormField } from '../FormField';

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
