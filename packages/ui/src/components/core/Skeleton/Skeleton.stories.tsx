import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Skeleton } from './Skeleton';

const meta: Meta<typeof Skeleton> = {
  title: 'Components/Core/Skeleton',
  component: Skeleton,
};
export default meta;
type Story = StoryObj<typeof Skeleton>;

export const Default: Story = {
  args: { label: 'Kart yükleniyor', className: 'w-48 h-8' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('status', { name: 'Kart yükleniyor' })).toBeInTheDocument();
  },
};
