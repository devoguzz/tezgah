import React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cn } from '../../../utils/intl';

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
