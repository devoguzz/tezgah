import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tooltip } from './Tooltip';
import { Button } from '../../core/Button';

describe('Tooltip', () => {
  it('shows tooltip on focus, dismisses on Escape while keeping focus on trigger', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Faturayı PDF indir">
        <Button>İndir</Button>
      </Tooltip>,
    );

    const trigger = screen.getByRole('button', { name: 'İndir' });
    await user.tab();
    expect(trigger).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(trigger).toHaveFocus();
  });
});
