import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Divider } from './Divider';

const meta: Meta<typeof Divider> = {
  title: 'Components/Core/Divider',
  component: Divider,
};
export default meta;
type Story = StoryObj<typeof Divider>;

export const Default: Story = {
  args: { orientation: 'horizontal' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('separator')).toBeInTheDocument();
  },
};
