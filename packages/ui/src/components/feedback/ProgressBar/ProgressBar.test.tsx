import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it('renders progress percentage across tones', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<ProgressBar value={80} label="Stok Doluluk" tone="success" />);
    const bar = screen.getByRole('progressbar', { name: 'Stok Doluluk' });
    await user.hover(bar);
    expect(screen.getByText('%80')).toBeInTheDocument();

    rerender(<ProgressBar value={40} label="Stok Doluluk" tone="warning" />);
    expect(screen.getByText('%40')).toBeInTheDocument();

    rerender(<ProgressBar value={95} label="Stok Doluluk" tone="critical" />);
    expect(screen.getByText('%95')).toBeInTheDocument();
  });
});
