import React from 'react';
import { cn } from '../../../utils/intl';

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
