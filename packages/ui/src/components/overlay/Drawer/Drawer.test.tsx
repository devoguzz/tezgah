import React, { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Drawer } from './Drawer';
import { Button } from '../../core/Button';

function DrawerHarness(): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>Müşteri Özeti</Button>}
      title="Müşteri Detayı"
      description="Son siparişler ve adres bilgileri"
      footer={<Button onClick={() => setOpen(false)}>Kapat</Button>}
    >
      <input aria-label="Müşteri Notu" />
    </Drawer>
  );
}

describe('Drawer', () => {
  it('traps focus inside drawer, closes on Escape, and returns focus to trigger', async () => {
    const user = userEvent.setup();
    render(<DrawerHarness />);

    const trigger = screen.getByRole('button', { name: 'Müşteri Özeti' });
    await user.click(trigger);

    const drawer = await screen.findByRole('dialog', { name: 'Müşteri Detayı' });
    await user.tab();
    expect(drawer.contains(document.activeElement)).toBe(true);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
