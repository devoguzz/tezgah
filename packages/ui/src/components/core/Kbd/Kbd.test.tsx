import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Kbd } from './Kbd';

describe('Kbd', () => {
  it('renders keyboard shortcut tag and handles click interaction', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Kbd onClick={onClick}>Ctrl+K</Kbd>);
    const kbd = screen.getByText('Ctrl+K');
    await user.click(kbd);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
