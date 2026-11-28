import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RadioGroup } from './RadioGroup';

describe('RadioGroup', () => {
  it('changes selected radio option via click interaction', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        label="Kargo Yöntemi"
        defaultValue="std"
        onValueChange={onValueChange}
        options={[
          { value: 'std', label: 'Standart Kargo', description: '2-3 iş günü' },
          { value: 'exp', label: 'Aynı Gün Kurye', description: 'İstanbul içi' },
        ]}
      />,
    );
    await user.click(screen.getByRole('radio', { name: 'Aynı Gün Kurye' }));
    expect(onValueChange).toHaveBeenCalledWith('exp');
  });
});
