import React, { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CommandPalette } from './CommandPalette';
import { Button } from '../../core/Button';

function PaletteHarness({ onSelect }: { onSelect: () => void }): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <CommandPalette
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>Komut Ara</Button>}
      commands={[{ id: '1', label: 'Yeni Ürün Ekle', group: 'Katalog', shortcut: 'N', onSelect }]}
    />
  );
}

describe('CommandPalette', () => {
  it('opens via trigger or Ctrl+K, traps focus, closes on Escape returning focus to trigger', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<PaletteHarness onSelect={onSelect} />);

    const trigger = screen.getByRole('button', { name: 'Komut Ara' });
    await user.click(trigger);

    const dialog = await screen.findByRole('dialog');
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);

    // Escape closes and returns focus to trigger
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    // Open with Ctrl+K shortcut
    await user.keyboard('{Control>}k{/Control}');
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: /Yeni Ürün Ekle/i }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
