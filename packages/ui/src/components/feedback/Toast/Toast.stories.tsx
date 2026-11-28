import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { Toast } from './Toast';

const meta: Meta<typeof Toast> = {
  title: 'Components/Feedback/Toast',
  component: Toast,
};
export default meta;
type Story = StoryObj<typeof Toast>;

export const Default: Story = {
  args: {
    open: true,
    onOpenChange: () => undefined,
    title: 'Kargo etiketi oluşturuldu',
    tone: 'success',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Kargo etiketi oluşturuldu')).toBeInTheDocument();
  },
};
