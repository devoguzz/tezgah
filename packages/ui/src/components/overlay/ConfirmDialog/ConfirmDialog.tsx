import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '../../core/Button';
import { Dialog } from '../Dialog';

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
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
  trigger,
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
      trigger={trigger}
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
