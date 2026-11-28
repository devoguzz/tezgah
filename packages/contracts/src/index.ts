import { z } from 'zod';

export const OrderStatusSchema = z.enum([
  'pending',
  'paid',
  'fulfilled',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
]);

export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const CurrencyCodeSchema = z.enum(['TRY', 'EUR', 'USD']);
export type CurrencyCode = z.infer<typeof CurrencyCodeSchema>;

export const LocaleSchema = z.enum(['tr', 'en']);
export type Locale = z.infer<typeof LocaleSchema>;
