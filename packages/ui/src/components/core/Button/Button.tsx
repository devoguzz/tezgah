import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '../../../utils/intl';
import { Spinner } from '../Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'plain';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  iconOnly?: boolean;
  loading?: boolean;
  asChild?: boolean;
}

const BUTTON_VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--tz-accent-9)] text-[var(--tz-text-on-accent)] border border-[var(--tz-accent-9)] hover:bg-[var(--tz-accent-10)] active:bg-[var(--tz-accent-11)]',
  secondary:
    'bg-[var(--tz-bg-surface)] text-[var(--tz-text-primary)] border border-[var(--tz-border-strong)] hover:bg-[var(--tz-bg-surface-hover)] active:bg-[var(--tz-bg-surface-active)]',
  tertiary:
    'bg-[var(--tz-bg-surface-subtle)] text-[var(--tz-text-primary)] border border-[var(--tz-border-default)] hover:bg-[var(--tz-bg-surface-hover)] active:bg-[var(--tz-bg-surface-active)]',
  destructive:
    'bg-[var(--tz-critical-solid)] text-[var(--tz-text-on-accent)] border border-[var(--tz-critical-solid)] hover:opacity-95 active:opacity-90',
  plain:
    'bg-transparent text-[var(--tz-text-primary)] border border-transparent hover:bg-[var(--tz-bg-surface-hover)] active:bg-[var(--tz-bg-surface-active)]',
};

const BUTTON_SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'tz-text-xs px-[var(--tz-space-2)] py-[var(--tz-space-1)] gap-[var(--tz-space-1)] min-h-[var(--tz-space-8)]',
  md: 'tz-text-sm px-[var(--tz-space-3)] py-[var(--tz-space-2)] gap-[var(--tz-space-2)] min-h-[var(--tz-space-10)]',
  lg: 'tz-text-base px-[var(--tz-space-4)] py-[var(--tz-space-3)] gap-[var(--tz-space-2)] min-h-[var(--tz-space-12)]',
};

const BUTTON_ICON_ONLY_STYLES: Record<ButtonSize, string> = {
  sm: 'p-[var(--tz-space-1)] w-[var(--tz-space-8)] h-[var(--tz-space-8)]',
  md: 'p-[var(--tz-space-2)] w-[var(--tz-space-10)] h-[var(--tz-space-10)]',
  lg: 'p-[var(--tz-space-3)] w-[var(--tz-space-12)] h-[var(--tz-space-12)]',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      leftIcon,
      rightIcon,
      iconOnly = false,
      loading = false,
      disabled = false,
      asChild = false,
      className,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    const isDisabled = disabled || loading;

    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          'inline-flex items-center justify-center font-[var(--tz-weight-medium)] rounded-[var(--tz-radius-default)]',
          'transition-colors duration-[var(--tz-duration-fast)] ease-[var(--tz-ease-out)]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tz-border-focus)]',
          'disabled:opacity-55 disabled:pointer-events-none select-none cursor-pointer',
          BUTTON_VARIANT_STYLES[variant],
          iconOnly ? BUTTON_ICON_ONLY_STYLES[size] : BUTTON_SIZE_STYLES[size],
          className,
        )}
        {...props}
      >
        {loading ? <Spinner size="sm" /> : leftIcon}
        {children}
        {!loading && rightIcon}
      </Comp>
    );
  },
);
Button.displayName = 'Button';
