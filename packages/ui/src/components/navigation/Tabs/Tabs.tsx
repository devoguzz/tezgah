import React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '../../../utils/intl';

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
