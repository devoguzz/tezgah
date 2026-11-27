import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { StatCard } from './StatCard';

const meta: Meta<typeof StatCard> = {
  title: 'Components/Data/StatCard',
  component: StatCard,
};
export default meta;
type Story = StoryObj<typeof StatCard>;

export const Default: Story = {
  args: { label: 'Günlük Net Satış', value: '₺24.850,00', changePercent: 11.4 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('₺24.850,00')).toBeInTheDocument();
  },
};
