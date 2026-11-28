import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Spinner } from './Spinner';

const meta: Meta<typeof Spinner> = {
  title: 'Components/Core/Spinner',
  component: Spinner,
};
export default meta;
type Story = StoryObj<typeof Spinner>;

export const Default: Story = {
  args: { size: 'md', label: 'Siparişler yükleniyor' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('status', { name: 'Siparişler yükleniyor' })).toBeInTheDocument();
  },
};
