import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Divider } from './Divider';

describe('Divider', () => {
  it('renders horizontal and vertical separators', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Divider orientation="horizontal" />);
    const sep = screen.getByRole('separator');
    await user.hover(sep);
    expect(sep).toHaveAttribute('data-orientation', 'horizontal');

    rerender(<Divider orientation="vertical" />);
    expect(screen.getByRole('separator')).toHaveAttribute('data-orientation', 'vertical');
  });
});
