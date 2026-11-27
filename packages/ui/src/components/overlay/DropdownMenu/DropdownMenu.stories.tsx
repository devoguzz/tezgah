import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { DropdownMenu } from './DropdownMenu';
import { Button } from '../../core/Button';

const meta: Meta<typeof DropdownMenu> = {
  title: 'Components/Overlay/DropdownMenu',
  component: DropdownMenu,
};
export default meta;
type Story = StoryObj<typeof DropdownMenu>;

export const Default: Story = {
  render: () => (
    <DropdownMenu
      trigger={<Button variant="secondary">Seçenekler</Button>}
      items={[
        { id: '1', label: 'Barkod Yazdır', shortcut: 'Ctrl+P' },
        { id: '2', label: 'İade Başlat', destructive: true },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Seçenekler' });
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
  },
};
