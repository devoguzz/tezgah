import React, { useEffect, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { X, Search, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/intl';
import { Button, Kbd } from '../core';

/* ==========================================================================
   1. DIALOG (Radix Dialog + Shadow level: --tz-shadow-dialog)
   ========================================================================== */
export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeLabel?: string;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  closeLabel = 'Pencereyi kapat',
}: DialogProps): React.JSX.Element {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--tz-bg-overlay)]" />
        <DialogPrimitive.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2',
            'bg-[var(--tz-bg-surface-elevated)] border border-[var(--tz-border-default)]',
            'rounded-[var(--tz-radius-lg)] shadow-[var(--tz-shadow-dialog)] p-[var(--tz-space-6)]',
            'focus:outline-none',
          )}
        >
          <div className="flex items-start justify-between gap-[var(--tz-space-3)] pb-[var(--tz-space-4)] border-b border-[var(--tz-border-subtle)]">
            <div className="flex flex-col gap-[var(--tz-space-1)]">
              <DialogPrimitive.Title className="tz-text-lg font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="tz-text-sm text-[var(--tz-text-secondary)]">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close
              aria-label={closeLabel}
              className="p-[var(--tz-space-1)] text-[var(--tz-text-muted)] hover:text-[var(--tz-text-primary)] rounded-[var(--tz-radius-sm)] cursor-pointer"
            >
              <X className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />
            </DialogPrimitive.Close>
          </div>

          <div className="py-[var(--tz-space-4)] text-[var(--tz-text-primary)] tz-text-sm">
            {children}
          </div>

          {footer && (
            <div className="flex items-center justify-end gap-[var(--tz-space-2)] pt-[var(--tz-space-4)] border-t border-[var(--tz-border-subtle)]">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/* ==========================================================================
   2. CONFIRM DIALOG (For destructive actions)
   ========================================================================== */
export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  destructive?: boolean;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Onayla ve Sil',
  cancelLabel = 'Vazgeç',
  onConfirm,
  destructive = true,
}: ConfirmDialogProps): React.JSX.Element {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'destructive' : 'primary'}
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-[var(--tz-space-3)] p-[var(--tz-space-3)] rounded-[var(--tz-radius-default)] bg-[var(--tz-critical-subtle)] border border-[var(--tz-critical-border)] text-[var(--tz-critical-text)]">
        <AlertTriangle
          className="w-[var(--tz-space-5)] h-[var(--tz-space-5)] shrink-0 mt-[var(--tz-space-0-5)]"
          strokeWidth={1.5}
        />
        <span className="tz-text-xs">
          Bu işlem geri alınamaz. İlgili kayıt kalıcı olarak etkilenir.
        </span>
      </div>
    </Dialog>
  );
}

/* ==========================================================================
   3. DRAWER (Slide-over right sheet built on Radix Dialog)
   ========================================================================== */
export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeLabel?: string;
}

export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  closeLabel = 'Çekmeceyi kapat',
}: DrawerProps): React.JSX.Element {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--tz-bg-overlay)]" />
        <DialogPrimitive.Content
          className={cn(
            'fixed right-0 top-0 bottom-0 z-50 w-full max-w-md flex flex-col justify-between',
            'bg-[var(--tz-bg-surface-elevated)] border-l border-[var(--tz-border-default)]',
            'shadow-[var(--tz-shadow-dialog)] p-[var(--tz-space-6)] focus:outline-none',
          )}
        >
          <div className="flex items-start justify-between gap-[var(--tz-space-3)] pb-[var(--tz-space-4)] border-b border-[var(--tz-border-subtle)]">
            <div>
              <DialogPrimitive.Title className="tz-text-lg font-[var(--tz-weight-semibold)] text-[var(--tz-text-primary)]">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="tz-text-sm text-[var(--tz-text-secondary)] mt-[var(--tz-space-1)]">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close
              aria-label={closeLabel}
              className="p-[var(--tz-space-1)] text-[var(--tz-text-muted)] hover:text-[var(--tz-text-primary)] rounded-[var(--tz-radius-sm)] cursor-pointer"
            >
              <X className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />
            </DialogPrimitive.Close>
          </div>

          <div className="flex-1 overflow-y-auto py-[var(--tz-space-4)]">{children}</div>

          {footer && (
            <div className="flex items-center justify-end gap-[var(--tz-space-2)] pt-[var(--tz-space-4)] border-t border-[var(--tz-border-subtle)]">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/* ==========================================================================
   4. POPOVER
   ========================================================================== */
export interface PopoverProps {
  trigger: React.ReactNode;
  title?: string;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Popover({
  trigger,
  title,
  children,
  open,
  onOpenChange,
}: PopoverProps): React.JSX.Element {
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          sideOffset={6}
          align="start"
          className={cn(
            'z-50 w-72 p-[var(--tz-space-4)] rounded-[var(--tz-radius-default)]',
            'bg-[var(--tz-bg-surface-elevated)] border border-[var(--tz-border-default)]',
            'shadow-[var(--tz-shadow-popover)] text-[var(--tz-text-primary)] focus:outline-none',
          )}
        >
          {title && (
            <p className="tz-text-sm font-[var(--tz-weight-semibold)] mb-[var(--tz-space-2)]">
              {title}
            </p>
          )}
          <div className="tz-text-sm text-[var(--tz-text-secondary)]">{children}</div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

/* ==========================================================================
   5. TOOLTIP
   ========================================================================== */
export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  delayDuration?: number;
}

export function Tooltip({
  content,
  children,
  delayDuration = 150,
}: TooltipProps): React.JSX.Element {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            sideOffset={5}
            className={cn(
              'z-50 px-[var(--tz-space-2)] py-[var(--tz-space-1)] rounded-[var(--tz-radius-sm)]',
              'bg-[var(--tz-neutral-12)] text-[var(--tz-neutral-1)] tz-text-xs font-[var(--tz-weight-medium)]',
              'shadow-[var(--tz-shadow-popover)] select-none',
            )}
          >
            {content}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}

/* ==========================================================================
   6. DROPDOWN MENU
   ========================================================================== */
export interface DropdownMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  destructive?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface DropdownMenuProps {
  trigger: React.ReactNode;
  items: DropdownMenuItem[];
  label?: string;
}

export function DropdownMenu({ trigger, items, label }: DropdownMenuProps): React.JSX.Element {
  return (
    <DropdownMenuPrimitive.Root>
      <DropdownMenuPrimitive.Trigger asChild>{trigger}</DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          sideOffset={6}
          align="end"
          className={cn(
            'z-50 min-w-48 p-[var(--tz-space-1)] rounded-[var(--tz-radius-default)]',
            'bg-[var(--tz-bg-surface-elevated)] border border-[var(--tz-border-default)]',
            'shadow-[var(--tz-shadow-popover)] text-[var(--tz-text-primary)]',
          )}
        >
          {label && (
            <DropdownMenuPrimitive.Label className="px-[var(--tz-space-3)] py-[var(--tz-space-1)] tz-text-xs font-[var(--tz-weight-semibold)] text-[var(--tz-text-muted)]">
              {label}
            </DropdownMenuPrimitive.Label>
          )}
          {items.map((item) => (
            <DropdownMenuPrimitive.Item
              key={item.id}
              disabled={item.disabled}
              onSelect={item.onSelect}
              className={cn(
                'flex items-center justify-between gap-[var(--tz-space-4)] px-[var(--tz-space-3)] py-[var(--tz-space-2)]',
                'tz-text-sm rounded-[var(--tz-radius-sm)] select-none cursor-pointer focus:outline-none',
                'data-[highlighted]:bg-[var(--tz-bg-surface-hover)]',
                item.destructive
                  ? 'text-[var(--tz-critical-text)]'
                  : 'text-[var(--tz-text-primary)]',
                'data-[disabled]:opacity-50 data-[disabled]:pointer-events-none',
              )}
            >
              <span>{item.label}</span>
              {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
            </DropdownMenuPrimitive.Item>
          ))}
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
}

/* ==========================================================================
   7. COMMAND PALETTE (Ctrl+K / Cmd+K)
   ========================================================================== */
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
  commands: CommandItem[];
  placeholder?: string;
  emptyText?: string;
  title?: string;
}

export function CommandPalette({
  open,
  onOpenChange,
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
