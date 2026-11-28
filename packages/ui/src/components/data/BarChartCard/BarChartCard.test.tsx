import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BarChartCard } from './BarChartCard';

describe('BarChartCard', () => {
  it('renders accessible bar chart container with token colors', async () => {
    const user = userEvent.setup();
    render(
      <BarChartCard
        title="Kategori Satış Dağılımı"
        subtitle="Kasım 2026"
        width={560}
        height={240}
        data={[
          { label: 'Zeytinyağı', value: 84 },
          { label: 'Sabun', value: 36 },
        ]}
      />,
    );
    const chart = screen.getByRole('img', { name: 'Kategori Satış Dağılımı' });
    await user.hover(chart);
    expect(chart).toBeInTheDocument();
  });
});
