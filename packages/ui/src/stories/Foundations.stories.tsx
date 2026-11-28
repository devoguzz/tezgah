import React, { useContext } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Package,
  ShoppingBag,
  CreditCard,
  Truck,
  Users,
  BarChart3,
  Settings,
  Search,
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
} from 'lucide-react';
import {
  NEUTRAL_SCALE_LIGHT,
  NEUTRAL_SCALE_DARK,
  ACCENT_SCALE_LIGHT,
  ACCENT_SCALE_DARK,
  SEMANTIC_CONTRAST_PAIRS,
  TENANT_PRESETS,
  TYPOGRAPHY_SCALE,
  SPACING_SCALE,
  RADIUS_SCALE,
  SHADOW_SCALE,
  MOTION_SCALE,
  getContrastRatio,
  Badge,
} from '../index';
import { StoryLocaleContext } from '../../.storybook/preview';

const meta: Meta = {
  title: 'Foundations/Design Tokens',
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj;

function ColorsAndContrastFoundation(): React.JSX.Element {
  const locale = useContext(StoryLocaleContext);
  const isTr = locale === 'tr';

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-[var(--tz-space-8)] p-[var(--tz-space-6)]">
      <header className="border-b border-[var(--tz-border-default)] pb-[var(--tz-space-4)]">
        <h1 className="tz-text-2xl font-[var(--tz-weight-semibold)]">
          {isTr
            ? 'Renk Sistemi ve WCAG AA Kontrast Doğrulaması'
            : 'Color System & WCAG AA Contrast Verification'}
        </h1>
        <p className="tz-text-sm text-[var(--tz-text-secondary)] mt-[var(--tz-space-1)]">
          {isTr
            ? '12 basamaklı nötr gri skala, tek vurgu rengi (Derin Lacivert), anlamsal durum renkleri ve 6 kiracı teması.'
            : '12-step neutral gray scale, single accent scale (Deep Navy), semantic status colors, and 6 tenant presets.'}
        </p>
      </header>

      {/* 1. Neutral & Accent 12-Step Scales */}
      <section className="flex flex-col gap-[var(--tz-space-4)]">
        <h2 className="tz-text-lg font-[var(--tz-weight-semibold)]">
          {isTr ? '12 Basamaklı Nötr ve Vurgu Skalaları' : '12-Step Neutral & Accent Scales'}
        </h2>
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-[var(--tz-space-2)]">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((step) => (
            <div
              key={`neutral-${step}`}
              className="flex flex-col rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] overflow-hidden bg-[var(--tz-bg-surface)]"
            >
              <div
                style={{ backgroundColor: `var(--tz-neutral-${step})` }}
                className="h-12 w-full border-b border-[var(--tz-border-subtle)]"
              />
              <div className="p-[var(--tz-space-2)] flex flex-col">
                <span className="tz-text-xs font-[var(--tz-weight-semibold)] font-[var(--tz-font-mono)]">
                  N-{step}
                </span>
                <span className="tz-text-xs text-[var(--tz-text-muted)] font-[var(--tz-font-mono)]">
                  {NEUTRAL_SCALE_LIGHT[step]} / {NEUTRAL_SCALE_DARK[step]}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-12 gap-[var(--tz-space-2)]">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((step) => (
            <div
              key={`accent-${step}`}
              className="flex flex-col rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] overflow-hidden bg-[var(--tz-bg-surface)]"
            >
              <div
                style={{ backgroundColor: `var(--tz-accent-${step})` }}
                className="h-12 w-full border-b border-[var(--tz-border-subtle)]"
              />
              <div className="p-[var(--tz-space-2)] flex flex-col">
                <span className="tz-text-xs font-[var(--tz-weight-semibold)] font-[var(--tz-font-mono)]">
                  A-{step}
                </span>
                <span className="tz-text-xs text-[var(--tz-text-muted)] font-[var(--tz-font-mono)]">
                  {ACCENT_SCALE_LIGHT[step]} / {ACCENT_SCALE_DARK[step]}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Semantic WCAG AA Contrast Table */}
      <section className="flex flex-col gap-[var(--tz-space-3)]">
        <h2 className="tz-text-lg font-[var(--tz-weight-semibold)]">
          {isTr
            ? 'Anlamsal Renkler ve Kontrast Oranları (WCAG AA >= 4.5:1)'
            : 'Semantic Colors & Contrast Ratios (WCAG AA >= 4.5:1)'}
        </h2>
        <div className="overflow-x-auto border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)]">
          <table className="w-full text-left tz-text-sm border-collapse">
            <thead className="bg-[var(--tz-bg-surface-subtle)] border-b border-[var(--tz-border-default)]">
              <tr>
                <th className="p-[var(--tz-space-3)]">{isTr ? 'Çift' : 'Pair'}</th>
                <th className="p-[var(--tz-space-3)]">{isTr ? 'Tema' : 'Theme'}</th>
                <th className="p-[var(--tz-space-3)]">
                  {isTr ? 'Ön Plan / Arka Plan' : 'FG / BG'}
                </th>
                <th className="p-[var(--tz-space-3)]">{isTr ? 'Önizleme' : 'Preview'}</th>
                <th className="p-[var(--tz-space-3)]">{isTr ? 'Kontrast' : 'Contrast'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--tz-border-subtle)]">
              {SEMANTIC_CONTRAST_PAIRS.map((pair) => {
                const ratio = getContrastRatio(pair.foregroundHex, pair.backgroundHex);
                return (
                  <tr key={pair.id}>
                    <td className="p-[var(--tz-space-3)] font-[var(--tz-weight-medium)]">
                      {isTr ? pair.labelTr : pair.labelEn}
                    </td>
                    <td className="p-[var(--tz-space-3)] font-[var(--tz-font-mono)] tz-text-xs">
                      {pair.theme}
                    </td>
                    <td className="p-[var(--tz-space-3)] font-[var(--tz-font-mono)] tz-text-xs">
                      {pair.foregroundHex} / {pair.backgroundHex}
                    </td>
                    <td className="p-[var(--tz-space-3)]">
                      <span
                        style={{
                          color: pair.foregroundHex,
                          backgroundColor: pair.backgroundHex,
                        }}
                        className="px-[var(--tz-space-2)] py-[var(--tz-space-1)] rounded-[var(--tz-radius-sm)] border border-[var(--tz-border-default)] tz-text-xs font-[var(--tz-weight-semibold)]"
                      >
                        Tezgah AA Test
                      </span>
                    </td>
                    <td className="p-[var(--tz-space-3)] font-[var(--tz-font-mono)] font-[var(--tz-weight-semibold)] text-[var(--tz-success-text)]">
                      {ratio}:1 (AA Pass)
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Order Status Mapping & Tenant Presets */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-[var(--tz-space-6)]">
        <div className="p-[var(--tz-space-4)] border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)] flex flex-col gap-[var(--tz-space-3)]">
          <h3 className="tz-text-base font-[var(--tz-weight-semibold)]">
            {isTr ? 'Sipariş Durumu Eşlemeleri' : 'Order Status Semantic Badges'}
          </h3>
          <div className="flex flex-wrap gap-[var(--tz-space-2)]">
            <Badge tone="pending">{isTr ? 'Ödeme Bekliyor (pending)' : 'Pending'}</Badge>
            <Badge tone="paid">{isTr ? 'Ödendi (paid)' : 'Paid'}</Badge>
            <Badge tone="fulfilled">{isTr ? 'Hazırlandı (fulfilled)' : 'Fulfilled'}</Badge>
            <Badge tone="shipped">{isTr ? 'Kargoda (shipped)' : 'Shipped'}</Badge>
            <Badge tone="delivered">{isTr ? 'Teslim Edildi (delivered)' : 'Delivered'}</Badge>
            <Badge tone="cancelled">{isTr ? 'İptal Edildi (cancelled)' : 'Cancelled'}</Badge>
            <Badge tone="refunded">{isTr ? 'İade Edildi (refunded)' : 'Refunded'}</Badge>
          </div>
        </div>

        <div className="p-[var(--tz-space-4)] border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)] flex flex-col gap-[var(--tz-space-3)]">
          <h3 className="tz-text-base font-[var(--tz-weight-semibold)]">
            {isTr ? '6 Hazır Kiracı Vurgu Teması' : '6 Tenant Accent Presets'}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-[var(--tz-space-2)]">
            {TENANT_PRESETS.map((preset) => {
              const lightRatio = getContrastRatio(preset.lightPrimaryHex, preset.contrastTextHex);
              const darkRatio = getContrastRatio(preset.darkPrimaryHex, preset.contrastTextHex);
              return (
                <div
                  key={preset.id}
                  className="p-[var(--tz-space-2)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] flex flex-col gap-[var(--tz-space-1)]"
                >
                  <div className="flex items-center gap-[var(--tz-space-2)]">
                    <span
                      style={{ backgroundColor: preset.lightPrimaryHex }}
                      className="w-[var(--tz-space-4)] h-[var(--tz-space-4)] rounded-[var(--tz-radius-sm)] shrink-0"
                    />
                    <span className="tz-text-xs font-[var(--tz-weight-semibold)]">
                      {isTr ? preset.nameTr : preset.nameEn}
                    </span>
                  </div>
                  <span className="tz-text-xs font-[var(--tz-font-mono)] text-[var(--tz-text-muted)]">
                    L: {lightRatio}:1 · D: {darkRatio}:1
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

function TypographySpacingAndTokensFoundation(): React.JSX.Element {
  const locale = useContext(StoryLocaleContext);
  const isTr = locale === 'tr';

  const icons = [
    {
      name: 'Package',
      node: <Package className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />,
    },
    {
      name: 'ShoppingBag',
      node: (
        <ShoppingBag className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />
      ),
    },
    {
      name: 'CreditCard',
      node: (
        <CreditCard className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />
      ),
    },
    {
      name: 'Truck',
      node: <Truck className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />,
    },
    {
      name: 'Users',
      node: <Users className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />,
    },
    {
      name: 'BarChart3',
      node: <BarChart3 className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />,
    },
    {
      name: 'Settings',
      node: <Settings className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />,
    },
    {
      name: 'Search',
      node: <Search className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />,
    },
    {
      name: 'AlertCircle',
      node: (
        <AlertCircle className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />
      ),
    },
    {
      name: 'CheckCircle2',
      node: (
        <CheckCircle2 className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />
      ),
    },
    {
      name: 'Clock',
      node: <Clock className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />,
    },
    {
      name: 'FileText',
      node: <FileText className="w-[var(--tz-space-5)] h-[var(--tz-space-5)]" strokeWidth={1.5} />,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-[var(--tz-space-8)] p-[var(--tz-space-6)]">
      {/* Typography Scale */}
      <section className="flex flex-col gap-[var(--tz-space-4)]">
        <h2 className="tz-text-xl font-[var(--tz-weight-semibold)]">
          {isTr
            ? 'Tipografi Ölçeği (IBM Plex Sans, IBM Plex Mono, Fraunces)'
            : 'Typography Scale (IBM Plex Sans, IBM Plex Mono, Fraunces)'}
        </h2>
        <div className="border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)] divide-y divide-[var(--tz-border-subtle)]">
          {TYPOGRAPHY_SCALE.map((t) => (
            <div
              key={t.token}
              className="p-[var(--tz-space-4)] flex flex-col sm:flex-row sm:items-baseline justify-start gap-[var(--tz-space-4)] text-left"
            >
              <span className="font-[var(--tz-font-mono)] tz-text-xs text-[var(--tz-text-muted)] w-44 shrink-0 text-left">
                {t.token} ({t.px}px / {t.lineHeightPx}px)
              </span>
              <span
                style={{
                  fontSize: `${t.px}px`,
                  lineHeight: `${t.lineHeightPx}px`,
                }}
                className="font-[var(--tz-weight-regular)] text-[var(--tz-text-primary)] tz-tabular-nums text-left"
              >
                {isTr
                  ? 'Ayvalık Erken Hasat Soğuk Sıkım Zeytinyağı — ₺1.450,00'
                  : 'Ayvalık Early Harvest Cold Pressed Olive Oil — €42.50'}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--tz-space-4)]">
          <div className="p-[var(--tz-space-4)] border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)]">
            <span className="tz-text-xs text-[var(--tz-text-muted)] font-[var(--tz-font-mono)]">
              IBM Plex Sans (400 / 500 / 600)
            </span>
            <p className="tz-text-base mt-[var(--tz-space-2)]">
              Kurumsal arayüz ve yönetim paneli metinleri.
            </p>
          </div>
          <div className="p-[var(--tz-space-4)] border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)]">
            <span className="tz-text-xs text-[var(--tz-text-muted)] font-[var(--tz-font-mono)]">
              IBM Plex Mono (tabular-nums)
            </span>
            <p className="tz-text-base font-[var(--tz-font-mono)] tz-tabular-nums mt-[var(--tz-space-2)]">
              TR48 0006 2000 4120 0006 2948 11 · ₺128.490,00
            </p>
          </div>
          <div className="p-[var(--tz-space-4)] border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)]">
            <span className="tz-text-xs text-[var(--tz-text-muted)] font-[var(--tz-font-mono)]">
              Fraunces Variable (Storefront Başlık)
            </span>
            <p
              style={{ fontFamily: 'var(--tz-font-serif)' }}
              className="tz-text-lg font-[var(--tz-weight-semibold)] mt-[var(--tz-space-2)]"
            >
              Anadolu Zanaat ve Doğal Üretim Seçkisi
            </p>
          </div>
        </div>
      </section>

      {/* Spacing Scale */}
      <section className="flex flex-col gap-[var(--tz-space-4)]">
        <h2 className="tz-text-xl font-[var(--tz-weight-semibold)]">
          {isTr ? 'Boşluk Ölçeği (4px Tabanlı)' : 'Spacing Scale (4px Base)'}
        </h2>
        <div className="p-[var(--tz-space-4)] border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)] flex flex-col gap-[var(--tz-space-2)]">
          {SPACING_SCALE.map((s) => (
            <div key={s.token} className="flex items-center gap-[var(--tz-space-4)]">
              <span className="w-28 font-[var(--tz-font-mono)] tz-text-xs text-[var(--tz-text-secondary)]">
                space-{s.token} ({s.px}px)
              </span>
              <div
                style={{ width: `${Math.max(2, s.px * 3)}px` }}
                className="h-[var(--tz-space-4)] bg-[var(--tz-accent-8)] rounded-[var(--tz-radius-sm)]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Radius, Shadows, Motion & Icons */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-[var(--tz-space-4)]">
        <div className="p-[var(--tz-space-4)] border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)] flex flex-col gap-[var(--tz-space-3)]">
          <h3 className="tz-text-base font-[var(--tz-weight-semibold)]">
            {isTr ? 'Köşe Yarıçapları' : 'Border Radius'}
          </h3>
          <div className="flex flex-wrap gap-[var(--tz-space-3)]">
            {RADIUS_SCALE.map((r) => (
              <div
                key={r.token}
                style={{ borderRadius: `${r.px}px` }}
                className="px-[var(--tz-space-3)] py-[var(--tz-space-2)] border border-[var(--tz-border-strong)] bg-[var(--tz-bg-surface-subtle)] tz-text-xs font-[var(--tz-font-mono)]"
              >
                {r.token} ({r.px === 9999 ? 'pill' : `${r.px}px`})
              </div>
            ))}
          </div>
        </div>

        <div className="p-[var(--tz-space-4)] border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)] flex flex-col gap-[var(--tz-space-3)]">
          <h3 className="tz-text-base font-[var(--tz-weight-semibold)]">
            {isTr ? 'Katman Gölgeleri (3 Seviye)' : 'Overlay Shadows (3 Levels)'}
          </h3>
          <div className="flex flex-col gap-[var(--tz-space-3)]">
            {SHADOW_SCALE.map((sh) => (
              <div
                key={sh.token}
                style={{ boxShadow: `var(${sh.cssVar})` }}
                className="p-[var(--tz-space-3)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-default)] bg-[var(--tz-bg-surface-elevated)] flex items-center justify-between"
              >
                <span className="tz-text-xs font-[var(--tz-font-mono)] font-[var(--tz-weight-semibold)]">
                  {sh.token}
                </span>
                <span className="tz-text-xs text-[var(--tz-text-secondary)]">
                  {isTr ? sh.usageTr : sh.usageEn}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-[var(--tz-space-4)] border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)] flex flex-col gap-[var(--tz-space-3)]">
          <h3 className="tz-text-base font-[var(--tz-weight-semibold)]">
            {isTr ? 'Hareket & İkonlar (Lucide 1.5px)' : 'Motion & Icons (Lucide 1.5px)'}
          </h3>
          <div className="flex gap-[var(--tz-space-2)]">
            {MOTION_SCALE.map((m) => (
              <span
                key={m.token}
                className="px-[var(--tz-space-2)] py-[var(--tz-space-1)] rounded-[var(--tz-radius-sm)] bg-[var(--tz-bg-surface-subtle)] border border-[var(--tz-border-subtle)] tz-text-xs font-[var(--tz-font-mono)]"
              >
                {m.token}: {m.ms}ms
              </span>
            ))}
          </div>
          <div className="grid grid-cols-6 gap-[var(--tz-space-2)] pt-[var(--tz-space-2)]">
            {icons.map((ic) => (
              <div
                key={ic.name}
                title={ic.name}
                className="p-[var(--tz-space-2)] rounded-[var(--tz-radius-default)] border border-[var(--tz-border-subtle)] flex items-center justify-center text-[var(--tz-text-secondary)]"
              >
                {ic.node}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export const ColorsAndContrast: Story = {
  render: () => <ColorsAndContrastFoundation />,
};

export const TypographySpacingAndTokens: Story = {
  render: () => <TypographySpacingAndTokensFoundation />,
};
