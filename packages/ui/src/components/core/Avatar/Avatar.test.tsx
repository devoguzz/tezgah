import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('renders fallback text across sizes and handles hover interaction', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Avatar alt="Ayvalık Zeytin Evi" fallback="AZ" size="sm" />);
    const fb = screen.getByText('AZ');
    await user.hover(fb);
    expect(fb).toBeInTheDocument();

    rerender(<Avatar alt="Ayvalık Zeytin Evi" fallback="AZ" size="lg" />);
    expect(screen.getByText('AZ')).toBeInTheDocument();
  });
});
