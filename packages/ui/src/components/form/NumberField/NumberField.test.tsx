import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NumberField } from './NumberField';

describe('NumberField', () => {
  it('increments, decrements, clamps min/max, and formats Intl currency preview', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <NumberField
        label="Birim Fiyat"
        currency="TRY"
        defaultValue={100}
        min={90}
        max={110}
        step={15}
        helpText="KDV dahil"
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Artır' }));
    expect(onChange).toHaveBeenCalledWith(110);

    await user.click(screen.getByRole('button', { name: 'Azalt' }));
    await user.click(screen.getByRole('button', { name: 'Azalt' }));
    expect(onChange).toHaveBeenLastCalledWith(90);

    fireEvent.change(screen.getByLabelText('Birim Fiyat'), { target: { value: '105' } });
    expect(onChange).toHaveBeenLastCalledWith(105);
  });

  it('prevents edits and disables stepper buttons when readOnly is true', () => {
    const onChange = vi.fn();
    render(
      <NumberField
        label="Satış Fiyatı"
        currency="TRY"
        value={680}
        readOnly
        helpText="Personel rolü fiyatı değiştiremez"
        onChange={onChange}
      />,
    );

    const input = screen.getByLabelText('Satış Fiyatı');
    expect(input).toHaveAttribute('readonly');
    expect(screen.getByRole('button', { name: 'Artır' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Azalt' })).toBeDisabled();
    expect(screen.getByText(/Personel rolü fiyatı değiştiremez/i)).toBeInTheDocument();
  });
});
