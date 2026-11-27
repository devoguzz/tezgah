import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Timeline } from './Timeline';

const meta: Meta<typeof Timeline> = {
  title: 'Components/Data/Timeline',
  component: Timeline,
};
export default meta;
type Story = StoryObj<typeof Timeline>;

export const Default: Story = {
  args: {
    events: [
      { id: '1', title: 'Sipariş onaylandı', timestamp: '14:32', tone: 'success' },
      { id: '2', title: 'Ödeme alındı', timestamp: '14:30', tone: 'accent' },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Sipariş onaylandı')).toBeInTheDocument();
  },
};
