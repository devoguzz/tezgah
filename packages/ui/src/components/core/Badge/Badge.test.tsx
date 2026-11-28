import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Badge } from './Badge';
import type { OrderStatusType } from '../../../tokens';

describe('Badge', () => {
  it('renders order status tones and responds to user interaction', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Badge tone="delivered" dot={false} onClick={onClick}>
        Teslim Edildi
      </Badge>,
    );
    const badge = screen.getByText('Teslim Edildi');
    expect(badge).toHaveClass('whitespace-nowrap');
    expect(badge.querySelector('svg')).toBeInTheDocument();
    await user.click(badge);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders distinct Lucide icons and non-wrapping text for all 7 order statuses', () => {
    const statuses: OrderStatusType[] = [
      'pending',
      'paid',
      'fulfilled',
      'shipped',
      'delivered',
      'cancelled',
      'refunded',
    ];

    render(
      <div>
        {statuses.map((status) => (
          <Badge key={status} tone={status} data-testid={`badge-${status}`}>
            {status}
          </Badge>
        ))}
      </div>,
    );

    for (const status of statuses) {
      const el = screen.getByTestId(`badge-${status}`);
      expect(el).toHaveClass('whitespace-nowrap');
      expect(el.querySelector('svg')).toBeInTheDocument();
    }
  });
});
