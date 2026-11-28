import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { FileUpload } from './FileUpload';

const meta: Meta<typeof FileUpload> = {
  title: 'Components/Form/FileUpload',
  component: FileUpload,
};
export default meta;
type Story = StoryObj<typeof FileUpload>;

export const Default: Story = {
  args: {
    label: 'Vitrin Fotoğrafları',
    defaultFiles: [{ name: 'zeytinyagi-500ml.jpg', sizeBytes: 245000 }],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('zeytinyagi-500ml.jpg')).toBeInTheDocument();
  },
};
