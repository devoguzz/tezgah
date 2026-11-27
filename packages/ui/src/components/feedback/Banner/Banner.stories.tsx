import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Banner } from './Banner';

const meta: Meta<typeof Banner> = {
  title: 'Components/Feedback/Banner',
  component: Banner,
};
export default meta;
type Story = StoryObj<typeof Banner>;

export const Default: Story = {
  args: {
    tone: 'info',
    title: 'Kasım Hasat Dönemi',
    description: 'Yeni sezon zeytinyağı sevkiyatları başladı.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('status')).toBeInTheDocument();
  },
};
