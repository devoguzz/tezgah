import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from 'storybook/test';
import { DataTable } from './DataTable';

const meta: Meta<typeof DataTable> = {
  title: 'Components/Data/DataTable',
  component: DataTable,
};
export default meta;
type Story = StoryObj<typeof DataTable<{ id: string; customer: string; total: string }>>;

export const Default: Story = {
  args: {
    data: [
      { id: 'TZG-101', customer: 'Zeynep Karahan', total: '₺1.950,00' },
      { id: 'TZG-102', customer: 'Ahmet Çeliktaş', total: '₺1.420,00' },
    ],
    columns: [
      { accessorKey: 'id', header: 'Sipariş No' },
      { accessorKey: 'customer', header: 'Müşteri' },
      { accessorKey: 'total', header: 'Tutar' },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const compactBtn = canvas.getByRole('button', { name: 'Sıkı' });
    await userEvent.click(compactBtn);
    await expect(compactBtn).toHaveAttribute('aria-pressed', 'true');
  },
};
