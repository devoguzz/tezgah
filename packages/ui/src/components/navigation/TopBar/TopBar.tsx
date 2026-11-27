import React from 'react';
import { Search } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { Kbd } from '../../core/Kbd';

export interface TopBarProps {
  storeName: string;
  searchPlaceholder?: string;
  onOpenCommandPalette?: () => void;
  rightSlot?: React.ReactNode;
  className?: string;
}

export function TopBar({
  storeName,
  searchPlaceholder = 'Sipariş, müşteri veya ürün ara...',
  onOpenCommandPalette,
  rightSlot,
  className,
}: TopBarProps): React.JSX.Element {
  return (
    <header
      className={cn(
        'flex items-center justify-between gap-[var(--tz-space-4)] px-[var(--tz-space-6)] py-[var(--tz-space-3)]',
        'border-b border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] min-h-14',
        className,
      )}
    >
      <div className="flex items-center gap-[var(--tz-space-4)] flex-1">
        <span className="tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
          {storeName}
        </span>

        <button
          type="button"
          onClick={onOpenCommandPalette}
          className={cn(
            'hidden sm:inline-flex items-center justify-between gap-[var(--tz-space-4)] px-[var(--tz-space-3)] py-[var(--tz-space-1)]',
            'w-full max-w-sm rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)]',
            'bg-[var(--tz-bg-surface-subtle)] text-[var(--tz-text-muted)] tz-text-xs cursor-pointer',
            'hover:border-[var(--tz-border-strong)] focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]',
          )}
        >
          <span className="flex items-center gap-[var(--tz-space-2)]">
            <Search className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />
            <span>{searchPlaceholder}</span>
          </span>
          <Kbd>Ctrl+K</Kbd>
        </button>
      </div>

      {rightSlot && <div className="flex items-center gap-[var(--tz-space-3)]">{rightSlot}</div>}
    </header>
  );
}
