import React from 'react';
import { cn } from '../../../utils/intl';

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
