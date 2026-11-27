import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { Tooltip } from './Tooltip';
import { Button } from '../../core/Button';

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Overlay/Tooltip',
  component: Tooltip,
};
export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Default: Story = {
  render: () => (
    <Tooltip content="E-Arşiv Fatura İndir">
      <Button variant="secondary">Fatura</Button>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: 'Fatura' });
    await userEvent.hover(btn);
    await expect(btn).toBeEnabled();
  },
};
