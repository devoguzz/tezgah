import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { EmptyState } from './EmptyState';

const meta: Meta<typeof EmptyState> = {
  title: 'Components/Feedback/EmptyState',
  component: EmptyState,
};
export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  args: {
    title: 'Koleksiyon Boş',
    description: 'Bu kategoride henüz aktif ürün bulunmuyor.',
    actionLabel: 'Ürün Ekle',
    onAction: () => undefined,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Ürün Ekle' })).toBeInTheDocument();
  },
};
