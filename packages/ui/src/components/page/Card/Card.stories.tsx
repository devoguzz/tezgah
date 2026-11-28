import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Card } from './Card';

const meta: Meta<typeof Card> = {
  title: 'Components/Page/Card',
  component: Card,
};
export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: {
    title: 'Kargo Bilgisi',
    subtitle: 'Yurtiçi Kargo Anlaşmalı Gönderim',
    children: <p>Standart teslimat süresi 1-2 iş günüdür.</p>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Kargo Bilgisi' })).toBeInTheDocument();
  },
};
