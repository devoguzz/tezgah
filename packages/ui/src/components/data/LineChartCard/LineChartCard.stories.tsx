import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { LineChartCard } from './LineChartCard';

const meta: Meta<typeof LineChartCard> = {
  title: 'Components/Data/LineChartCard',
  component: LineChartCard,
};
export default meta;
type Story = StoryObj<typeof LineChartCard>;

export const Default: Story = {
  args: {
    title: 'Aylık Ciro Grafiği',
    data: [
      { label: 'Eyl', value: 140 },
      { label: 'Eki', value: 210 },
      { label: 'Kas', value: 284 },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Aylık Ciro Grafiği' })).toBeInTheDocument();
  },
};
