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

## Localhost'ta Çalıştırma

Tezgah yönetim panelini (`apps/admin`) sahte veri (MSW) katmanıyla localhost üzerinde çalıştırmak için:

```bash
# Bağımlılıkları kurun (ilk seferde)
pnpm install

# Geliştirme sunucusunu başlatın (http://localhost:5173)
pnpm --filter @tezgah/admin dev

# VEYA üretim derlemesi + mock önizleme sunucusunu başlatın (http://localhost:4173)
pnpm --filter @tezgah/admin build
pnpm --filter @tezgah/admin preview
```

Giriş ekranında (`/login`), aşağıdaki 3 mağazanın sahip (owner), yönetici (admin) ve personel (staff) hesap kartlarına tıklayarak kimlik bilgilerini tek tıkla otomatik doldurabilirsiniz (Tüm demo hesapların varsayılan şifresi: `Tezgah2026!`):

| Mağaza (Tenant)                | Rol     | Ad Soyad        | E-posta                          | Yetki Kapsamı                                                      |
| :----------------------------- | :------ | :-------------- | :------------------------------- | :----------------------------------------------------------------- |
| **Ayvalık Zeytin & Sabun Evi** | `owner` | Sinan Kurtuluş  | `sinan@ayvalikzeytinevi.com.tr`  | Tam yetki, mağaza değiştirme (Ayvalık + Avanos), iade & iptal      |
|                                | `admin` | Meltem Kurtuluş | `meltem@ayvalikzeytinevi.com.tr` | Operasyon & finans yönetimi, durum geçişi, iade                    |
|                                | `staff` | Barış Özdemir   | `baris@ayvalikzeytinevi.com.tr`  | Sipariş hazırlama / kargo, kısıtlı yetki (iade/iptal butonu gizli) |
| **Avanos Seramik Atölyesi**    | `owner` | Nevzat Çanakçı  | `nevzat@avanosseramik.com.tr`    | Tam yetki, koleksiyon & sipariş yönetimi                           |
|                                | `admin` | Dilara Çanakçı  | `dilara@avanosseramik.com.tr`    | İhracat yönetimi, sipariş geçişleri, iade                          |
|                                | `staff` | Kaan Göreme     | `kaan@avanosseramik.com.tr`      | Paketleme & sevkiyat yetkisi                                       |
| **Anatolia Feinkost Berlin**   | `owner` | Tayfun Şimşek   | `tayfun@anatolia-feinkost.de`    | Tam yetki (EUR para birimi, İngilizce varsayılan dil)              |
|                                | `admin` | Hannah Weber    | `hannah@anatolia-feinkost.de`    | Sipariş & ürün yönetimi, iade                                      |
|                                | `staff` | Moritz Klein    | `moritz@anatolia-feinkost.de`    | Soğuk zincir & paketleme yetkisi                                   |

## Raporlar

- [RAPOR-01 · Monorepo iskeleti ve tasarım sistemi](docs/reports/RAPOR-01.md)
- [RAPOR-01b · Tasarım sistemi düzeltmeleri](docs/reports/RAPOR-01b.md)
- [RAPOR-01c · CI düzeltmesi](docs/reports/RAPOR-01c.md)
- [RAPOR-01d · Tasarım inceleme düzeltmeleri](docs/reports/RAPOR-01d.md)
- [RAPOR-02 · API sözleşmeleri (contracts) ve gerçekçi sahte veri (mocks)](docs/reports/RAPOR-02.md)
- [RAPOR-03 · Admin uygulaması: giriş, uygulama kabuğu, dashboard ve siparişler](docs/reports/RAPOR-03.md)
- [RAPOR-04 · Admin: ürünler, varyantlar ve stok yönetimi](docs/reports/RAPOR-04.md)
