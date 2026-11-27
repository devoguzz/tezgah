import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { TopBar } from './TopBar';

const meta: Meta<typeof TopBar> = {
  title: 'Components/Navigation/TopBar',
  component: TopBar,
};
export default meta;
type Story = StoryObj<typeof TopBar>;

export const Default: Story = {
  args: { storeName: 'Ayvalık Zeytin & Sabun Evi' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Ayvalık Zeytin & Sabun Evi')).toBeInTheDocument();
  },
};
