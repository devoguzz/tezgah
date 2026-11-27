import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { CommandPalette } from './CommandPalette';
import { Button } from '../../core/Button';

const meta: Meta<typeof CommandPalette> = {
  title: 'Components/Overlay/CommandPalette',
  component: CommandPalette,
};
export default meta;
type Story = StoryObj<typeof CommandPalette>;

function PaletteDemo(): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <CommandPalette
      open={open}
      onOpenChange={setOpen}
      trigger={<Button variant="secondary">Komut Paletini Aç (Ctrl+K)</Button>}
      commands={[
        { id: '1', label: 'Siparişlere Git', group: 'Gezinme', onSelect: () => undefined },
      ]}
    />
  );
}

export const Default: Story = {
  render: () => <PaletteDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /Komut Paletini Aç/i });
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
  },
};
