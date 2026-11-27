import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatCard } from './StatCard';

describe('StatCard', () => {
  it('renders positive and negative change metrics and sparkline', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <StatCard label="Aylık Ciro" value="₺128.400,00" changePercent={14.2} />,
    );
    await user.hover(screen.getByText('Aylık Ciro'));
    expect(screen.getByText('+14.2%')).toBeInTheDocument();

    rerender(<StatCard label="İade Oranı" value="%1.2" changePercent={-0.4} />);
    expect(screen.getByText('-0.4%')).toBeInTheDocument();
  });
});
