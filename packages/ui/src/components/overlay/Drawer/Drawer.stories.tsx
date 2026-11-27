import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { Drawer } from './Drawer';
import { Button } from '../../core/Button';

const meta: Meta<typeof Drawer> = {
  title: 'Components/Overlay/Drawer',
  component: Drawer,
};
export default meta;
type Story = StoryObj<typeof Drawer>;

function DrawerDemo(): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>Çekmeceyi Aç</Button>}
      title="Filtreler"
    >
      <p>Detaylı sipariş filtreleri</p>
    </Drawer>
  );
}

export const Default: Story = {
  render: () => <DrawerDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Çekmeceyi Aç' });
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
  },
};
