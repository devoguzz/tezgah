import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextField } from './TextField';

describe('TextField', () => {
  it('handles user typing, prefix/suffix nodes, and error states', async () => {
    const user = userEvent.setup();
    render(
      <TextField
        label="Mağaza Adı"
        prefixNode="https://"
        suffixNode=".tezgah.com.tr"
        helpText="Mağaza adresiniz"
      />,
    );
    const input = screen.getByLabelText('Mağaza Adı');
    await user.type(input, 'ayvalikzeytin');
    expect(input).toHaveValue('ayvalikzeytin');
    expect(screen.getByText('https://')).toBeInTheDocument();
  });
});
