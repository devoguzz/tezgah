import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Avatar } from './Avatar';

const meta: Meta<typeof Avatar> = {
  title: 'Components/Core/Avatar',
  component: Avatar,
};
export default meta;
type Story = StoryObj<typeof Avatar>;

export const Default: Story = {
  args: { alt: 'Ayvalık Zeytin Evi', fallback: 'AZ', size: 'md' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('AZ')).toBeInTheDocument();
  },
};
