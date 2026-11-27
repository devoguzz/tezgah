import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders empty message and invokes primary action on click', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <EmptyState
        title="Henüz sipariş yok"
        description="İlk siparişiniz geldiğinde burada görünecek."
        actionLabel="Sipariş Ekle"
        onAction={onAction}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Sipariş Ekle' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
