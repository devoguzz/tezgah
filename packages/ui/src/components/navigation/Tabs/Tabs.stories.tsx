import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { Tabs } from './Tabs';

const meta: Meta<typeof Tabs> = {
  title: 'Components/Navigation/Tabs',
  component: Tabs,
};
export default meta;
type Story = StoryObj<typeof Tabs>;

export const Default: Story = {
  args: {
    items: [
      { value: '1', label: 'Aktif Ürünler', badgeCount: 24, content: <p>Aktif katalog</p> },
      { value: '2', label: 'Taslaklar', badgeCount: 2, content: <p>Taslak ürünler</p> },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: /Taslaklar/i }));
    await expect(canvas.getByText('Taslak ürünler')).toBeInTheDocument();
  },
};
