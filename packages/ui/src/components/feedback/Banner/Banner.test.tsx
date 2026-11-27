import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Banner } from './Banner';

describe('Banner', () => {
  it('renders semantic tones and triggers onDismiss callback on click', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(
      <Banner
        tone="warning"
        title="Stok azaldı"
        description="Erken Hasat 5L ürününde 3 adet kaldı."
        action={<button type="button">Stok Ekle</button>}
        onDismiss={onDismiss}
      />,
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Bildirimi kapat' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
