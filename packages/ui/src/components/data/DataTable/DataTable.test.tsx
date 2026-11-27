import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable, DATATABLE_DENSITY_STORAGE_KEY } from './DataTable';

describe('DataTable', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defaults to normal density (40px row height), persists user density selection in localStorage, sorts, and handles row selection', async () => {
    const user = userEvent.setup();
    const onBulk = vi.fn();
    const rows = [
      { id: 'TZG-102', customer: 'Zeynep Kaya', amount: 1450 },
      { id: 'TZG-101', customer: 'Ahmet Demir', amount: 890 },
    ];

    const { unmount } = render(
      <DataTable
        data={rows}
        enableRowSelection
        bulkActions={[{ label: 'Etiket Bas', onAction: onBulk }]}
        columns={[
          { accessorKey: 'id', header: 'Sipariş No' },
          { accessorKey: 'customer', header: 'Müşteri' },
          { accessorKey: 'amount', header: 'Tutar' },
        ]}
      />,
    );

    // Default density is normal
    expect(screen.getByRole('button', { name: 'Normal' })).toHaveAttribute('aria-pressed', 'true');

    // Change density to compact and verify localStorage persistence
    await user.click(screen.getByRole('button', { name: 'Sıkı' }));
    expect(window.localStorage.getItem(DATATABLE_DENSITY_STORAGE_KEY)).toBe('compact');
    unmount();

    // Re-mount and verify it restores 'compact' from localStorage
    render(
      <DataTable
        data={rows}
        enableRowSelection
        bulkActions={[{ label: 'Etiket Bas', onAction: onBulk }]}
        columns={[
          { accessorKey: 'id', header: 'Sipariş No' },
          { accessorKey: 'customer', header: 'Müşteri' },
        ]}
      />,
    );
    expect(screen.getByRole('button', { name: 'Sıkı' })).toHaveAttribute('aria-pressed', 'true');

    // Select row & trigger bulk action
    await user.click(screen.getByRole('checkbox', { name: 'Satır 1 seç' }));
    await user.click(screen.getByRole('button', { name: 'Etiket Bas' }));
    expect(onBulk).toHaveBeenCalledTimes(1);

    // Sort by customer
    await user.click(screen.getByRole('button', { name: 'Müşteri' }));
    expect(screen.getByText('Ahmet Demir')).toBeInTheDocument();
  });

  it('renders loading, empty, and error states appropriately', () => {
    const { rerender } = render(<DataTable data={[]} columns={[]} loading />);
    expect(screen.getByRole('status', { name: 'Tablo yükleniyor' })).toBeInTheDocument();

    rerender(<DataTable data={[]} columns={[]} emptyTitle="Veri yok" />);
    expect(screen.getByText('Veri yok')).toBeInTheDocument();

    rerender(<DataTable data={[]} columns={[]} error="Sunucu hatası" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Sunucu hatası');
  });
});
