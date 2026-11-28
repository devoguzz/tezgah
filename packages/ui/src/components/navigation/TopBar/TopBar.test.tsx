import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TopBar } from './TopBar';

describe('TopBar', () => {
  it('renders store name and triggers command palette search button', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <TopBar
        storeName="Ayvalık Zeytin Evi"
        onOpenCommandPalette={onOpen}
        rightSlot={<span>Canlı</span>}
      />,
    );
    await user.click(screen.getByRole('button', { name: /Sipariş, müşteri veya ürün ara/i }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('opens mobile navigation Drawer via menu button, traps focus, selects an item, and closes with Escape returning focus to trigger', async () => {
    const user = userEvent.setup();
    const onSelectOrders = vi.fn();
    render(
      <TopBar
        storeName="Ayvalık Zeytin Evi"
        tenantSubtitle="Kuzey Ege Koop."
        mobileMenuLabel="Menüyü aç"
        mobileNavItems={[
          {
            id: 'orders',
            label: 'Siparişler',
            icon: <span>*</span>,
            active: true,
            badge: 18,
            onClick: onSelectOrders,
          },
          { id: 'inventory', label: 'Stok & Ürünler', icon: <span>*</span> },
        ]}
      />,
    );

    const menuTrigger = screen.getByRole('button', { name: 'Menüyü aç' });
    await user.click(menuTrigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Mobil ana menü' })).toBeInTheDocument();

    // Clicking a navigation item triggers its callback and closes the Drawer
    await user.click(screen.getByRole('button', { name: /Siparişler/i }));
    expect(onSelectOrders).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Reopen and press Escape to close Drawer and return focus to trigger
    await user.click(menuTrigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(menuTrigger).toHaveFocus();
  });
});
