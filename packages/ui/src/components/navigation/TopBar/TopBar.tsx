import React, { useState } from 'react';
import { Menu, Search } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { Kbd } from '../../core/Kbd';
import { IconButton } from '../../core/IconButton';
import { Drawer } from '../../overlay/Drawer';
import type { SideNavItem } from '../SideNav';

export interface TopBarProps {
  storeName: string;
  hideDesktopStoreName?: boolean;
  tenantSubtitle?: string;
  searchPlaceholder?: string;
  onOpenCommandPalette?: () => void;
  mobileNavItems?: SideNavItem[];
  mobileMenuLabel?: string;
  mobileDrawerTitle?: string;
  defaultMobileMenuOpen?: boolean;
  rightSlot?: React.ReactNode;
  className?: string;
}

export function TopBar({
  storeName,
  hideDesktopStoreName = false,
  tenantSubtitle,
  searchPlaceholder = 'Sipariş, müşteri veya ürün ara...',
  onOpenCommandPalette,
  mobileNavItems,
  mobileMenuLabel = 'Menüyü aç',
  mobileDrawerTitle,
  defaultMobileMenuOpen = false,
  rightSlot,
  className,
}: TopBarProps): React.JSX.Element {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(defaultMobileMenuOpen);

  return (
    <header
      className={cn(
        'flex items-center justify-between gap-[var(--tz-space-4)] px-[var(--tz-space-4)] lg:px-[var(--tz-space-6)] py-[var(--tz-space-3)]',
        'border-b border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)] min-h-14',
        className,
      )}
    >
      <div className="flex items-center gap-[var(--tz-space-3)] flex-1 min-w-0">
        {mobileNavItems && mobileNavItems.length > 0 && (
          <div className="lg:hidden">
            <Drawer
              open={mobileMenuOpen}
              onOpenChange={setMobileMenuOpen}
              title={mobileDrawerTitle ?? storeName}
              description={tenantSubtitle}
              trigger={
                <IconButton
                  variant="secondary"
                  size="sm"
                  aria-label={mobileMenuLabel}
                  icon={
                    <Menu
                      className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                      strokeWidth={1.5}
                    />
                  }
                />
              }
            >
              <nav aria-label="Mobil ana menü" className="flex flex-col gap-[var(--tz-space-1)]">
                {mobileNavItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      item.onClick?.();
                      setMobileMenuOpen(false);
                    }}
                    aria-current={item.active ? 'page' : undefined}
                    className={cn(
                      'w-full flex items-center justify-between gap-[var(--tz-space-3)] px-[var(--tz-space-3)] py-[var(--tz-space-2)]',
                      'rounded-[var(--tz-radius-default)] tz-text-sm font-[var(--tz-weight-medium)] cursor-pointer',
                      'transition-colors duration-[var(--tz-duration-fast)]',
                      'focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]',
                      item.active
                        ? 'bg-[var(--tz-accent-2)] text-[var(--tz-accent-10)]'
                        : 'text-[var(--tz-text-secondary)] hover:bg-[var(--tz-bg-surface-hover)] hover:text-[var(--tz-text-primary)]',
                    )}
                  >
                    <span className="flex items-center gap-[var(--tz-space-3)] min-w-0">
                      <span className="shrink-0">{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="px-[var(--tz-space-1)] py-[var(--tz-space-0-5)] rounded-[var(--tz-radius-sm)] bg-[var(--tz-bg-surface-subtle)] border border-[var(--tz-border-subtle)] tz-text-xs font-mono tz-tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </Drawer>
          </div>
        )}

        <span
          className={cn(
            'tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] truncate',
            hideDesktopStoreName && 'lg:hidden',
          )}
        >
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

      {rightSlot && (
        <div className="flex items-center gap-[var(--tz-space-3)] shrink-0">{rightSlot}</div>
      )}
    </header>
  );
}
