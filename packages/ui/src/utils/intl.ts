export type SupportedLocale = 'tr' | 'en';
export type SupportedCurrency = 'TRY' | 'EUR' | 'USD';

const LOCALE_MAP: Record<SupportedLocale, string> = {
  tr: 'tr-TR',
  en: 'en-US',
};

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(
  amount: number,
  currency: SupportedCurrency = 'TRY',
  locale: SupportedLocale = 'tr',
): string {
  return new Intl.NumberFormat(LOCALE_MAP[locale], {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(
  value: number,
  locale: SupportedLocale = 'tr',
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(LOCALE_MAP[locale], options).format(value);
}

/**
 * Formats a percentage value (e.g. 14.8 -> "+%14,8" in tr, "+14.8%" in en)
 * using Intl.NumberFormat with style: 'percent' according to the active locale.
 */
export function formatPercent(
  percentValue: number,
  locale: SupportedLocale = 'tr',
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(LOCALE_MAP[locale], {
    style: 'percent',
    signDisplay: 'exceptZero',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    ...options,
  }).format(percentValue / 100);
}

export function formatDate(
  date: Date | string | number,
  locale: SupportedLocale = 'tr',
  options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  },
): string {
  const parsed = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat(LOCALE_MAP[locale], options).format(parsed);
}
