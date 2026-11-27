import React from 'react';
import { cn } from '../../../utils/intl';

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
