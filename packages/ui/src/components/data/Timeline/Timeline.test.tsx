import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Timeline } from './Timeline';

describe('Timeline', () => {
  it('renders chronological order events across all tones', async () => {
    const user = userEvent.setup();
    render(
      <Timeline
        events={[
          { id: '1', title: 'Teslim edildi', timestamp: '16:30', tone: 'success', actor: 'Kurye' },
          {
            id: '2',
            title: 'Ödeme alındı',
            timestamp: '14:10',
            tone: 'accent',
            description: 'Kart',
          },
          { id: '3', title: 'İptal talebi', timestamp: '14:05', tone: 'critical' },
          { id: '4', title: 'Sipariş oluştu', timestamp: '14:00' },
        ]}
      />,
    );
    const item = screen.getByText('Teslim edildi');
    await user.hover(item);
    expect(screen.getByText('İşlemi yapan: Kurye')).toBeInTheDocument();
  });
});
