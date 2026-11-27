import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { TextField } from './TextField';

const meta: Meta<typeof TextField> = {
  title: 'Components/Form/TextField',
  component: TextField,
};
export default meta;
type Story = StoryObj<typeof TextField>;

export const Default: Story = {
  args: { label: 'Ticari Ünvan', placeholder: 'Örn: Ayvalık Zeytin Evi' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Ticari Ünvan');
    await userEvent.type(input, 'Karaköy Fırını');
    await expect(input).toHaveValue('Karaköy Fırını');
  },
};
