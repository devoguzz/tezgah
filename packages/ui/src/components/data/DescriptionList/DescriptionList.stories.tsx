import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { DescriptionList } from './DescriptionList';

const meta: Meta<typeof DescriptionList> = {
  title: 'Components/Data/DescriptionList',
  component: DescriptionList,
};
export default meta;
type Story = StoryObj<typeof DescriptionList>;

export const Default: Story = {
  args: {
    items: [
      { term: 'Müşteri', details: 'Elif Yalçınkaya' },
      { term: 'Teslimat Adresi', details: 'Moda, Kadıköy / İstanbul' },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Elif Yalçınkaya')).toBeInTheDocument();
  },
};
