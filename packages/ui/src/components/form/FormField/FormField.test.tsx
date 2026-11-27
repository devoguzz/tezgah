import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormField } from './FormField';

describe('FormField', () => {
  it('associates label, help text, and error alert with control input', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <FormField label="Mağaza Kodu" helpText="Benzersiz alt alan adı" required>
        {(props) => <input type="text" {...props} />}
      </FormField>,
    );
    const input = screen.getByLabelText(/Mağaza Kodu/i);
    await user.type(input, 'ayvalik');
    expect(input).toHaveValue('ayvalik');
    expect(screen.getByText('Benzersiz alt alan adı')).toBeInTheDocument();

    rerender(
      <FormField label="Mağaza Kodu" error="Bu kod kullanımda">
        {(props) => <input type="text" {...props} />}
      </FormField>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Bu kod kullanımda');
  });
});
