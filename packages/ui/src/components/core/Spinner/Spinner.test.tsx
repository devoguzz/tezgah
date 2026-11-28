import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('renders accessible loading status across sizes and handles click event', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Spinner size="sm" label="Veri yükleniyor" onClick={onClick} />);
    const status = screen.getByRole('status', { name: 'Veri yükleniyor' });
    await user.click(status);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(<Spinner size="lg" label="Büyük yükleyici" />);
    expect(screen.getByRole('status', { name: 'Büyük yükleyici' })).toBeInTheDocument();

    rerender(<Spinner size="md" />);
    expect(screen.getByRole('status', { name: 'Yükleniyor' })).toBeInTheDocument();
  });
});
