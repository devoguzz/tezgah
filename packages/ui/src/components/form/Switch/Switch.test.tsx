import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Switch } from './Switch';

describe('Switch', () => {
  it('toggles switch state on user click', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Switch
        label="Stok tükenince satışı durdur"
        description="Negatif stok oluşmasını engeller"
        onCheckedChange={onCheckedChange}
      />,
    );
    await user.click(screen.getByRole('switch', { name: 'Stok tükenince satışı durdur' }));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
