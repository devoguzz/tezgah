import React, { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dialog } from './Dialog';
import { Button } from '../../core/Button';

function DialogHarness(): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>Kategori Ekle</Button>}
      title="Yeni Kategori"
      description="Kategori detaylarını girin."
      footer={<Button onClick={() => setOpen(false)}>Kaydet</Button>}
    >
      <input aria-label="Kategori Adı" />
    </Dialog>
  );
}

describe('Dialog', () => {
  it('traps focus inside modal, closes on Escape key, and returns focus to trigger', async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    const trigger = screen.getByRole('button', { name: 'Kategori Ekle' });
    await user.click(trigger);

    const dialog = await screen.findByRole('dialog', { name: 'Yeni Kategori' });
    expect(dialog).toBeInTheDocument();

    // Tab cycles inside focus trap
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);

    // Escape closes dialog and restores focus to trigger
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
