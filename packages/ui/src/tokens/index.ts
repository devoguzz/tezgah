export type ThemeMode = 'light' | 'dark';

export type TenantAccentPreset = 'navy' | 'slate' | 'forest' | 'terracotta' | 'teal' | 'plum';

export type TenantHeadingFont = 'sans' | 'serif' | 'fraunces';

export type OrderStatusType =
  'pending' | 'paid' | 'fulfilled' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';

export interface ColorContrastPair {
  id: string;
  labelTr: string;
  labelEn: string;
  theme: ThemeMode;
  foregroundHex: string;
  backgroundHex: string;
  usage: string;
}

export const NEUTRAL_SCALE_LIGHT: Record<number, string> = {
  1: '#fcfcfd',
  2: '#f8f9fa',
  3: '#f1f3f5',
  4: '#e9ecef',
  5: '#dee2e6',
  6: '#ced4da',
  7: '#adb5bd',
  8: '#868e96',
  9: '#5c6470',
  10: '#495057',
  11: '#343a40',
  12: '#14171a',
};

export const NEUTRAL_SCALE_DARK: Record<number, string> = {
  1: '#0e1013',
  2: '#14171c',
  3: '#1c2026',
  4: '#252a32',
  5: '#2f3640',
  6: '#3e4754',
  7: '#525d6d',
  8: '#727e90',
  9: '#96a1b3',
  10: '#b8c1d0',
  11: '#dce1ea',
  12: '#f3f5f8',
};

export const ACCENT_SCALE_LIGHT: Record<number, string> = {
  1: '#f7f9fc',
  2: '#eef3fa',
  3: '#dce7f5',
  4: '#c2d6ee',
  5: '#a0bfe4',
  6: '#76a1d6',
  7: '#4b7ec2',
  8: '#2c5ea8',
  9: '#1e427e',
  10: '#173466',
  11: '#132a54',
  12: '#0b1833',
};

export const ACCENT_SCALE_DARK: Record<number, string> = {
  1: '#0d1524',
  2: '#121e33',
  3: '#192b48',
  4: '#21395f',
  5: '#2b4a7a',
  6: '#39609c',
  7: '#4c79be',
  8: '#6594db',
  9: '#2b5ca8',
  10: '#99bef5',
  11: '#b8d2fa',
  12: '#d8e6fc',
};

export const TENANT_PRESETS: Array<{
  id: TenantAccentPreset;
  nameTr: string;
  nameEn: string;
  lightPrimaryHex: string;
  darkPrimaryHex: string;
  contrastTextHex: string;
}> = [
  {
    id: 'navy',
    nameTr: 'Derin Lacivert (Varsayılan)',
    nameEn: 'Deep Navy (Default)',
    lightPrimaryHex: '#1e427e',
    darkPrimaryHex: '#2b5ca8',
    contrastTextHex: '#ffffff',
  },
  {
    id: 'slate',
    nameTr: 'Endüstriyelarduvaz',
    nameEn: 'Industrial Slate',
    lightPrimaryHex: '#2d3642',
    darkPrimaryHex: '#435063',
    contrastTextHex: '#ffffff',
  },
  {
    id: 'forest',
    nameTr: 'Anadolu Çamı',
    nameEn: 'Anatolian Forest',
    lightPrimaryHex: '#1a5232',
    darkPrimaryHex: '#22663f',
    contrastTextHex: '#ffffff',
  },
  {
    id: 'terracotta',
    nameTr: 'Ege Toprağı',
    nameEn: 'Aegean Terracotta',
    lightPrimaryHex: '#853318',
    darkPrimaryHex: '#9c3d1e',
    contrastTextHex: '#ffffff',
  },
  {
    id: 'teal',
    nameTr: 'Boğaz Petrolü',
    nameEn: 'Bosphorus Teal',
    lightPrimaryHex: '#145159',
    darkPrimaryHex: '#19636e',
    contrastTextHex: '#ffffff',
  },
  {
    id: 'plum',
    nameTr: 'Trakya Mürdümü',
    nameEn: 'Thracian Plum',
    lightPrimaryHex: '#562b73',
    darkPrimaryHex: '#68368a',
    contrastTextHex: '#ffffff',
  },
];

export const SEMANTIC_CONTRAST_PAIRS: ColorContrastPair[] = [
  // Light theme semantic pairs
  {
    id: 'light-primary-text',
    labelTr: 'Birincil Metin / Yüzey',
    labelEn: 'Primary Text / Surface',
    theme: 'light',
    foregroundHex: '#14171a',
    backgroundHex: '#ffffff',
    usage: '--tz-text-primary on --tz-bg-surface',
  },
  {
    id: 'light-secondary-text',
    labelTr: 'İkincil Metin / Yüzey',
    labelEn: 'Secondary Text / Surface',
    theme: 'light',
    foregroundHex: '#495057',
    backgroundHex: '#ffffff',
    usage: '--tz-text-secondary on --tz-bg-surface',
  },
  {
    id: 'light-muted-text',
    labelTr: 'Soluk Metin / Yüzey',
    labelEn: 'Muted Text / Surface',
    theme: 'light',
    foregroundHex: '#5c6470',
    backgroundHex: '#ffffff',
    usage: '--tz-text-muted on --tz-bg-surface',
  },
  {
    id: 'light-success',
    labelTr: 'Başarı (Success) Metin / Arka Plan',
    labelEn: 'Success Text / Subtle BG',
    theme: 'light',
    foregroundHex: '#135e32',
    backgroundHex: '#edf7f1',
    usage: '--tz-success-text on --tz-success-subtle',
  },
  {
    id: 'light-warning',
    labelTr: 'Uyarı (Warning) Metin / Arka Plan',
    labelEn: 'Warning Text / Subtle BG',
    theme: 'light',
    foregroundHex: '#7a4800',
    backgroundHex: '#fef6e7',
    usage: '--tz-warning-text on --tz-warning-subtle',
  },
  {
    id: 'light-critical',
    labelTr: 'Kritik (Critical) Metin / Arka Plan',
    labelEn: 'Critical Text / Subtle BG',
    theme: 'light',
    foregroundHex: '#9c1c1c',
    backgroundHex: '#fdf0f0',
    usage: '--tz-critical-text on --tz-critical-subtle',
  },
  {
    id: 'light-info',
    labelTr: 'Bilgi (Info) Metin / Arka Plan',
    labelEn: 'Info Text / Subtle BG',
    theme: 'light',
    foregroundHex: '#174680',
    backgroundHex: '#eef4fb',
    usage: '--tz-info-text on --tz-info-subtle',
  },
  {
    id: 'light-order-fulfilled',
    labelTr: 'Sipariş Hazırlanıyor (Nötr-Vurgu) / Arka Plan',
    labelEn: 'Order Fulfilled (Neutral-Accent) / BG',
    theme: 'light',
    foregroundHex: '#273752',
    backgroundHex: '#eef1f6',
    usage: '--tz-order-fulfilled-text on --tz-order-fulfilled-bg',
  },
  {
    id: 'light-order-shipped',
    labelTr: 'Sipariş Kargoda (Vurgu) / Arka Plan',
    labelEn: 'Order Shipped (Accent) / BG',
    theme: 'light',
    foregroundHex: '#173466',
    backgroundHex: '#eef3fa',
    usage: '--tz-order-shipped-text on --tz-order-shipped-bg',
  },
  {
    id: 'light-order-refunded',
    labelTr: 'Sipariş İade (Nötr) / Arka Plan',
    labelEn: 'Order Refunded (Neutral) / BG',
    theme: 'light',
    foregroundHex: '#343a40',
    backgroundHex: '#f1f3f5',
    usage: '--tz-order-refunded-text on --tz-order-refunded-bg',
  },
  // Dark theme semantic pairs
  {
    id: 'dark-primary-text',
    labelTr: 'Birincil Metin / Yüzey (Koyu)',
    labelEn: 'Primary Text / Surface (Dark)',
    theme: 'dark',
    foregroundHex: '#f3f5f8',
    backgroundHex: '#14171c',
    usage: '--tz-text-primary on --tz-bg-surface',
  },
  {
    id: 'dark-secondary-text',
    labelTr: 'İkincil Metin / Yüzey (Koyu)',
    labelEn: 'Secondary Text / Surface (Dark)',
    theme: 'dark',
    foregroundHex: '#dce1ea',
    backgroundHex: '#14171c',
    usage: '--tz-text-secondary on --tz-bg-surface',
  },
  {
    id: 'dark-muted-text',
    labelTr: 'Soluk Metin / Yüzey (Koyu)',
    labelEn: 'Muted Text / Surface (Dark)',
    theme: 'dark',
    foregroundHex: '#96a1b3',
    backgroundHex: '#14171c',
    usage: '--tz-text-muted on --tz-bg-surface',
  },
  {
    id: 'dark-success',
    labelTr: 'Başarı (Success) Metin / Arka Plan (Koyu)',
    labelEn: 'Success Text / Subtle BG (Dark)',
    theme: 'dark',
    foregroundHex: '#7ee2a8',
    backgroundHex: '#11261b',
    usage: '--tz-success-text on --tz-success-subtle',
  },
  {
    id: 'dark-warning',
    labelTr: 'Uyarı (Warning) Metin / Arka Plan (Koyu)',
    labelEn: 'Warning Text / Subtle BG (Dark)',
    theme: 'dark',
    foregroundHex: '#f5c16c',
    backgroundHex: '#291d0c',
    usage: '--tz-warning-text on --tz-warning-subtle',
  },
  {
    id: 'dark-critical',
    labelTr: 'Kritik (Critical) Metin / Arka Plan (Koyu)',
    labelEn: 'Critical Text / Subtle BG (Dark)',
    theme: 'dark',
    foregroundHex: '#f8989c',
    backgroundHex: '#2b1416',
    usage: '--tz-critical-text on --tz-critical-subtle',
  },
  {
    id: 'dark-info',
    labelTr: 'Bilgi (Info) Metin / Arka Plan (Koyu)',
    labelEn: 'Info Text / Subtle BG (Dark)',
    theme: 'dark',
    foregroundHex: '#8cc0f8',
    backgroundHex: '#122136',
    usage: '--tz-info-text on --tz-info-subtle',
  },
  {
    id: 'dark-order-fulfilled',
    labelTr: 'Sipariş Hazırlanıyor (Nötr-Vurgu) / Arka Plan (Koyu)',
    labelEn: 'Order Fulfilled (Neutral-Accent) / BG (Dark)',
    theme: 'dark',
    foregroundHex: '#c7d5ec',
    backgroundHex: '#192130',
    usage: '--tz-order-fulfilled-text on --tz-order-fulfilled-bg',
  },
  {
    id: 'dark-order-shipped',
    labelTr: 'Sipariş Kargoda (Vurgu) / Arka Plan (Koyu)',
    labelEn: 'Order Shipped (Accent) / BG (Dark)',
    theme: 'dark',
    foregroundHex: '#b8d2fa',
    backgroundHex: '#121e33',
    usage: '--tz-order-shipped-text on --tz-order-shipped-bg',
  },
  {
    id: 'dark-order-refunded',
    labelTr: 'Sipariş İade (Nötr) / Arka Plan (Koyu)',
    labelEn: 'Order Refunded (Neutral) / BG (Dark)',
    theme: 'dark',
    foregroundHex: '#dce1ea',
    backgroundHex: '#1c2026',
    usage: '--tz-order-refunded-text on --tz-order-refunded-bg',
  },
];

export const TYPOGRAPHY_SCALE = [
  { token: 'xs', px: 12, lineHeightPx: 16, cssVar: '--tz-text-xs-size' },
  { token: '2xs', px: 13, lineHeightPx: 20, cssVar: '--tz-text-2xs-size' },
  { token: 'sm', px: 14, lineHeightPx: 20, cssVar: '--tz-text-sm-size' },
  { token: 'base', px: 16, lineHeightPx: 24, cssVar: '--tz-text-base-size' },
  { token: 'lg', px: 20, lineHeightPx: 28, cssVar: '--tz-text-lg-size' },
  { token: 'xl', px: 24, lineHeightPx: 32, cssVar: '--tz-text-xl-size' },
  { token: '2xl', px: 32, lineHeightPx: 40, cssVar: '--tz-text-2xl-size' },
  { token: '3xl', px: 40, lineHeightPx: 48, cssVar: '--tz-text-3xl-size' },
] as const;

export const SPACING_SCALE = [
  { token: '0', px: 0, cssVar: '--tz-space-0' },
  { token: '0.5', px: 2, cssVar: '--tz-space-0-5' },
  { token: '1', px: 4, cssVar: '--tz-space-1' },
  { token: '2', px: 8, cssVar: '--tz-space-2' },
  { token: '3', px: 12, cssVar: '--tz-space-3' },
  { token: '4', px: 16, cssVar: '--tz-space-4' },
  { token: '5', px: 20, cssVar: '--tz-space-5' },
  { token: '6', px: 24, cssVar: '--tz-space-6' },
  { token: '8', px: 32, cssVar: '--tz-space-8' },
  { token: '10', px: 40, cssVar: '--tz-space-10' },
  { token: '12', px: 48, cssVar: '--tz-space-12' },
  { token: '16', px: 64, cssVar: '--tz-space-16' },
] as const;

export const RADIUS_SCALE = [
  { token: 'sm', px: 4, cssVar: '--tz-radius-sm' },
  { token: 'md (default)', px: 6, cssVar: '--tz-radius-md' },
  { token: 'lg', px: 8, cssVar: '--tz-radius-lg' },
  { token: 'xl', px: 12, cssVar: '--tz-radius-xl' },
  { token: 'pill', px: 9999, cssVar: '--tz-radius-pill' },
] as const;

export const SHADOW_SCALE = [
  {
    token: 'popover',
    cssVar: '--tz-shadow-popover',
    usageTr: 'Açılır menü ve ipuçları',
    usageEn: 'Menus and popovers',
  },
  {
    token: 'dialog',
    cssVar: '--tz-shadow-dialog',
    usageTr: 'Modal ve çekmeceler',
    usageEn: 'Dialogs and drawers',
  },
  {
    token: 'toast',
    cssVar: '--tz-shadow-toast',
    usageTr: 'Bildirim çubukları',
    usageEn: 'Toast notifications',
  },
] as const;

export const MOTION_SCALE = [
  { token: 'fast', ms: 120, cssVar: '--tz-duration-fast' },
  { token: 'normal', ms: 180, cssVar: '--tz-duration-normal' },
  { token: 'slow', ms: 240, cssVar: '--tz-duration-slow' },
] as const;

export const BREAKPOINTS = [390, 768, 1024, 1280, 1440] as const;

export const CRITICAL_FONT_PRELOAD_HREF = '/fonts/ibm-plex-sans-latin-400-normal.woff2';

export const FONT_PRELOAD_LINKS = [
  {
    rel: 'preload',
    as: 'font',
    type: 'font/woff2',
    href: CRITICAL_FONT_PRELOAD_HREF,
    crossOrigin: 'anonymous',
  },
] as const;

function hexToRgb(hex: string): [number, number, number] {
  const cleaned = hex.replace('#', '');
  const num = parseInt(cleaned, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const transform = (v: number): number => {
    const sRGB = v / 255;
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * transform(r) + 0.7152 * transform(g) + 0.0722 * transform(b);
}

/**
 * Calculates the WCAG 2.1 contrast ratio between two hex colors (e.g., #135e32 and #edf7f1).
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const lum1 = relativeLuminance(hexToRgb(hex1));
  const lum2 = relativeLuminance(hexToRgb(hex2));
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return Number(((brightest + 0.05) / (darkest + 0.05)).toFixed(2));
}
