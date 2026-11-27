import React, { useState } from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { ChevronRight, ChevronLeft, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react';
import { cn } from '../../utils/intl';
import { Button, IconButton, Kbd } from '../core';

/* ==========================================================================
   1. TABS (Radix Tabs Primitive)
   ========================================================================== */
export interface TabItem {
  value: string;
  label: string;
  badgeCount?: number;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  ariaLabel?: string;
}

export function Tabs({
  items,
  defaultValue,
  value,
  onValueChange,
  ariaLabel = 'Sekmeler',
}: TabsProps): React.JSX.Element {
  const initial = defaultValue ?? items[0]?.value ?? '';

  return (
    <TabsPrimitive.Root
      defaultValue={initial}
      value={value}
      onValueChange={onValueChange}
      className="flex flex-col w-full"
    >
      <TabsPrimitive.List
        aria-label={ariaLabel}
        className="flex items-center gap-[var(--tz-space-1)] border-b border-[var(--tz-border-default)] overflow-x-auto"
      >
        {items.map((tab) => (
          <TabsPrimitive.Trigger
            key={tab.value}
            value={tab.value}
            disabled={tab.disabled}
            className={cn(
              'inline-flex items-center gap-[var(--tz-space-2)] px-[var(--tz-space-4)] py-[var(--tz-space-3)]',
              'tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-text-secondary)]',
              'border-b-2 border-transparent -mb-px transition-colors duration-[var(--tz-duration-fast)]',
              'hover:text-[var(--tz-text-primary)] cursor-pointer select-none',
              'data-[state=active]:text-[var(--tz-accent-10)]',
              'data-[state=active]:border-[var(--tz-accent-10)]',
              'focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--tz-border-focus)]',
              'disabled:opacity-50 disabled:pointer-events-none',
            )}
          >
            <span>{tab.label}</span>
            {tab.badgeCount !== undefined && (
              <span className="px-[var(--tz-space-1)] py-[var(--tz-space-0-5)] rounded-[var(--tz-radius-sm)] bg-[var(--tz-bg-surface-subtle)] border border-[var(--tz-border-subtle)] tz-text-xs font-[var(--tz-font-mono)] tz-tabular-nums">
                {tab.badgeCount}
              </span>
            )}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>

      {items.map((tab) => (
        <TabsPrimitive.Content
          key={tab.value}
          value={tab.value}
          className="pt-[var(--tz-space-4)] focus:outline-none"
        >
          {tab.content}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}

/* ==========================================================================
   2. BREADCRUMBS
   ========================================================================== */
export interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  ariaLabel?: string;
}

export function Breadcrumbs({
  items,
  ariaLabel = 'Sayfa konumu',
}: BreadcrumbsProps): React.JSX.Element {
  return (
    <nav aria-label={ariaLabel}>
      <ol className="flex flex-wrap items-center gap-[var(--tz-space-1)] tz-text-xs text-[var(--tz-text-secondary)]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1 || item.current;
          return (
            <li key={item.label} className="inline-flex items-center gap-[var(--tz-space-1)]">
              {idx > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="w-[var(--tz-space-3)] h-[var(--tz-space-3)] text-[var(--tz-text-muted)]"
                  strokeWidth={1.5}
                />
              )}
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={cn(
                    isLast && 'font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)]',
                  )}
                >
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  className="hover:text-[var(--tz-text-primary)] hover:underline rounded-[var(--tz-radius-sm)] focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]"
                >
                  {item.label}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ==========================================================================
   3. PAGINATION
   ========================================================================== */
export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  prevLabel?: string;
  nextLabel?: string;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  totalItems,
  prevLabel = 'Önceki',
  nextLabel = 'Sonraki',
}: PaginationProps): React.JSX.Element {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Sayfalama"
      className="flex flex-wrap items-center justify-between gap-[var(--tz-space-3)] py-[var(--tz-space-2)]"
    >
      <div className="tz-text-xs text-[var(--tz-text-secondary)] font-[var(--tz-font-mono)] tz-tabular-nums">
        Sayfa {page} / {totalPages}
        {totalItems !== undefined ? ` (Toplam ${totalItems})` : ''}
      </div>

      <div className="flex items-center gap-[var(--tz-space-1)]">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          leftIcon={
            <ChevronLeft
              className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
              strokeWidth={1.5}
            />
          }
        >
          {prevLabel}
        </Button>

        {pages.map((p) => (
          <Button
            key={p}
            variant={p === page ? 'primary' : 'plain'}
            size="sm"
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPageChange(p)}
            className="font-[var(--tz-font-mono)] tz-tabular-nums min-w-[var(--tz-space-8)]"
          >
            {p}
          </Button>
        ))}

        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          rightIcon={
            <ChevronRight
              className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
              strokeWidth={1.5}
            />
          }
        >
          {nextLabel}
        </Button>
      </div>
    </nav>
  );
}

/* ==========================================================================
   4. SIDE NAV (Collapsible enterprise navigation)
   ========================================================================== */
export interface SideNavItem {
  id: string;
  label: string;
  href?: string;
  icon: React.ReactNode;
  active?: boolean;
  badge?: string | number;
  onClick?: () => void;
}

export interface SideNavProps {
  brandName: string;
  tenantSubtitle?: string;
  items: SideNavItem[];
  defaultCollapsed?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  collapseLabel?: string;
  expandLabel?: string;
  className?: string;
}

export function SideNav({
  brandName,
  tenantSubtitle,
  items,
  defaultCollapsed = false,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  collapseLabel = 'Menüyü daralt',
  expandLabel = 'Menüyü genişlet',
  className,
}: SideNavProps): React.JSX.Element {
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const isCollapsed = controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;

  const toggle = (): void => {
    const next = !isCollapsed;
    setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  return (
    <aside
      aria-label="Ana menü"
      className={cn(
        'flex flex-col justify-between border-r border-[var(--tz-border-default)] bg-[var(--tz-bg-surface)]',
        'transition-all duration-[var(--tz-duration-normal)] ease-[var(--tz-ease-out)] shrink-0',
        isCollapsed ? 'w-16' : 'w-60',
        className,
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-[var(--tz-space-2)] p-[var(--tz-space-4)] border-b border-[var(--tz-border-subtle)] min-h-14">
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="tz-text-sm font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)] truncate">
                {brandName}
              </span>
              {tenantSubtitle && (
                <span className="tz-text-xs text-[var(--tz-text-muted)] truncate">
                  {tenantSubtitle}
                </span>
              )}
            </div>
          )}
          <IconButton
            variant="plain"
            size="sm"
            aria-label={isCollapsed ? expandLabel : collapseLabel}
            onClick={toggle}
            icon={
              isCollapsed ? (
                <PanelLeftOpen
                  className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                  strokeWidth={1.5}
                />
              ) : (
                <PanelLeftClose
                  className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                  strokeWidth={1.5}
                />
              )
            }
          />
        </div>

        <nav className="p-[var(--tz-space-2)] flex flex-col gap-[var(--tz-space-1)]">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              title={isCollapsed ? item.label : undefined}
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
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!isCollapsed && item.badge !== undefined && (
                <span className="px-[var(--tz-space-1)] py-[var(--tz-space-0-5)] rounded-[var(--tz-radius-sm)] bg-[var(--tz-bg-surface-subtle)] border border-[var(--tz-border-subtle)] tz-text-xs font-[var(--tz-font-mono)] tz-tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}

/* ==========================================================================
   5. TOP BAR
   ========================================================================== */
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
