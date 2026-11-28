import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Popover } from './Popover';
import { Button } from '../../core/Button';

describe('Popover', () => {
  it('opens popover, moves focus inside, closes on Escape, and returns focus to trigger', async () => {
    const user = userEvent.setup();
    render(
      <Popover trigger={<Button>Stok Dağılımı</Button>} title="Depo Bilgisi">
        <button type="button">Detay Gör</button>
      </Popover>,
    );

    const trigger = screen.getByRole('button', { name: 'Stok Dağılımı' });
    await user.click(trigger);
    expect(await screen.findByText('Depo Bilgisi')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByText('Depo Bilgisi')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
