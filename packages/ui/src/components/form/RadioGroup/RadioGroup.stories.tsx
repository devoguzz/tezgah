import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { RadioGroup } from './RadioGroup';

const meta: Meta<typeof RadioGroup> = {
  title: 'Components/Form/RadioGroup',
  component: RadioGroup,
};
export default meta;
type Story = StoryObj<typeof RadioGroup>;

export const Default: Story = {
  args: {
    label: 'Gönderim Tipi',
    defaultValue: 'kargo',
    options: [
      { value: 'kargo', label: 'Anlaşmalı Kargo' },
      { value: 'magaza', label: 'Mağazadan Teslim' },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const radio = canvas.getByRole('radio', { name: 'Mağazadan Teslim' });
    await userEvent.click(radio);
    await expect(radio).toBeChecked();
  },
};
