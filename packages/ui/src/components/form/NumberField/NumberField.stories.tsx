import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { NumberField } from './NumberField';

const meta: Meta<typeof NumberField> = {
  title: 'Components/Form/NumberField',
  component: NumberField,
};
export default meta;
type Story = StoryObj<typeof NumberField>;

export const Default: Story = {
  args: { label: 'Satış Fiyatı', currency: 'TRY', defaultValue: 680, step: 20 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Artır' }));
    await expect(canvas.getByLabelText('Satış Fiyatı')).toHaveValue(700);
  },
};
