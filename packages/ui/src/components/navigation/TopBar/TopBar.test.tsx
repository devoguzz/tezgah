import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TopBar } from './TopBar';

describe('TopBar', () => {
  it('renders store name and triggers command palette search button', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <TopBar
        storeName="Ayvalık Zeytin Evi"
        onOpenCommandPalette={onOpen}
        rightSlot={<span>Canlı</span>}
      />,
    );
    await user.click(screen.getByRole('button', { name: /Sipariş, müşteri veya ürün ara/i }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});
