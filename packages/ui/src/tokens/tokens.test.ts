import { describe, expect, it } from 'vitest';
import {
  SEMANTIC_CONTRAST_PAIRS,
  TENANT_PRESETS,
  getContrastRatio,
  SPACING_SCALE,
  TYPOGRAPHY_SCALE,
  BREAKPOINTS,
} from './index';

describe('Design Tokens & WCAG AA Contrast Verification', () => {
  it('ensures every semantic color pair in light and dark theme passes WCAG AA (>= 4.5:1)', () => {
    for (const pair of SEMANTIC_CONTRAST_PAIRS) {
      const ratio = getContrastRatio(pair.foregroundHex, pair.backgroundHex);
      expect(
        ratio,
        `${pair.id} (${pair.foregroundHex} on ${pair.backgroundHex}) ratio=${ratio}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('ensures all 6 tenant theme presets pass WCAG AA (>= 4.5:1) in both light and dark modes', () => {
    for (const preset of TENANT_PRESETS) {
      const lightRatio = getContrastRatio(preset.lightPrimaryHex, preset.contrastTextHex);
      const darkRatio = getContrastRatio(preset.darkPrimaryHex, preset.contrastTextHex);
      expect(lightRatio, `Tenant ${preset.id} light ratio=${lightRatio}`).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(darkRatio, `Tenant ${preset.id} dark ratio=${darkRatio}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('defines exact 4px-based spacing scale and typography scale', () => {
    expect(SPACING_SCALE.map((s) => s.px)).toEqual([0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64]);
    expect(TYPOGRAPHY_SCALE.map((t) => `${t.px}/${t.lineHeightPx}`)).toEqual([
      '12/16',
      '13/20',
      '14/20',
      '16/24',
      '20/28',
      '24/32',
      '32/40',
      '40/48',
    ]);
    expect(BREAKPOINTS).toEqual([390, 768, 1024, 1280, 1440]);
  });
});
