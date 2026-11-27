import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Section } from './Section';

describe('Section', () => {
  it('renders semantic section with title, description, and interactive action', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <Section
        title="Teslimat Bilgileri"
        description="Kargo ve alıcı özeti"
        action={
          <button type="button" onClick={onAction}>
            Düzenle
          </button>
        }
      >
        <p>İçerik</p>
      </Section>,
    );
    await user.click(screen.getByRole('button', { name: 'Düzenle' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
