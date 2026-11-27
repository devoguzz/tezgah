import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Card } from './Card';

describe('Card', () => {
  it('renders shadowless bordered card with header action and footer', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <Card
        title="Fiyatlandırma"
        subtitle="KDV dahil satış fiyatı"
        headerAction={
          <button type="button" onClick={onAction}>
            Güncelle
          </button>
        }
        footer={<span>Son güncelleme: Bugün</span>}
      >
        <p>₺680,00</p>
      </Card>,
    );
    await user.click(screen.getByRole('button', { name: 'Güncelle' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Son güncelleme: Bugün')).toBeInTheDocument();
  });
});
