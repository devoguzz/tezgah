import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('triggers click handler with accessible aria-label', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<IconButton aria-label="Mağaza ayarları" icon={<span>⚙</span>} onClick={onClick} />);
    await user.click(screen.getByRole('button', { name: 'Mağaza ayarları' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
