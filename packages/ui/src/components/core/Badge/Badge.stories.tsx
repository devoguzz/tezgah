import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Badge } from './Badge';

const meta: Meta<typeof Badge> = {
  title: 'Components/Core/Badge',
  component: Badge,
};
export default meta;
type Story = StoryObj<typeof Badge>;

export const OrderPaid: Story = {
  args: { tone: 'paid', children: 'Ödendi' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Ödendi')).toBeInTheDocument();
  },
};
