import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select } from './Select';

describe('Select', () => {
  it('opens listbox and selects an option', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Select
        label="Para Birimi"
        defaultValue="TRY"
        onValueChange={onValueChange}
        options={[
          { value: 'TRY', label: 'Türk Lirası (TRY)' },
          { value: 'EUR', label: 'Avro (EUR)' },
        ]}
      />,
    );
    await user.click(screen.getByRole('combobox', { name: 'Para Birimi' }));
    await user.click(await screen.findByRole('option', { name: 'Avro (EUR)' }));
    expect(onValueChange).toHaveBeenCalledWith('EUR');
  });
});
