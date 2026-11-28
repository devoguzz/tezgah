import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LineChartCard } from './LineChartCard';

describe('LineChartCard', () => {
  it('renders accessible line chart container with title and subtitle', async () => {
    const user = userEvent.setup();
    render(
      <LineChartCard
        title="Haftalık Sipariş Trendi"
        subtitle="Son 7 gün"
        width={560}
        height={240}
        data={[
          { label: 'Pzt', value: 12 },
          { label: 'Sal', value: 19 },
        ]}
      />,
    );
    const chart = screen.getByRole('img', { name: 'Haftalık Sipariş Trendi' });
    await user.hover(chart);
    expect(chart).toBeInTheDocument();
  });
});
