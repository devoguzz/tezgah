import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox } from './Combobox';

describe('Combobox', () => {
  it('filters options by search query, shows empty state, and selects item', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Combobox
        label="Şehir Seçimi"
        onValueChange={onValueChange}
        options={[
          { value: 'ist', label: 'İstanbul' },
          { value: 'izm', label: 'İzmir' },
        ]}
      />,
    );
    const trigger = screen.getByRole('combobox', { name: 'Şehir Seçimi' });
    await user.click(trigger);
    const searchInput = screen.getByPlaceholderText('Ara...');
    await user.type(searchInput, 'Yok');
    expect(screen.getByText('Sonuç bulunamadı.')).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'İzmir');
    await user.click(screen.getByRole('option', { name: 'İzmir' }));
    expect(onValueChange).toHaveBeenCalledWith('izm');
  });
});
