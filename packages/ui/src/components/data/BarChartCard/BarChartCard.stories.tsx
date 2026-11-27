import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { BarChartCard } from './BarChartCard';

const meta: Meta<typeof BarChartCard> = {
  title: 'Components/Data/BarChartCard',
  component: BarChartCard,
};
export default meta;
type Story = StoryObj<typeof BarChartCard>;

export const Default: Story = {
  args: {
    title: 'Kategori Dağılımı',
    data: [
      { label: 'Erken Hasat', value: 92 },
      { label: 'Taş Baskı', value: 64 },
      { label: 'Sabun', value: 38 },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Kategori Dağılımı' })).toBeInTheDocument();
  },
};
