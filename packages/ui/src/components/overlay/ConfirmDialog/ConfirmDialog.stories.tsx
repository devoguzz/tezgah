import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { ConfirmDialog } from './ConfirmDialog';
import { Button } from '../../core/Button';

const meta: Meta<typeof ConfirmDialog> = {
  title: 'Components/Overlay/ConfirmDialog',
  component: ConfirmDialog,
};
export default meta;
type Story = StoryObj<typeof ConfirmDialog>;

function ConfirmDemo(): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="destructive">Kaydı Sil</Button>}
      title="Ürünü Sil"
      description="Bu ürün katalogdan kaldırılacak."
      onConfirm={() => undefined}
    />
  );
}

export const Default: Story = {
  render: () => <ConfirmDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Kaydı Sil' });
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
  },
};
