import React from 'react';
import { cn } from '../../../utils/intl';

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
