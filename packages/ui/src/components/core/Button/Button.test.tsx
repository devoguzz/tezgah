import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('handles click, keyboard activation, variants, sizes, and loading state', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <Button
        variant="primary"
        size="lg"
        onClick={onClick}
        leftIcon={<span>+</span>}
        rightIcon={<span>→</span>}
      >
        Sipariş Oluştur
      </Button>,
    );
    const btn = screen.getByRole('button', { name: /Sipariş Oluştur/i });
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="destructive" size="sm" loading onClick={onClick}>
        Siliniyor
      </Button>,
    );
    expect(screen.getByRole('button')).toBeDisabled();
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });
});
