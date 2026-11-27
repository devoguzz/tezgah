import { describe, expect, it } from 'vitest';
import { OrderStatusSchema, CurrencyCodeSchema } from './index';

describe('@tezgah/contracts', () => {
  it('validates order status values', () => {
    expect(OrderStatusSchema.parse('paid')).toBe('paid');
    expect(() => OrderStatusSchema.parse('invalid')).toThrow();
  });

  it('validates supported currency codes', () => {
    expect(CurrencyCodeSchema.parse('TRY')).toBe('TRY');
  });
});
