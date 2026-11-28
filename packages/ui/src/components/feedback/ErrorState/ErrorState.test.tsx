import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorState } from './ErrorState';

describe('ErrorState', () => {
  it('renders error code and triggers retry callback', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <ErrorState
        title="Bağlantı koptu"
        description="Kargo servisine ulaşılamadı."
        errorCode="ERR_504"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText('Kod: ERR_504')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tekrar Dene' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
