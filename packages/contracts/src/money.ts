import { z } from 'zod';

export const CurrencyCodeSchema = z.enum(['TRY', 'EUR', 'USD']);
export type CurrencyCode = z.infer<typeof CurrencyCodeSchema>;

/**
 * Money representation in minor units (kuruş / cents).
 * NEVER use floating point numbers for monetary amounts.
 */
export const MoneySchema = z.object({
  amount: z.number().int('Monetary amount must be an integer in minor units (kuruş/cents)'),
  currency: CurrencyCodeSchema,
});

export type Money = z.infer<typeof MoneySchema>;

export class CurrencyMismatchError extends Error {
  constructor(expected: CurrencyCode, actual: CurrencyCode) {
    super(`Currency mismatch: cannot combine ${expected} and ${actual}`);
    this.name = 'CurrencyMismatchError';
  }
}

export function createMoney(amount: number, currency: CurrencyCode): Money {
  if (!Number.isInteger(amount)) {
    throw new TypeError(`Money amount must be an integer in minor units, received: ${amount}`);
  }
  return { amount, currency };
}

export function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency) {
    throw new CurrencyMismatchError(a.currency, b.currency);
  }
}

/**
 * Half-up rounding to integer minor units for deterministic financial rounding.
 */
export function roundMinorUnit(value: number): number {
  const sign = value < 0 ? -1 : 1;
  return sign * Math.round(Math.abs(value));
}

export function addMoney(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return {
    amount: a.amount + b.amount,
    currency: a.currency,
  };
}

export function subtractMoney(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return {
    amount: a.amount - b.amount,
    currency: a.currency,
  };
}

export function sumMoney(items: Money[], fallbackCurrency: CurrencyCode): Money {
  if (items.length === 0) {
    return { amount: 0, currency: fallbackCurrency };
  }
  return items.reduce((acc, item) => addMoney(acc, item));
}

export function multiplyMoney(money: Money, quantity: number): Money {
  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new RangeError(`Quantity must be a non-negative integer, received: ${quantity}`);
  }
  return {
    amount: roundMinorUnit(money.amount * quantity),
    currency: money.currency,
  };
}

/**
 * Calculates a percentage of a Money value using basis points or percentage number
 * (e.g. ratePercent = 20 for 20% VAT, or 15.5 for 15.5% discount).
 */
export function percentageMoney(money: Money, ratePercent: number): Money {
  if (ratePercent < 0) {
    throw new RangeError(`Percentage rate must be non-negative, received: ${ratePercent}`);
  }
  const basisPoints = Math.round(ratePercent * 100);
  const rawMinor = (money.amount * basisPoints) / 10000;
  return {
    amount: roundMinorUnit(rawMinor),
    currency: money.currency,
  };
}

/**
 * Applies a percentage discount and returns both the discount amount and the net total.
 */
export function applyDiscountMoney(
  money: Money,
  discountPercent: number,
): { discount: Money; net: Money } {
  const discount = percentageMoney(money, discountPercent);
  return {
    discount,
    net: subtractMoney(money, discount),
  };
}

/**
 * Calculates VAT (KDV) amount and gross total from a net Money value.
 */
export function applyVatMoney(
  net: Money,
  vatRatePercent: number,
): { net: Money; vat: Money; gross: Money } {
  const vat = percentageMoney(net, vatRatePercent);
  return {
    net,
    vat,
    gross: addMoney(net, vat),
  };
}
