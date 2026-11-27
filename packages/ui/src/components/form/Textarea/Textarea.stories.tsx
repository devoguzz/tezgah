import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { Textarea } from './Textarea';

const meta: Meta<typeof Textarea> = {
  title: 'Components/Form/Textarea',
  component: Textarea,
};
export default meta;
type Story = StoryObj<typeof Textarea>;

export const Default: Story = {
  args: { label: 'Ürün Hikâyesi', helpText: 'Üretim sürecini kısaca anlatın' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Ürün Hikâyesi');
    await userEvent.type(input, 'Soğuk sıkım zeytinyağı.');
    await expect(input).toHaveValue('Soğuk sıkım zeytinyağı.');
  },
};
