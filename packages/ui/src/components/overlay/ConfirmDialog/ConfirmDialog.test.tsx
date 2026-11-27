import React, { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfirmDialog } from './ConfirmDialog';
import { Button } from '../../core/Button';

function ConfirmHarness({ onConfirm }: { onConfirm: () => void }): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="destructive">Siparişi İptal Et</Button>}
      title="Siparişi İptal Et"
      description="TZG-1042 iptal edilecek."
      onConfirm={onConfirm}
    />
  );
}

describe('ConfirmDialog', () => {
  it('traps focus, closes on Escape returning focus to trigger, and confirms action', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<ConfirmHarness onConfirm={onConfirm} />);

    const trigger = screen.getByRole('button', { name: 'Siparişi İptal Et' });
    await user.click(trigger);

    const dialog = await screen.findByRole('dialog');
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    // Open again, click cancel button, then open and confirm
    await user.click(trigger);
    await user.click(await screen.findByRole('button', { name: 'Vazgeç' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(trigger);
    await user.click(await screen.findByRole('button', { name: 'Onayla ve Sil' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
