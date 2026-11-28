import type { Meta, StoryObj } from '@storybook/react';
import { within, expect } from 'storybook/test';
import { FormField } from './FormField';

const meta: Meta<typeof FormField> = {
  title: 'Components/Form/FormField',
  component: FormField,
};
export default meta;
type Story = StoryObj<typeof FormField>;

export const WithError: Story = {
  render: () => (
    <FormField label="Vergi Numarası" error="Vergi numarası 10 haneli olmalıdır." required>
      {(props) => (
        <input
          {...props}
          defaultValue="123"
          className="px-[var(--tz-space-3)] py-[var(--tz-space-2)] border border-[var(--tz-critical-border)] rounded-[var(--tz-radius-default)]"
        />
      )}
    </FormField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toBeInTheDocument();
  },
};
