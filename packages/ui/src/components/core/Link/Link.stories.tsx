import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Link } from './Link';

const meta: Meta<typeof Link> = {
  title: 'Components/Core/Link',
  component: Link,
};
export default meta;
type Story = StoryObj<typeof Link>;

export const Default: Story = {
  args: { href: '#orders', children: 'Sipariş Listesine Git', variant: 'accent' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'Sipariş Listesine Git' })).toBeInTheDocument();
  },
};
