import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { PageHeader } from './PageHeader';
import { Button } from '../../core/Button';

const meta: Meta<typeof PageHeader> = {
  title: 'Components/Page/PageHeader',
  component: PageHeader,
};
export default meta;
type Story = StoryObj<typeof PageHeader>;

export const Default: Story = {
  args: {
    title: 'Ürün Kataloğu',
    description: 'Mağaza vitrininde satışa sunulan aktif ürünler.',
    primaryAction: <Button>Yeni Ürün</Button>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Ürün Kataloğu' })).toBeInTheDocument();
  },
};
