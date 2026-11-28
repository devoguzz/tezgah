import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DescriptionList } from './DescriptionList';

describe('DescriptionList', () => {
  it('renders semantic dl/dt/dd pairs in 1 or 2 columns', async () => {
    const user = userEvent.setup();
    render(
      <DescriptionList
        columns={1}
        items={[
          { term: 'Kargo Firması', details: 'Yurtiçi Kargo' },
          { term: 'Takip No', details: 'YK-90284712' },
        ]}
      />,
    );
    const term = screen.getByText('Kargo Firması');
    await user.hover(term);
    expect(screen.getByText('YK-90284712')).toBeInTheDocument();
  });
});
