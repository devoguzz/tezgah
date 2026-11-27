import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Kbd } from './Kbd';

const meta: Meta<typeof Kbd> = {
  title: 'Components/Core/Kbd',
  component: Kbd,
};
export default meta;
type Story = StoryObj<typeof Kbd>;

export const Default: Story = {
  args: { children: 'Ctrl+K' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Ctrl+K')).toBeInTheDocument();
  },
};
