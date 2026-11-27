import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import * as SeparatorPrimitive from '@radix-ui/react-separator';
import { cn } from '../../utils/intl';
import type { OrderStatusType } from '../../tokens';

/* ==========================================================================
   1. SPINNER
   ========================================================================== */
export interface SpinnerProps extends React.SVGAttributes<SVGSVGElement> {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function Spinner({
  size = 'md',
  label = 'Yükleniyor',
  className,
  ...props
}: SpinnerProps): React.JSX.Element {
  const sizeClass =
    size === 'sm'
      ? 'w-[var(--tz-space-4)] h-[var(--tz-space-4)]'
      : size === 'lg'
        ? 'w-[var(--tz-space-6)] h-[var(--tz-space-6)]'
        : 'w-[var(--tz-space-5)] h-[var(--tz-space-5)]';

  return (
    <svg
      role="status"
      aria-label={label}
      viewBox="0 0 24 24"
      fill="none"
      className={cn('animate-spin text-current shrink-0', sizeClass, className)}
      {...props}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2.25"
        className="opacity-25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ==========================================================================
   2. BUTTON
   Variants: primary, secondary, tertiary, destructive, plain
   Sizes: sm, md, lg
   Supports: leftIcon, rightIcon, iconOnly, loading, disabled, asChild
   ========================================================================== */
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

/* ==========================================================================
   3. ICON BUTTON
   Requires explicit aria-label for screen readers.
   ========================================================================== */
export interface IconButtonProps extends Omit<ButtonProps, 'iconOnly' | 'leftIcon' | 'rightIcon'> {
  'aria-label': string;
  icon: React.ReactNode;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon, variant = 'secondary', size = 'md', ...props }, ref) => {
    return (
      <Button ref={ref} variant={variant} size={size} iconOnly {...props}>
        {icon}
      </Button>
    );
  },
);
IconButton.displayName = 'IconButton';

/* ==========================================================================
   4. LINK
   ========================================================================== */
export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: 'accent' | 'subtle' | 'critical';
  external?: boolean;
}

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ variant = 'accent', external = false, className, children, ...props }, ref) => {
    const variantClasses =
      variant === 'critical'
        ? 'text-[var(--tz-critical-text)] hover:underline'
        : variant === 'subtle'
          ? 'text-[var(--tz-text-secondary)] hover:text-[var(--tz-text-primary)] hover:underline'
          : 'text-[var(--tz-accent-10)] hover:underline';

    return (
      <a
        ref={ref}
        target={external ? '_blank' : props.target}
        rel={external ? 'noopener noreferrer' : props.rel}
        className={cn(
          'inline-flex items-center gap-[var(--tz-space-1)] font-[var(--tz-weight-medium)] rounded-[var(--tz-radius-sm)]',
          'transition-colors duration-[var(--tz-duration-fast)]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tz-border-focus)]',
          variantClasses,
          className,
        )}
        {...props}
      >
        {children}
      </a>
    );
  },
);
Link.displayName = 'Link';

/* ==========================================================================
   5. BADGE (Includes semantic tones + 7 Order Status variants; no uppercase flood)
   ========================================================================== */
export type BadgeTone =
  'neutral' | 'accent' | 'success' | 'warning' | 'critical' | 'info' | OrderStatusType;

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  dot?: boolean;
}

const BADGE_TONE_STYLES: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--tz-neutral-3)] text-[var(--tz-neutral-11)] border-[var(--tz-neutral-6)]',
  accent: 'bg-[var(--tz-accent-2)] text-[var(--tz-accent-10)] border-[var(--tz-accent-5)]',
  success:
    'bg-[var(--tz-success-subtle)] text-[var(--tz-success-text)] border-[var(--tz-success-border)]',
  warning:
    'bg-[var(--tz-warning-subtle)] text-[var(--tz-warning-text)] border-[var(--tz-warning-border)]',
  critical:
    'bg-[var(--tz-critical-subtle)] text-[var(--tz-critical-text)] border-[var(--tz-critical-border)]',
  info: 'bg-[var(--tz-info-subtle)] text-[var(--tz-info-text)] border-[var(--tz-info-border)]',
  pending:
    'bg-[var(--tz-order-pending-bg)] text-[var(--tz-order-pending-text)] border-[var(--tz-order-pending-border)]',
  paid: 'bg-[var(--tz-order-paid-bg)] text-[var(--tz-order-paid-text)] border-[var(--tz-order-paid-border)]',
  fulfilled:
    'bg-[var(--tz-order-fulfilled-bg)] text-[var(--tz-order-fulfilled-text)] border-[var(--tz-order-fulfilled-border)]',
  shipped:
    'bg-[var(--tz-order-shipped-bg)] text-[var(--tz-order-shipped-text)] border-[var(--tz-order-shipped-border)]',
  delivered:
    'bg-[var(--tz-order-delivered-bg)] text-[var(--tz-order-delivered-text)] border-[var(--tz-order-delivered-border)]',
  cancelled:
    'bg-[var(--tz-order-cancelled-bg)] text-[var(--tz-order-cancelled-text)] border-[var(--tz-order-cancelled-border)]',
  refunded:
    'bg-[var(--tz-order-refunded-bg)] text-[var(--tz-order-refunded-text)] border-[var(--tz-order-refunded-border)]',
};

export function Badge({
  tone = 'neutral',
  dot = true,
  className,
  children,
  ...props
}: BadgeProps): React.JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-[var(--tz-space-1)] px-[var(--tz-space-2)] py-[var(--tz-space-0-5)]',
        'tz-text-xs font-[var(--tz-weight-medium)] rounded-[var(--tz-radius-default)] border',
        BADGE_TONE_STYLES[tone],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="w-[var(--tz-space-1)] h-[var(--tz-space-1)] rounded-[var(--tz-radius-pill)] bg-current"
        />
      )}
      {children}
    </span>
  );
}

/* ==========================================================================
   6. AVATAR
   ========================================================================== */
export interface AvatarProps {
  src?: string;
  alt: string;
  fallback: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Avatar({
  src,
  alt,
  fallback,
  size = 'md',
  className,
}: AvatarProps): React.JSX.Element {
  const sizeStyles =
    size === 'sm'
      ? 'w-[var(--tz-space-6)] h-[var(--tz-space-6)] tz-text-xs'
      : size === 'lg'
        ? 'w-[var(--tz-space-10)] h-[var(--tz-space-10)] tz-text-base'
        : 'w-[var(--tz-space-8)] h-[var(--tz-space-8)] tz-text-sm';

  return (
    <AvatarPrimitive.Root
      className={cn(
        'relative inline-flex items-center justify-center overflow-hidden rounded-[var(--tz-radius-pill)]',
        'bg-[var(--tz-accent-2)] text-[var(--tz-accent-10)] border border-[var(--tz-border-default)]',
        'font-[var(--tz-weight-semibold)] select-none shrink-0',
        sizeStyles,
        className,
      )}
    >
      {src && <AvatarPrimitive.Image src={src} alt={alt} className="w-full h-full object-cover" />}
      <AvatarPrimitive.Fallback aria-label={alt}>{fallback}</AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}

/* ==========================================================================
   7. SKELETON
   ========================================================================== */
export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
}

export function Skeleton({
  label = 'İçerik yükleniyor',
  className,
  ...props
}: SkeletonProps): React.JSX.Element {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        'animate-pulse bg-[var(--tz-neutral-4)] rounded-[var(--tz-radius-default)]',
        className,
      )}
      {...props}
    />
  );
}

/* ==========================================================================
   8. DIVIDER
   ========================================================================== */
export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
  className?: string;
}

export function Divider({
  orientation = 'horizontal',
  decorative = false,
  className,
}: DividerProps): React.JSX.Element {
  return (
    <SeparatorPrimitive.Root
      orientation={orientation}
      decorative={decorative}
      className={cn(
        'bg-[var(--tz-border-default)] shrink-0',
        orientation === 'horizontal' ? 'h-px w-full' : 'w-px h-full',
        className,
      )}
    />
  );
}

/* ==========================================================================
   9. KBD
   ========================================================================== */
export type KbdProps = React.HTMLAttributes<HTMLElement>;

export function Kbd({ className, children, ...props }: KbdProps): React.JSX.Element {
  return (
    <kbd
      className={cn(
        'inline-flex items-center justify-center px-[var(--tz-space-1)] py-[var(--tz-space-0-5)]',
        'font-[var(--tz-font-mono)] tz-text-xs font-[var(--tz-weight-medium)]',
        'bg-[var(--tz-bg-surface-subtle)] text-[var(--tz-text-secondary)]',
        'border border-[var(--tz-border-strong)] rounded-[var(--tz-radius-sm)]',
        className,
      )}
      {...props}
    >
      {children}
    </kbd>
  );
}
