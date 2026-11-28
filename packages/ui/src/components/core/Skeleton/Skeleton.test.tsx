import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('renders accessible placeholder status and handles click event', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Skeleton label="Tablo satırı yükleniyor" onClick={onClick} />);
    const el = screen.getByRole('status', { name: 'Tablo satırı yükleniyor' });
    await user.click(el);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
