import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DropdownMenu } from './DropdownMenu';
import { Button } from '../../core/Button';

describe('DropdownMenu', () => {
  it('opens menu, navigates with keyboard, closes on Escape and restores focus to trigger', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <DropdownMenu
        label="Sipariş Eylemleri"
        trigger={<Button>İşlemler</Button>}
        items={[
          { id: 'copy', label: 'Kopyala', shortcut: 'Ctrl+C', onSelect },
          { id: 'del', label: 'İptal Et', destructive: true },
        ]}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'İşlemler' });
    await user.click(trigger);

    const menu = await screen.findByRole('menu');
    expect(menu).toBeInTheDocument();

    // Escape closes menu and returns focus to trigger
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    // Open again and select item
    await user.click(trigger);
    await user.click(await screen.findByRole('menuitem', { name: /Kopyala/i }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
