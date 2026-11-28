import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PageHeader } from './PageHeader';

describe('PageHeader', () => {
  it('renders title, actions, back button and back link', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    const { rerender } = render(
      <PageHeader
        title="Sipariş #TZG-2491"
        description="Sipariş detayı"
        backLabel="Siparişlere Dön"
        onBack={onBack}
        primaryAction={<button type="button">Onayla</button>}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Siparişlere Dön' }));
    expect(onBack).toHaveBeenCalledTimes(1);

    rerender(<PageHeader title="Siparişler" backLabel="Ana Sayfa" backHref="/home" />);
    expect(screen.getByRole('link', { name: 'Ana Sayfa' })).toHaveAttribute('href', '/home');
  });
});
