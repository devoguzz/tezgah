import { z } from 'zod';

export const LocaleSchema = z.enum(['tr', 'en']);
export type Locale = z.infer<typeof LocaleSchema>;

export const ISO_UTC_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;

/**
 * Strict ISO 8601 UTC timestamp schema (always ends with 'Z').
 */
export const IsoUtcTimestampSchema = z
  .string()
  .regex(ISO_UTC_REGEX, 'Timestamp must be an ISO 8601 UTC string ending with Z');

export type IsoUtcTimestamp = z.infer<typeof IsoUtcTimestampSchema>;

export function toIsoUtcString(date: Date | number): IsoUtcTimestamp {
  const d = typeof date === 'number' ? new Date(date) : date;
  return IsoUtcTimestampSchema.parse(d.toISOString());
}

/**
 * Formats an ISO 8601 UTC string for display in the user's locale and timeZone.
 */
export function formatTimestampForLocale(
  isoUtc: IsoUtcTimestamp,
  locale: Locale = 'tr',
  timeZone = 'Europe/Istanbul',
): string {
  const bcp47 = locale === 'tr' ? 'tr-TR' : 'en-US';
  return new Intl.DateTimeFormat(bcp47, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  }).format(new Date(isoUtc));
}
