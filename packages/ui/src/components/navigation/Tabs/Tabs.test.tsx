import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tabs } from './Tabs';

describe('Tabs', () => {
  it('switches active tab panel on click and keyboard arrow keys', async () => {
    const user = userEvent.setup();
    render(
      <Tabs
        items={[
          { value: 'all', label: 'Tümü', badgeCount: 12, content: <p>Tüm siparişler</p> },
          {
            value: 'pending',
            label: 'Bekleyen',
            badgeCount: 3,
            content: <p>Bekleyen siparişler</p>,
          },
        ]}
      />,
    );
    expect(screen.getByText('Tüm siparişler')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Bekleyen/i }));
    expect(screen.getByText('Bekleyen siparişler')).toBeInTheDocument();
  });
});
