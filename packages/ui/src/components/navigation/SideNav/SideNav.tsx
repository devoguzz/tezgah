import React, { useState } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { IconButton } from '../../core/IconButton';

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
