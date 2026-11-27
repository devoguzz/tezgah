import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link } from './Link';

describe('Link', () => {
  it('supports click and variants including external rel attributes', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    const { rerender } = render(
      <Link href="/orders" external onClick={onClick}>
        Tüm Siparişler
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Tüm Siparişler' });
    await user.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    rerender(
      <Link href="/cancel" variant="critical">
        İptal Et
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'İptal Et' })).toBeInTheDocument();

    rerender(
      <Link href="/help" variant="subtle">
        Yardım
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'Yardım' })).toBeInTheDocument();
  });
});
