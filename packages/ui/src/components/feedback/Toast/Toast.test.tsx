import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toast } from './Toast';

describe('Toast', () => {
  it('triggers action button and close callback', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <Toast
        open={true}
        onOpenChange={onOpenChange}
        title="Sipariş kaydedildi"
        description="Fatura oluşturuldu"
        tone="success"
        actionLabel="Görüntüle"
        onAction={onAction}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Görüntüle' }));
    expect(onAction).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Kapat' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
