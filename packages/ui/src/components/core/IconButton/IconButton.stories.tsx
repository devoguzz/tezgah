import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { Settings } from 'lucide-react';
import { IconButton } from './IconButton';

const meta: Meta<typeof IconButton> = {
  title: 'Components/Core/IconButton',
  component: IconButton,
};
export default meta;
type Story = StoryObj<typeof IconButton>;

export const Default: Story = {
  args: {
    'aria-label': 'Ayarları aç',
    icon: <Settings className="w-4 h-4" strokeWidth={1.5} />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: 'Ayarları aç' });
    await userEvent.click(btn);
    await expect(btn).toBeEnabled();
  },
};
