import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { DatePicker } from './DatePicker';

const meta: Meta<typeof DatePicker> = {
  title: 'Components/Form/DatePicker',
  component: DatePicker,
};
export default meta;
type Story = StoryObj<typeof DatePicker>;

export const Default: Story = {
  args: { label: 'Hasat Tarihi', defaultValue: '2026-11-27' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText('Hasat Tarihi')).toHaveValue('2026-11-27');
  },
};
