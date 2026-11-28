# Tezgah

Küçük işletmeler için çok kiracılı (multi-tenant) sipariş, stok ve ödeme platformu.

## Monorepo Yapısı

- `apps/admin`: İşletme yönetim paneli (React + TypeScript + Vite + TanStack Router + TanStack Query)
- `apps/storefront`: Müşteri mağaza vitrini (Next.js App Router + TypeScript)
- `packages/ui`: Ortak tasarım sistemi, CSS değişkeni tabanlı token'lar, bileşen kütüphanesi ve Storybook
- `packages/contracts`: Zod şemaları ve API sözleşme tipleri
- `packages/mocks`: MSW (Mock Service Worker) handler'ları ve gerçekçi sahte veri üreticileri

## Temel Komutlar

- Kalite doğrulama zinciri (format + lint + typecheck + test + OpenAPI kontrolü): `pnpm verify`
- Storybook'u başlatmak için: `pnpm storybook`
- Geliştirme sunucuları: `pnpm dev`
- Tüm testler: `pnpm test`
- Lint kontrolü: `pnpm lint`
- Tip kontrolü: `pnpm typecheck`
- Derleme (Storybook dahil): `pnpm build`

## Git Kancaları (Pre-Push Doğrulaması)

Bu depoda `.husky/pre-push` kancası yapılandırılmıştır. Uzak depoya (`remote`) gönderim yapılmadan önce otomatik olarak `pnpm verify` (`format:check → lint → typecheck → test → openapi:check`) çalıştırılır ve herhangi bir kalite kapısı başarısız olursa gönderim durdurulur. Bu mekanizma, CI hattına kırık tip, biçimlendirme hatası, güncel olmayan OpenAPI şeması veya başarısız test ulaşmasını engellemek ve ana dalın (`main`) her zaman dağıtıma hazır kalmasını sağlamak için vardır.

## Raporlar

- [RAPOR-01 · Monorepo iskeleti ve tasarım sistemi](docs/reports/RAPOR-01.md)
- [RAPOR-01b · Tasarım sistemi düzeltmeleri](docs/reports/RAPOR-01b.md)
- [RAPOR-01c · CI düzeltmesi](docs/reports/RAPOR-01c.md)
- [RAPOR-01d · Tasarım inceleme düzeltmeleri](docs/reports/RAPOR-01d.md)
- [RAPOR-02 · API sözleşmeleri (contracts) ve gerçekçi sahte veri (mocks)](docs/reports/RAPOR-02.md)

- [RAPOR-01d · Tasarım inceleme düzeltmeleri](docs/reports/RAPOR-01d.md)
