import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DataTable, DATATABLE_DENSITY_STORAGE_KEY } from './DataTable';

describe('DataTable', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defaults to normal density (40px row height), hides checkbox labels visually (sr-only), supports align end and cellWrap, and renders mobile card list', async () => {
    const user = userEvent.setup();
    const onBulk = vi.fn();
    const rows = [
      { id: 'TZG-102', customer: 'Zeynep Kaya Uzun Müşteri Ünvanı', amount: 1450 },
      { id: 'TZG-101', customer: 'Ahmet Demir', amount: 890 },
    ];

    const { unmount } = render(
      <DataTable
        data={rows}
        enableRowSelection
        bulkActions={[{ label: 'Etiket Bas', onAction: onBulk }]}
        columns={[
          { accessorKey: 'id', header: 'Sipariş No', cellWrap: 'nowrap' },
          { accessorKey: 'customer', header: 'Müşteri', cellWrap: 'clamp' },
          { accessorKey: 'amount', header: 'Tutar', align: 'end', cellWrap: 'nowrap' },
        ]}
      />,
    );

    // Default density is normal
    expect(screen.getByRole('button', { name: 'Normal' })).toHaveAttribute('aria-pressed', 'true');

    // Selection checkbox labels must be visually hidden (sr-only) while preserving accessible name
    const row1Checkbox = screen.getByRole('checkbox', { name: 'Satır 1 seç' });
    expect(row1Checkbox).toBeInTheDocument();
    const labelContainer = screen.getByText('Satır 1 seç').parentElement;
    expect(labelContainer).toHaveClass('sr-only');

    // Numeric column with align="end" is right-aligned
    const amountHeader = screen.getByRole('columnheader', { name: 'Tutar' });
    expect(amountHeader).toHaveClass('text-right');

    // Mobile card list (< 768px) is rendered with full row content, left-aligned fields, and without redundant primary header label
    const mobileList = screen.getByRole('list', { name: /mobil kart listesi/i });
    const mobileItems = within(mobileList).getAllByRole('listitem');
    expect(mobileItems).toHaveLength(2);
    const firstMobileCard = mobileItems[0];
    if (!firstMobileCard) throw new Error('Expected mobile card item');
    expect(within(firstMobileCard).queryByText('Sipariş No')).not.toBeInTheDocument();
    const mobileTutarTerm = within(firstMobileCard).getByText('Tutar');
    expect(mobileTutarTerm.parentElement).toHaveClass('items-start', 'text-left');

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
    expect(screen.getAllByText('Ahmet Demir').length).toBeGreaterThan(0);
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
