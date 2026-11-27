import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { Dialog } from './Dialog';
import { Button } from '../../core/Button';

const meta: Meta<typeof Dialog> = {
  title: 'Components/Overlay/Dialog',
  component: Dialog,
};
export default meta;
type Story = StoryObj<typeof Dialog>;

function DialogStoryDemo(): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>Dialog Aç</Button>}
      title="Stok Güncelle"
      description="Depo stok miktarını düzenleyin."
    >
      <p>Mevcut stok: 140 adet</p>
    </Dialog>
  );
}

export const Default: Story = {
  render: () => <DialogStoryDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Dialog Aç' });
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
  },
};
