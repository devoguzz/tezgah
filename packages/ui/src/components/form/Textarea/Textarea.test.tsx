import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('allows multi-line text input and displays validation errors', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Textarea label="Teslimat Notu" />);
    const area = screen.getByLabelText('Teslimat Notu');
    await user.type(area, 'Cam şişe dikkatli taşınmalı');
    expect(area).toHaveValue('Cam şişe dikkatli taşınmalı');

    rerender(<Textarea label="Teslimat Notu" error="Not çok uzun" disabled />);
    expect(screen.getByRole('alert')).toHaveTextContent('Not çok uzun');
  });
});
