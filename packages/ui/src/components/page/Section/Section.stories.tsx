import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Section } from './Section';

const meta: Meta<typeof Section> = {
  title: 'Components/Page/Section',
  component: Section,
};
export default meta;
type Story = StoryObj<typeof Section>;

export const Default: Story = {
  args: {
    title: 'Tahsilat Özeti',
    description: 'Haftalık banka aktarımları',
    children: <p>Toplam: ₺42.800,00</p>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Tahsilat Özeti' })).toBeInTheDocument();
  },
};
