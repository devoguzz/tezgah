import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Breadcrumbs } from './Breadcrumbs';

describe('Breadcrumbs', () => {
  it('renders breadcrumb trail with aria-current on active page and focusable parent links', async () => {
    const user = userEvent.setup();
    render(
      <Breadcrumbs
        items={[
          { label: 'Katalog', href: '#catalog' },
          { label: 'Zeytinyağı', current: true },
        ]}
      />,
    );
    const parentLink = screen.getByRole('link', { name: 'Katalog' });
    await user.tab();
    expect(parentLink).toHaveFocus();
    expect(screen.getByText('Zeytinyağı')).toHaveAttribute('aria-current', 'page');
  });
});
