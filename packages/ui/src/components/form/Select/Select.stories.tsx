import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Select } from './Select';

const meta: Meta<typeof Select> = {
  title: 'Components/Form/Select',
  component: Select,
};
export default meta;
type Story = StoryObj<typeof Select>;

export const Default: Story = {
  args: {
    label: 'KDV Oranı',
    defaultValue: '1',
    options: [
      { value: '1', label: '%1 Temel Gıda' },
      { value: '10', label: '%10 İndirimli' },
      { value: '20', label: '%20 Genel' },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('combobox', { name: 'KDV Oranı' })).toBeInTheDocument();
  },
};
