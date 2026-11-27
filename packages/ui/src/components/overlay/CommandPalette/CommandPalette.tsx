import React, { useEffect, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Search } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { Kbd } from '../../core/Kbd';

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
  commands: CommandItem[];
  placeholder?: string;
  emptyText?: string;
  title?: string;
}

export function CommandPalette({
  open,
  onOpenChange,
  trigger,
  commands,
  placeholder = 'Komut veya sayfa ara...',
  emptyText = 'Eşleşen komut bulunamadı.',
  title = 'Komut Paleti',
}: CommandPaletteProps): React.JSX.Element {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  const filtered = commands.filter((c) =>
    c.label.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr')),
  );

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--tz-bg-overlay)]" />
        <DialogPrimitive.Content
          className={cn(
            'fixed left-1/2 top-1/4 z-50 w-full max-w-lg -translate-x-1/2',
            'bg-[var(--tz-bg-surface-elevated)] border border-[var(--tz-border-default)]',
            'rounded-[var(--tz-radius-lg)] shadow-[var(--tz-shadow-dialog)] overflow-hidden focus:outline-none',
          )}
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            {placeholder}
          </DialogPrimitive.Description>

          <div className="flex items-center gap-[var(--tz-space-2)] px-[var(--tz-space-4)] py-[var(--tz-space-3)] border-b border-[var(--tz-border-subtle)]">
            <Search
              className="w-[var(--tz-space-4)] h-[var(--tz-space-4)] text-[var(--tz-text-muted)] shrink-0"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              aria-label={placeholder}
              className="w-full tz-text-sm bg-transparent text-[var(--tz-text-primary)] placeholder:text-[var(--tz-text-muted)] focus:outline-none"
            />
            <Kbd>ESC</Kbd>
          </div>

          <ul
            role="listbox"
            aria-label={title}
            className="max-h-72 overflow-y-auto p-[var(--tz-space-2)] flex flex-col gap-[var(--tz-space-1)]"
          >
            {filtered.length === 0 ? (
              <li className="p-[var(--tz-space-4)] text-center tz-text-sm text-[var(--tz-text-muted)]">
                {emptyText}
              </li>
            ) : (
              filtered.map((cmd) => (
                <li key={cmd.id} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => {
                      cmd.onSelect();
                      onOpenChange(false);
                      setQuery('');
                    }}
                    className={cn(
                      'w-full flex items-center justify-between px-[var(--tz-space-3)] py-[var(--tz-space-2)]',
                      'tz-text-sm text-left text-[var(--tz-text-primary)] rounded-[var(--tz-radius-default)]',
                      'hover:bg-[var(--tz-bg-surface-hover)] focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)] cursor-pointer',
                    )}
                  >
                    <div className="flex flex-col">
                      <span className="font-[var(--tz-weight-medium)]">{cmd.label}</span>
                      {cmd.group && (
                        <span className="tz-text-xs text-[var(--tz-text-muted)]">{cmd.group}</span>
                      )}
                    </div>
                    {cmd.shortcut && <Kbd>{cmd.shortcut}</Kbd>}
                  </button>
                </li>
              ))
            )}
          </ul>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
