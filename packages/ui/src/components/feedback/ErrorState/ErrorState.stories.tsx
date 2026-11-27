import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { ErrorState } from './ErrorState';

const meta: Meta<typeof ErrorState> = {
  title: 'Components/Feedback/ErrorState',
  component: ErrorState,
};
export default meta;
type Story = StoryObj<typeof ErrorState>;

export const Default: Story = {
  args: {
    title: 'Ödeme Geçidi Hatası',
    description: 'Banka provizyon servisi yanıt vermiyor.',
    errorCode: 'POS_503',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toBeInTheDocument();
  },
};
