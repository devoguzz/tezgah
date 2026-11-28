import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SideNav } from './SideNav';

describe('SideNav', () => {
  it('collapses and expands navigation sidebar and invokes item click', async () => {
    const user = userEvent.setup();
    const onItemClick = vi.fn();
    render(
      <SideNav
        brandName="Tezgah"
        tenantSubtitle="Ayvalık Zeytin Evi"
        items={[
          {
            id: 'orders',
            label: 'Siparişler',
            badge: 8,
            active: true,
            icon: <span>📦</span>,
            onClick: onItemClick,
          },
        ]}
      />,
    );

    await user.click(screen.getByRole('button', { name: /Siparişler/i }));
    expect(onItemClick).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Menüyü daralt' }));
    expect(screen.getByRole('button', { name: 'Menüyü genişlet' })).toBeInTheDocument();
  });
});
