import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { Combobox } from './Combobox';

const meta: Meta<typeof Combobox> = {
  title: 'Components/Form/Combobox',
  component: Combobox,
};
export default meta;
type Story = StoryObj<typeof Combobox>;

export const Default: Story = {
  args: {
    label: 'Depo Seçimi',
    options: [
      { value: 'ayv', label: 'Ayvalık Merkez Depo' },
      { value: 'ist', label: 'İstanbul Tuzla Lojistik' },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('combobox', { name: 'Depo Seçimi' });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  },
};
