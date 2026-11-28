import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Breadcrumbs } from './Breadcrumbs';

const meta: Meta<typeof Breadcrumbs> = {
  title: 'Components/Navigation/Breadcrumbs',
  component: Breadcrumbs,
};
export default meta;
type Story = StoryObj<typeof Breadcrumbs>;

export const Default: Story = {
  args: {
    items: [
      { label: 'Siparişler', href: '#orders' },
      { label: '#TZG-2491', current: true },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('#TZG-2491')).toHaveAttribute('aria-current', 'page');
  },
};
