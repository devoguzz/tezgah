import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Badge } from './Badge';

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
    await user.click(badge);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
