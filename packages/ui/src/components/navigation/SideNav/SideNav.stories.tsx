import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { ShoppingBag, Package } from 'lucide-react';
import { SideNav } from './SideNav';

const meta: Meta<typeof SideNav> = {
  title: 'Components/Navigation/SideNav',
  component: SideNav,
};
export default meta;
type Story = StoryObj<typeof SideNav>;

export const Default: Story = {
  args: {
    brandName: 'Tezgah',
    tenantSubtitle: 'Ayvalık Zeytin Evi',
    items: [
      {
        id: '1',
        label: 'Siparişler',
        badge: 12,
        active: true,
        icon: <ShoppingBag className="w-4 h-4" />,
      },
      { id: '2', label: 'Ürünler', icon: <Package className="w-4 h-4" /> },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Menüyü daralt' }));
    await expect(canvas.getByRole('button', { name: 'Menüyü genişlet' })).toBeInTheDocument();
  },
};
