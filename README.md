# Tezgah

Küçük işletmeler için çok kiracılı (multi-tenant) sipariş, stok ve ödeme platformu.

## Monorepo Yapısı

- `apps/admin`: İşletme yönetim paneli (React + TypeScript + Vite + TanStack Router + TanStack Query)
- `apps/storefront`: Müşteri mağaza vitrini (Next.js App Router + TypeScript)
- `packages/ui`: Ortak tasarım sistemi, CSS değişkeni tabanlı token'lar, bileşen kütüphanesi ve Storybook
- `packages/contracts`: Zod şemaları ve API sözleşme tipleri
- `packages/mocks`: MSW (Mock Service Worker) handler'ları ve gerçekçi sahte veri üreticileri

## Temel Komutlar

- Storybook'u başlatmak için: `pnpm storybook`
- Geliştirme sunucuları: `pnpm dev`
- Tüm testler: `pnpm test`
- Lint kontrolü: `pnpm lint`
- Tip kontrolü: `pnpm typecheck`
- Derleme (Storybook dahil): `pnpm build`

## Raporlar

- [RAPOR-01 · Monorepo iskeleti ve tasarım sistemi](docs/reports/RAPOR-01.md)
- [RAPOR-01b · Tasarım sistemi düzeltmeleri](docs/reports/RAPOR-01b.md)
- [RAPOR-01c · CI düzeltmesi](docs/reports/RAPOR-01c.md)
- [RAPOR-01d · Tasarım inceleme düzeltmeleri](docs/reports/RAPOR-01d.md)
- [RAPOR-01d · Tasarım inceleme düzeltmeleri](docs/reports/RAPOR-01d.md)

