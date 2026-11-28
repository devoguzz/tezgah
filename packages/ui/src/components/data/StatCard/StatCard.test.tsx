import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatCard } from './StatCard';

describe('StatCard', () => {
  it('formats percentage according to active locale (tr and en), separates changePercent and changeLabel with a tokenized gap, and applies trendSentiment colors', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <StatCard
        label="Aylık Ciro"
        value="₺128.400,00"
        changePercent={14.8}
        changeLabel="geçen aya göre"
        locale="tr"
      />,
    );
    await user.hover(screen.getByText('Aylık Ciro'));
    const positiveTr = screen.getByText('+%14,8');
    const changeLabelEl = screen.getByText('geçen aya göre');
    expect(positiveTr).toBeInTheDocument();
    expect(changeLabelEl).toBeInTheDocument();
    expect(positiveTr.parentElement).toHaveClass('gap-[var(--tz-space-2)]');
    expect(positiveTr).toHaveClass('text-[var(--tz-success-text)]');

    rerender(
      <StatCard label="Monthly Revenue" value="$128,400.00" changePercent={14.8} locale="en" />,
    );
    expect(screen.getByText('+14.8%')).toBeInTheDocument();

    // negative-is-good: a decrease (-2.1) should render with success (green) text
    rerender(
      <StatCard
        label="Kritik Stoklu Ürün"
        value="7"
        changePercent={-2.1}
        trendSentiment="negative-is-good"
        locale="tr"
      />,
    );
    const lowStockTrend = screen.getByText('-%2,1');
    expect(lowStockTrend).toBeInTheDocument();
    expect(lowStockTrend).toHaveClass('text-[var(--tz-success-text)]');
  });
});
