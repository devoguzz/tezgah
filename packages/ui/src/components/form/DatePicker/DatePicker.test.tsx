import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DatePicker } from './DatePicker';

describe('DatePicker', () => {
  it('updates ISO date value on user change', () => {
    const onChange = vi.fn();
    render(<DatePicker label="Sevk Tarihi" defaultValue="2026-11-27" onChange={onChange} />);
    const input = screen.getByLabelText('Sevk Tarihi');
    fireEvent.change(input, { target: { value: '2026-12-15' } });
    expect(onChange).toHaveBeenCalledWith('2026-12-15');
    expect(input).toHaveValue('2026-12-15');
  });
});
