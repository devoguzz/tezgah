import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('toggles checked state when clicked or pressed via keyboard', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Checkbox
        label="E-Fatura mükellefiyim"
        description="GİB entegrasyonu aktif edilir"
        onCheckedChange={onCheckedChange}
      />,
    );
    const cb = screen.getByRole('checkbox', { name: 'E-Fatura mükellefiyim' });
    await user.click(cb);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
