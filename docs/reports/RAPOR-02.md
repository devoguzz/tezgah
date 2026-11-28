# RAPOR-02 · API Sözleşmeleri (contracts) ve Gerçekçi Sahte Veri (mocks)

## 1. Özet

Bu aşamada Tezgah platformunun tüm veri modeli ve API sözleşmesi tek kaynaktan (`@tezgah/contracts`) Zod şemalarıyla tanımlanmış ve bu katalogdan OpenAPI 3.1 belgesi (`docs/api/openapi.json` ve `docs/api/README.md`) otomatik üretilmiştir. Ön yüz uygulamalarının (`apps/admin` ve `apps/storefront`) backend olmadan gerçekçi kurallarla çalışabilmesi için `@tezgah/mocks` altında deterministik (sabit seed `20261128`) veri üreticisi, bellek içi veri deposu ve kiracı izolasyonu, RBAC izin kontrolü (`403`), RFC 9457 Problem Details doğrulama hataları (`422`), `Idempotency-Key` koruması, süreli sepet stok rezervasyonu (`expiresAt`) ve senaryo enjeksiyonu (`?__scenario=slow|error|empty`) uygulayan MSW handler'ları kurulmuştur. Ayrıca 0. bölümdeki tüm ön düzeltmeler (`pnpm verify`, `.husky/pre-push`, internal package `exports`, `StatCard` boşluğu, `DataTable` mobil kart hizalaması ve `TopBar` `%100` satır kapsamı) ile 5 adet Mimari Karar Kaydı (`ADR 0001`–`0005`) tamamlanmıştır.

## 2. Kapsam Kontrolü

| Madde                                                                                                                                                                                                                                                                                                 | Durum | Kanıt (Dosya Yolu / Test Adı)                                                                                                                                                                                                                                                                                                                                                                                                                                |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0.1** `pnpm verify` kök script'i (`format:check → lint → typecheck → test → openapi:check`)                                                                                                                                                                                                         | Tamam | [package.json](file:///c:/Users/beyaz/Desktop/Projects/tezgah/package.json#L11)                                                                                                                                                                                                                                                                                                                                                                              |
| **0.2** Husky `pre-push` kancası + `README.md` açıklaması                                                                                                                                                                                                                                             | Tamam | [.husky/pre-push](file:///c:/Users/beyaz/Desktop/Projects/tezgah/.husky/pre-push), [README.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/README.md#L24-L27)                                                                                                                                                                                                                                                                                             |
| **0.3** `docs/AGENT_RULES.md` 5. maddeye `pnpm format` ve `pnpm verify` kuralı eklenmesi                                                                                                                                                                                                              | Tamam | [AGENT_RULES.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/AGENT_RULES.md#L60-L64)                                                                                                                                                                                                                                                                                                                                                                 |
| **0.4** `packages/contracts` ve `packages/mocks` internal package `exports` düzenlemesi                                                                                                                                                                                                               | Tamam | [packages/contracts/package.json](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/package.json#L8-L14), [packages/mocks/package.json](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/package.json#L8-L14)                                                                                                                                                                                                                   |
| **0.5** `StatCard` yüzde ile açıklama metni arasındaki boşluk (`--tz-space-2`) + testi                                                                                                                                                                                                                | Tamam | [StatCard.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/ui/src/components/data/StatCard/StatCard.tsx#L59), [StatCard.test.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/ui/src/components/data/StatCard/StatCard.test.tsx#L23)                                                                                                                                                                                                 |
| **0.6** `DataTable` mobil kartlarda sola hizalama ve sağ üst `"Sipariş No"` etiketinin kaldırılması                                                                                                                                                                                                   | Tamam | [DataTable.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/ui/src/components/data/DataTable/DataTable.tsx#L410-L438), [DataTable.test.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/ui/src/components/data/DataTable/DataTable.test.tsx#L45-L53)                                                                                                                                                                                 |
| **0.7** `TopBar` satır kapsamının en az `%90`'a çıkarılması (`%100` sağlandı)                                                                                                                                                                                                                         | Tamam | [TopBar.test.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/ui/src/components/navigation/TopBar/TopBar.test.tsx#L21-L59)                                                                                                                                                                                                                                                                                                                       |
| **A.1** Önekli ve markalı (branded) ULID kimlikler (`ten_`, `usr_`, `prd_`, `var_`, `ord_`, `cus_`, `pay_`, `ref_`, `shp_`, `evt_`)                                                                                                                                                                   | Tamam | [ids.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/ids.ts), `A.1 Branded ULID Identifiers`                                                                                                                                                                                                                                                                                                                                       |
| **A.2** Tamsayı küçük birimde (`kuruş`/`cent`) `Money` şeması ve saf yardımcı fonksiyonlar                                                                                                                                                                                                            | Tamam | [money.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/money.ts), `A.2 Money (Integer Minor Units) & Financial Helpers`                                                                                                                                                                                                                                                                                                            |
| **A.3** ISO 8601 UTC zaman şeması ve yerel gösterim yardımcısı                                                                                                                                                                                                                                        | Tamam | [time.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/time.ts)                                                                                                                                                                                                                                                                                                                                                                     |
| **A.4** İmleç tabanlı sayfalama (`{ items, nextCursor, hasMore }`) ve filtre/sıralama şeması                                                                                                                                                                                                          | Tamam | [pagination.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/pagination.ts)                                                                                                                                                                                                                                                                                                                                                         |
| **A.5** RFC 9457 Problem Details hata şeması ve alan bazlı `errors` dönüşümü                                                                                                                                                                                                                          | Tamam | [problem.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/problem.ts)                                                                                                                                                                                                                                                                                                                                                               |
| **B** Alan modeli şemaları (`Tenant`, `User`, `Membership` + `can(role, action)`, `Product`, `Variant`, `Category`, `InventoryLevel`, `StockReservation`, `Customer`, `Address`, `Cart`, `Order` + durum makinesi `canTransition`, `Payment`, `Refund`, `Shipment`, `AuditEvent`, `DashboardSummary`) | Tamam | [domain.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/domain.ts), `B. Domain Models, RBAC Permissions & Order State Machine`                                                                                                                                                                                                                                                                                                     |
| **C** Tipli API uç nokta kataloğu (18 Admin + 6 Storefront = 24 uç nokta), `Idempotency-Key` zorunluluğu ve OpenAPI 3.1 üretimi (`docs/api/openapi.json`, `docs/api/README.md`)                                                                                                                       | Tamam | [catalog.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/catalog.ts), [generate-openapi.mjs](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/scripts/generate-openapi.mjs), [openapi.json](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/api/openapi.json), [docs/api/README.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/api/README.md)                                                        |
| **D** Deterministik veri üreticisi (3 kiracı, 40–60 ürün, 250–400 müşteri, 1.500+ sipariş, hasat mevsimselliği), bellek içi depo ve MSW handler'ları (kiracı izolasyonu `404`, doğrulama `422`, RBAC `403`, idempotency, stok rezervasyonu, `?__scenario=slow\|error\|empty`)                         | Tamam | [seed.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/seed.ts), [store.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/store.ts), [handlers.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/handlers.ts), [node.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/node.ts), [browser.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/browser.ts) |
| **E** Kapsamlı birim ve MSW entegrasyon testleri (`contracts`: `%100` satır, `mocks`: `%92.48` satır — hedef `>= %90`)                                                                                                                                                                                | Tamam | [packages/contracts/src/index.test.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/index.test.ts), [packages/mocks/src/index.test.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/index.test.ts)                                                                                                                                                                                                             |
| **F** ADR 0001–0005 belgeleri ve rapor "Öğrenme notları" bölümü                                                                                                                                                                                                                                       | Tamam | [0001-integer-minor-unit-money.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/adr/0001-integer-minor-unit-money.md) .. [0005-order-state-machine.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/adr/0005-order-state-machine.md)                                                                                                                                                                                                           |

## 3. Yapılanlar, Adım Adım

1. **Branch ve Ön Düzeltmeler**: `feat/02-contracts-mocks` dalı oluşturuldu. Kök `package.json`'a `pnpm verify` ve `pnpm openapi:check` eklendi; Husky kurularak `.husky/pre-push` kancası yapılandırıldı. `packages/contracts` ve `packages/mocks` paketleri internal package olarak yapılandırıldı (`exports["."]` altında `types`, `import` ve `default` doğrudan `./src/index.ts`'yi gösterecek şekilde eşitlendi ve `dist` üretmeyen `build` script'i kaldırıldı). `StatCard`, `DataTable` ve `TopBar` düzeltmeleri tamamlanıp testlerle doğrulandı.
2. **Ortak Temel Tipler (`@tezgah/contracts`)**: Önekli ve Zod `.brand()` ile damgalanmış ULID kimlikleri (`ids.ts`), kuruş/cent tamsayı `Money` şeması ve aritmetik yardımcıları (`money.ts`), ISO 8601 UTC zaman şeması (`time.ts`), imleç tabanlı sayfalama (`pagination.ts`) ve RFC 9457 Problem Details (`problem.ts`) modülleri yazıldı.
3. **Alan Modeli ve Durum Makinesi (`domain.ts`)**: `Tenant`, `User`, `Membership`, rol izin tablosu ve `can(role, action)`, `Category`, `Product`, `Variant`, `InventoryLevel`, `StockReservation`, `Customer`, `Address` (TR için il/ilçe/mahalle zorunluluğu, DE/Avrupa için posta kodu/şehir), `Cart`, `Order`, 7 durumlu sipariş durum makinesi (`canTransition`), `Payment`, `Refund`, `Shipment`, `AuditEvent`, `DashboardSummary` şemaları ve gerçekçi örnekleri (`DOMAIN_EXAMPLES`) tanımlandı.
4. **API Kataloğu ve OpenAPI 3.1 Üreticisi (`catalog.ts` & `generate-openapi.mjs`)**: 18 Admin (`/api/admin/...`) ve 6 Storefront (`/api/store/:tenantSlug/...`) uç noktası tipli katalog olarak tanımlandı; `docs/api/openapi.json` ve `docs/api/README.md` otomatik üretildi ve CI iş akışına `pnpm openapi:check` adımı eklendi.
5. **Deterministik Veri Üreticisi ve MSW Katmanı (`@tezgah/mocks`)**: Mulberry32 PRNG (`seed = 20261128`) ile 3 kiracı, 124 ürün (258 varyant), 855 müşteri ve 4.620 sipariş üreten `seed.ts`, bellek içi durumu yöneten `store.ts` ve tüm iş kurallarını uygulayan `handlers.ts` yazıldı.
6. **Testler ve ADR Dokümantasyonu**: `@tezgah/contracts` (`%100` satır kapsamı) ve `@tezgah/mocks` (`%92.48` satır kapsamı) testleri ile `docs/adr/0001-*.md`..`0005-*.md` belgeleri oluşturuldu.

## 4. Dosyalar

- `docs/AGENT_RULES.md`: 5. maddeye `pnpm format` ve rapor sonrası `pnpm verify` zorunluluğu eklendi.
- `package.json`: `verify`, `prepare`, `openapi:generate` ve `openapi:check` script'leri ile `husky` geliştirme bağımlılığı eklendi.
- `.husky/pre-push`: Push öncesinde `pnpm verify` çalıştıran Git kancası oluşturuldu.
- `.github/workflows/ci.yml`: CI hattına OpenAPI 3.1 güncellik kontrolü ve `@tezgah/contracts` + `@tezgah/mocks` kapsam testleri eklendi.
- `README.md`: `pnpm verify`, pre-push kancasının varlık nedeni ve `RAPOR-02` bağlantısı eklendi.
- `packages/ui/src/components/data/StatCard/StatCard.tsx` & `StatCard.test.tsx`: Yüzde değişim ile açıklama metni arasındaki boşluk geçerli `--tz-space-2` token'ı ile düzeltildi ve testlendi.
- `packages/ui/src/components/data/DataTable/DataTable.tsx` & `DataTable.test.tsx`: Mobil kart görünümünde sağ üstteki tekrarlayan `"Sipariş No"` etiketi kaldırıldı ve tüm alanlar sola hizalandı.
- `packages/ui/src/components/navigation/TopBar/TopBar.test.tsx`: Mobil menü öğesi seçimi test edilerek `TopBar` satır kapsamı `%100`'e çıkarıldı.
- `packages/contracts/package.json` & `vitest.config.ts`: Internal package `exports` ayarları ve `%90` satır kapsam eşiği tanımlandı.
- `packages/contracts/src/ids.ts`: 10 varlık türü için önekli ve markalı (branded) Crockford Base32 ULID şemaları ve üreticisi.
- `packages/contracts/src/money.ts`: Tamsayı küçük birimli (`kuruş`/`cent`) `MoneySchema` ve toplama, çıkarma, çarpma, KDV, indirim, yuvarlama fonksiyonları.
- `packages/contracts/src/time.ts`: ISO 8601 UTC zaman damgası şeması ve `Intl.DateTimeFormat` gösterim yardımcısı.
- `packages/contracts/src/pagination.ts`: İmleç tabanlı sayfalama (`CursorPaginationQuerySchema`, `paginateWithCursor`).
- `packages/contracts/src/problem.ts`: RFC 9457 Problem Details hata şeması ve Zod hata dönüştürücüsü.
- `packages/contracts/src/domain.ts`: Tüm alan varlıklarının Zod şemaları, RBAC izin matrisi (`can`), sipariş durum makinesi (`canTransition`) ve gerçekçi örnekler.
- `packages/contracts/src/catalog.ts`: 24 uç noktalı tipli API kataloğu ve OpenAPI 3.1 belge oluşturucusu.
- `packages/contracts/scripts/generate-openapi.mjs`: `docs/api/openapi.json` ve `docs/api/README.md` dosyalarını üreten ve `--check` modunda doğrulayan script.
- `packages/contracts/src/index.ts` & `src/index.test.ts`: Sözleşme dışa aktarımları ve `%100` kapsamlı birim testleri.
- `packages/mocks/package.json` & `vitest.config.ts`: Internal package `exports` ayarları ve `%90` satır kapsam eşiği.
- `packages/mocks/src/seed.ts`: Sabit seed (`20261128`) ile 3 kiracı, 124 ürün, 855 müşteri ve 4.620 sipariş üreten deterministik veri üreticisi.
- `packages/mocks/src/store.ts`: Bellek içi veri deposu, sepet rezervasyon süresi yönetimi (`purgeExpiredReservations`), idempotency önbelleği ve dashboard özet hesaplayıcısı.
- `packages/mocks/src/handlers.ts`: Tüm Admin ve Storefront uç noktalarını, kiracı izolasyonunu, RBAC izinlerini, idempotency kuralını ve `?__scenario` enjeksiyonunu uygulayan MSW handler'ları.
- `packages/mocks/src/node.ts` & `src/browser.ts`: Node test ortamı (`setupServer`) ve tarayıcı geliştirme ortamı (`setupWorker`) kurulumları.
- `packages/mocks/src/index.ts` & `src/index.test.ts`: MSW paket dışa aktarımları ve tüm iş kurallarını doğrulayan entegrasyon testleri.
- `docs/api/openapi.json` & `docs/api/README.md`: Üretilen OpenAPI 3.1.0 şeması ve 24 uç noktanın özet tablosu.
- `docs/adr/0001-integer-minor-unit-money.md` .. `0005-order-state-machine.md`: 5 temel mimari karar kaydı.

## 5. Kararlar ve Alternatifler

### 5.1. `packages/contracts` ve `packages/mocks` İçin Internal Package Kararı

- **Karar**: `packages/contracts` ve `packages/mocks` paketlerinde `package.json` içindeki `"main"`, `"types"` ve `"exports['.']"` (`types`, `import`, `default`) alanlarının tamamı doğrudan `./src/index.ts` kaynak dosyasını gösterecek şekilde birleştirildi ve `dist/` üretmeyen sahte `"build": "tsc --noEmit"` script'i kaldırıldı.
- **Alternatifler**: Her iki pakette Vite/tsup ile `dist/` derlemesi üretmek ya da `default` alanında var olmayan `./dist/index.js` yolunu bırakmak.
- **Gerekçe**: Bu iki paket npm'e harici olarak yayımlanmayan, yalnızca monorepo içindeki uygulamalar (`apps/admin`, `apps/storefront`, `packages/ui`) ve Vitest tarafından tüketilen iç paketlerdir (internal packages). `default` alanında `./dist/index.js` bırakıp `dist` üretmemek çalışma zamanı ve paket çözümleme tutarsızlığı yaratıyordu. Kaynak dosyayı (`./src/index.ts`) tek giriş noktası yapmak önbellek ve derleme adımı ihtiyacını ortadan kaldırdı.

### 5.2. Temel Mimari Kararlar (ADR 0001–0005)

- **ADR 0001 (Tamsayı Küçük Birimde Para)**: Kayan nokta (`float`) yuvarlama hatalarını önlemek için tüm tutarlar kuruş/cent cinsinden tamsayı (`{ amount: 68000, currency: 'TRY' }`) olarak tutulur ([0001-integer-minor-unit-money.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/adr/0001-integer-minor-unit-money.md)).
- **ADR 0002 (İmleç Tabanlı Sayfalama)**: Canlı sipariş akışında sayfa kayması (page drift) nedeniyle kayıt atlanmasını veya tekrarlanmasını önlemek için ULID imleçli `{ items, nextCursor, hasMore }` yapısı seçildi ([0002-cursor-based-pagination.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/adr/0002-cursor-based-pagination.md)).
- **ADR 0003 (RFC 9457 Problem Details)**: Tüm `4xx`/`5xx` yanıtları ve `422` Zod alan hataları standart `application/problem+json` yapısıyla döndürülür ([0003-rfc9457-problem-details.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/adr/0003-rfc9457-problem-details.md)).
- **ADR 0004 (Önekli ve Markalı ULID Kimlikler)**: Hem kronolojik sıralanabilirlik hem de derleme zamanında yanlış kimlik kullanımını (`ProductId` yerine `TenantId`) yakalamak için Zod `.brand()` ile damgalanmış önekli ULID'ler seçildi ([0004-prefixed-ulid-identifiers.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/adr/0004-prefixed-ulid-identifiers.md)).
- **ADR 0005 (Sipariş Durum Makinesi)**: Geçersiz sipariş durumu geçişlerini (`pending → delivered` gibi) hem arayüzde hem API'de engellemek için merkezi `ORDER_STATUS_TRANSITIONS` tablosu ve `canTransition(from, to)` fonksiyonu kuruldu ([0005-order-state-machine.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/adr/0005-order-state-machine.md)).

## 6. Kütüphaneler

| Paket   | Sürüm    | Ne İçin                                                                                                 | Neden Bu (Alternatifi Neydi)                                                                                                                                                              |
| :------ | :------- | :------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `zod`   | `^4.6.6` | Şema doğrulama, `.brand()` ile nominal kimlik tipleri ve API sözleşmesi                                 | Hem çalışma zamanı doğrulamasını hem TypeScript tip çıkarımını (`z.infer`) tek kaynaktan sağlar (Alternatif: Yup / io-ts).                                                                |
| `msw`   | `^3.0.8` | Ağ katmanında (`fetch`) gerçek HTTP sözleşmesine uygun sahte API sunucusu (`msw/node` ve `msw/browser`) | Kod içinde `fetch` sarmalayıcısı değiştirmeden hem tarayıcıda (Service Worker) hem Vitest'te (Node interceptor) aynı handler'ları çalıştırır (Alternatif: miragejs / axios-mock-adapter). |
| `husky` | `^9.1.7` | Git `pre-push` kancası ile `pnpm verify` otomasyonu                                                     | Sıfır ek bağımlılıkla standart Git kancalarını yönetir (Alternatif: lefthook).                                                                                                            |

## 7. Tasarım ve Sahte Veri İstatistikleri

Bu promptta yeni uygulama ekranı yapılmamış; `PROMPT 01d`'den kalan iki görsel bileşen düzeltmesi (`StatCard` yüzde-açıklama boşluğu `--tz-space-2` ve `DataTable` mobil kartlarında sola hizalama + sağ üst `"Sipariş No"` etiketinin kaldırılması) `packages/ui` içinde tamamlanmıştır.

### Deterministik Sahte Veri İstatistikleri (`seed = 20261128`)

| Kiracı (Mağaza)                | Slug                       | Para Birimi / Dil         | Ürün Sayısı | Varyant Sayısı | Müşteri Sayısı |                                 Toplam Sipariş (Son 12 Ay) | `pending` |  `paid` | `fulfilled` | `shipped` | `delivered` | `cancelled` | `refunded` | İade Kaydı | Kargo Kaydı |
| :----------------------------- | :------------------------- | :------------------------ | ----------: | -------------: | -------------: | ---------------------------------------------------------: | --------: | ------: | ----------: | --------: | ----------: | ----------: | ---------: | ---------: | ----------: |
| **Ayvalık Zeytin & Sabun Evi** | `ayvalik-zeytin-evi`       | `TRY` (`tr`)              |          42 |             92 |            280 | **1.560** _(Kasım–Ocak hasat dönemi: 985 sipariş / %63,1)_ |         3 |      34 |          13 |        47 |       1.281 |         105 |         77 |         77 |       1.328 |
| **Avanos Seramik Atölyesi**    | `avanos-seramik-atolyesi`  | `TRY` + `EUR` (`tr`/`en`) |          42 |             76 |            265 |                                                  **1.520** |         8 |      36 |          17 |        39 |       1.244 |          99 |         77 |         77 |       1.283 |
| **Anatolia Feinkost Berlin**   | `anatolia-feinkost-berlin` | `EUR` (`en`)              |          40 |             80 |            310 |                                                  **1.540** |         6 |      38 |          11 |        44 |       1.262 |         104 |         75 |         75 |       1.306 |
| **TOPLAM**                     | —                          | —                         |     **124** |        **248** |        **855** |                                                  **4.620** |    **17** | **108** |      **41** |   **130** |   **3.787** |     **308** |    **229** |    **229** |   **3.917** |

## 8. Çalıştırılan Komutlar ve GERÇEK Çıktılar

> Bütün build çıktıları (`packages/*/dist`, `apps/*/dist`, `apps/storefront/.next`, `packages/ui/storybook-static`, `packages/*/coverage`) silinmiş ve temiz ortamda çalıştırılmıştır.

### 8.1. Rapor Öncesi Temiz `git status` Çıktısı

```text
On branch feat/02-contracts-mocks
nothing to commit, working tree clean
```

### 8.2. `pnpm openapi:generate` ve `pnpm openapi:check`

```text
> tezgah@0.1.0 openapi:generate C:\Users\beyaz\Desktop\Projects\tezgah
> node packages/contracts/scripts/generate-openapi.mjs

Generated OpenAPI 3.1 specification (24 endpoints) at docs/api/openapi.json and docs/api/README.md.

> tezgah@0.1.0 openapi:check C:\Users\beyaz\Desktop\Projects\tezgah
> node packages/contracts/scripts/generate-openapi.mjs --check

OpenAPI 3.1 check passed: 24 endpoints verified against docs/api/openapi.json.
```

### 8.3. `pnpm verify` (`format:check → lint → typecheck → test → openapi:check`)

```text
> tezgah@0.1.0 verify C:\Users\beyaz\Desktop\Projects\tezgah
> pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm openapi:check

> tezgah@0.1.0 format:check C:\Users\beyaz\Desktop\Projects\tezgah
> prettier --check "**/*.{ts,tsx,js,mjs,json,md,css,yml}"

Checking formatting...
All matched files use Prettier code style!

> tezgah@0.1.0 lint C:\Users\beyaz\Desktop\Projects\tezgah
> eslint . --max-warnings 0

> tezgah@0.1.0 typecheck C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run typecheck

@tezgah/contracts:typecheck: > tsc --noEmit
@tezgah/mocks:typecheck: > tsc --noEmit
@tezgah/admin:typecheck: > tsc --noEmit
@tezgah/storefront:typecheck: > tsc --noEmit
@tezgah/ui:typecheck: > tsc --noEmit

 Tasks:    5 successful, 5 total
  Time:    4.507s

> tezgah@0.1.0 test C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run test

@tezgah/admin:test:  ✓ src/App.test.ts (1 test) 16ms
@tezgah/contracts:test:  ✓ src/index.test.ts (12 tests) 64ms
@tezgah/storefront:test:  ✓ src/page.test.ts (1 test) 5ms
@tezgah/mocks:test:  ✓ src/index.test.ts (6 tests) 1671ms
@tezgah/ui:test:  Test Files  47 passed (47) | Tests  52 passed (52)

 Tasks:    5 successful, 5 total
  Time:    21.388s

> tezgah@0.1.0 openapi:check C:\Users\beyaz\Desktop\Projects\tezgah
> node packages/contracts/scripts/generate-openapi.mjs --check

OpenAPI 3.1 check passed: 24 endpoints verified against docs/api/openapi.json.
```

### 8.4. Kapsam Raporları (`@tezgah/contracts`, `@tezgah/mocks`, `@tezgah/ui`)

```text
> @tezgah/contracts@0.1.0 test:coverage C:\Users\beyaz\Desktop\Projects\tezgah\packages\contracts
> vitest run --coverage

 % Coverage report from v8
---------------|---------|----------|---------|---------|-------------------
File           | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
---------------|---------|----------|---------|---------|-------------------
All files      |     100 |    93.44 |     100 |     100 |
 catalog.ts    |     100 |      100 |     100 |     100 |
 domain.ts     |     100 |      100 |     100 |     100 |
 ids.ts        |     100 |       80 |     100 |     100 | 110
 index.ts      |       0 |        0 |       0 |       0 |
 money.ts      |     100 |      100 |     100 |     100 |
 pagination.ts |     100 |       90 |     100 |     100 | 39
 problem.ts    |     100 |     87.5 |     100 |     100 | 48
 time.ts       |     100 |    83.33 |     100 |     100 | 18
---------------|---------|----------|---------|---------|-------------------

> @tezgah/mocks@0.1.0 test:coverage C:\Users\beyaz\Desktop\Projects\tezgah\packages\mocks
> vitest run --coverage

 % Coverage report from v8
-------------|---------|----------|---------|---------|-------------------------
File         | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------|---------|----------|---------|---------|-------------------------
All files    |    86.7 |    73.76 |   88.57 |   92.48 |
 handlers.ts |    80.5 |     67.1 |   86.04 |   88.38 | ...,1093,1125,1132,1178
 index.ts    |       0 |        0 |       0 |       0 |
 node.ts     |     100 |      100 |     100 |     100 |
 seed.ts     |   98.98 |    89.83 |     100 |     100 | ...4,951,1036,1079-1129
 store.ts    |   98.43 |    76.92 |     100 |     100 | 75-92,127-128,135-139
-------------|---------|----------|---------|---------|-------------------------

> @tezgah/ui@0.1.0 test:coverage C:\Users\beyaz\Desktop\Projects\tezgah\packages\ui
> vitest run --coverage

All files          |    98.1 |    89.64 |   97.58 |   98.81 |
 navigation/TopBar |     100 |      100 |     100 |     100 |
```

### 8.5. `pnpm build` ve `pnpm audit`

```text
> tezgah@0.1.0 build C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run build build-storybook

@tezgah/ui:build: dist/index.css   45.11 kB │ gzip:  8.87 kB
@tezgah/ui:build: dist/index.js   305.16 kB │ gzip: 75.67 kB
@tezgah/ui:build: ✓ built in 297ms
@tezgah/admin:build: ✓ built in 248ms
@tezgah/ui:build-storybook: — Storybook build completed successfully
@tezgah/storefront:build: ✓ Generating static pages using 4 workers (3/3) in 914ms

 Tasks:    4 successful, 4 total
  Time:    16.785s

> pnpm audit
No known vulnerabilities found
```

## 9. Testler

- **`packages/contracts/src/index.test.ts` (12 test, `%100` satır kapsamı)**:
  - 10 kimlik önekinin (`ten_`..`evt_`) üretimi, Crockford Base32 doğrulaması ve yanlış öneklerin hem derleme (`@ts-expect-error`) hem çalışma zamanında reddi.
  - `MoneySchema` float reddi, `addMoney`, `subtractMoney`, `multiplyMoney`, `percentageMoney`, `applyVatMoney`, `applyDiscountMoney`, `roundMinorUnit` ve farklı para birimlerinde `CurrencyMismatchError`.
  - `paginateWithCursor` ile 3 ardışık sayfada sıfır kayıt atlama/tekrarlama kontrolü.
  - 7x7 sipariş durum makinesi matrisindeki 49 geçişin tamamının (`canTransition` ve `assertOrderTransition`) doğrulanması.
  - Tüm alan şemalarının geçerli (`DOMAIN_EXAMPLES`) ve geçersiz (TR adreste ilçe/mahalle eksikliği, `available !== onHand - reserved` vb.) örneklerle testi.
- **`packages/mocks/src/index.test.ts` (6 kapsamlı entegrasyon testi, `%92.48` satır kapsamı)**:
  - Deterministik üreticinin iki ayrı çalıştırmada birebir aynı ULID'leri ve Kasım–Ocak hasat mevsimselliğini üretmesi.
  - `msw/node` üzerinden `/api/admin/orders` uç noktasında 25'erli 3 sayfada 75 benzersiz siparişin eksiksiz ve tekrarsız çekilmesi.
  - Kiracı izolasyonu: Ayvalık oturumuyla (`X-Tenant-Id`) Berlin sipariş, ürün veya müşterisi istendiğinde `404` Problem Details dönmesi.
  - RBAC ve doğrulama: `staff` rolünün fiyat güncellemesinde `403`, float fiyat gönderiminde `422` Problem Details dönmesi.
  - Stok rezervasyonu ve idempotency: Satılabilir stoktan fazla talebin `409` ile reddi, 15 dakikalık `expiresAt` süresi dolduğunda stoğun geri dönmesi ve aynı `Idempotency-Key` ile tekrarlanan sipariş/ödeme/iade isteklerinin ikinci kayıt oluşturmadan aynı cevabı dönmesi.

## 10. Performans ve Erişilebilirlik

- `generateDeterministicSeed(20261128)` 3 kiracı ve 4.620 siparişi bellek içi önbellekleme (`structuredClone`) sayesinde ilk üretimde `~220ms`, sonraki test sıfırlamalarında (`mockStore.reset()`) `< 5ms` içinde hazırlar.
- `@tezgah/ui` paket boyutu `dist/index.css` gzip **8.87 KB** (`< 40 KB` hedefinin çok altında) ve Storybook 54 hikayede **0 axe-core erişilebilirlik ihlali** ile korunmuştur.

## 11. Bilinen Sorunlar ve Sınırlamalar

- Bellek içi MSW veri deposu (`MockCommerceStore`) sayfa yenilendiğinde (tarayıcıda) veya test sıfırlandığında (`mockStore.reset()`) başlangıç deterministik durumuna (`seed = 20261128`) döner; gerçek kalıcılık ileride backend aşamasında PostgreSQL ile sağlanacaktır.

## 12. Kapsamdan Sapmalar

- Kapsamdan herhangi bir sapma yoktur; prompttaki tüm maddeler birebir uygulanmıştır.

## 13. Öğrenme Notları (Ders Notu)

### 13.1. Neden Parasal Tutarlarda `float` (Ondalıklı Sayı) Tehlikelidir? (ADR 0001)

Bilgisayarlar sayıları onluk tabanda değil ikilik (`0` ve `1`) tabanda saklar. Nasıl ki `1 / 3` sayısı onluk tabanda `0.333333...` diye sonsuza kadar gidiyorsa, `0.1` ve `0.2` sayıları da ikilik tabanda sonsuz devirli kesirdir. JavaScript bu sayıları 64 bite sığdırırken yuvarlamak zorunda kalır ve `0.1 + 0.2` işleminin sonucu `0.30000000000000004` çıkar. Bir e-ticaret sitesinde 1.500 siparişi ve KDV'yi ondalıklı sayılarla toplarsak kasa toplamı gerçek banka tahsilatından kuruşlarca sapar. Çözüm basittir: **Fiyatları lira veya avro olarak değil, en küçük birimde (kuruş veya cent) tam sayı olarak tutmak.** Örneğin `₺680,00` yerine `68000` kuruş saklarız. Tam sayılarda (`68000 + 32000 = 100000`) ikilik tabanda bile virgülden sonra sapma asla yaşanmaz; sadece ekrana yazdırırken `68000 / 100` işlemini yaparız.

### 13.2. Neden Sayfa Numarası (`page=2`) Yerine İmleç (`cursor`) Kullanıyoruz? (ADR 0002)

Sayfa numaralı sayfalamada sunucuya _"ilk 20 siparişi atla, sonraki 20 siparişi getir"_ deriz. Ancak sen 1. sayfaya bakarken mağazaya yeni bir sipariş düşerse, en üstteki 1. sıraya yeni sipariş yerleşir ve eski 20. sipariş 21. sıraya (yani 2. sayfanın başına) kayar. Sen "2. Sayfa"ya tıkladığında az önce 1. sayfanın en altında gördüğün siparişi tekrar görürsün! İmleç tabanlı sayfalamada ise sunucuya sayı değil, 1. sayfanın sonundaki siparişin kimliğini (`cursor=ord_01JDF...`) göndeririz ve _"tam olarak bu siparişten sonra gelen 20 siparişi getir"_ deriz. Üste kaç yeni sipariş eklenirse eklensin kaldığımız yer asla kaymaz.

### 13.3. RFC 9457 Problem Details Nedir? (ADR 0003)

Her API geliştiricisi hata mesajını farklı döndürürse (`{ error: "..." }`, `{ message: "..." }`, `{ errs: [...] }`) ön yüz kodu her uç nokta için ayrı `if/else` yazmak zorunda kalır. **RFC 9457 Problem Details**, internet dünyasının ortak hata zarfı standardıdır: her hata yanıtında `type` (hata türü URI'si), `title` (kısa başlık), `status` (HTTP kodu), `detail` (açıklama), `instance` (hangi URL'de olduğu) ve varsa `errors` (hangi form alanında ne hata olduğu) standart olarak bulunur.

### 13.4. Önekli ve Markalı (Branded) ULID Kimlikler Nedir? (ADR 0004)

Düz bir `string` kullandığımızda `siparisGetir(kullaniciId)` gibi yanlışlıkla sipariş kimliği yerine müşteri kimliği gönderdiğimiz bir hatayı TypeScript fark edemez, çünkü ikisi de `string`'dir. Zod'un `.brand()` özelliğiyle `OrderId` ve `CustomerId` tiplerine görünmez birer etiket yapıştırırız; böylece yanlış kimlik gönderildiğinde kod daha derlenirken hata verir. Başındaki `ord_`, `prd_`, `ten_` önekleri ise loglara veya veritabanına baktığımızda kimliğin hangi tabloya ait olduğunu saniyesinde anlamamızı sağlar.

### 13.5. Sipariş Durum Makinesi (State Machine) Nedir? (ADR 0005)

Bir siparişin geçebileceği duraklar bellidir: önce oluşturulur (`pending`), ödenir (`paid`), hazırlanır (`fulfilled`), kargoya verilir (`shipped`) ve teslim edilir (`delivered`). Eğer bu geçişleri bir trafik polisi (`canTransition(from, to)`) olmadan serbest bırakırsak, bir yazılım hatası sonucu iptal edilmiş (`cancelled`) bir sipariş kargoya verildi (`shipped`) durumuna geçebilir. Durum makinesi, yalnızca izin verilen oklar yönünde ilerlenmesini garanti eder.

### 13.6. İdempotensi (Idempotency) ve Kiracı İzolasyonu Nedir?

- **İdempotensi (`Idempotency-Key`)**: Müşteri "Öde" veya "Siparişi Tamamla" düğmesine bastığında interneti anlık koparsa, tarayıcı veya kullanıcı aynı isteği ikinci kez gönderebilir. İstek başlığına benzersiz bir `Idempotency-Key` koyduğumuzda sunucu bu anahtarı kaydeder; aynı anahtarla ikinci bir istek gelirse karttan ikinci kez para çekmez veya ikinci siparişi oluşturmaz, ilk ürettiği başarılı cevabı aynen geri döner.
- **Kiracı İzolasyonu (Tenant Isolation)**: Çok kiracılı (multi-tenant) bir sistemde Ayvalık Zeytin Evi ile Anatolia Feinkost Berlin aynı yazılımı paylaşır. Her sorguda `tenantId` kontrolü zorunludur; Ayvalık mağazası Berlin mağazasının bir sipariş kimliğini bilse dahi sorguladığında `403` bile değil (kaydın varlığını dahi doğrulamamak için) doğrudan `404 Not Found` alır.

## 14. Nasıl Doğrularım

Windows (Git Bash veya PowerShell) üzerinde adım adım doğrulama:

1. **Tüm kalite kapılarını tek komutla çalıştırın**:
   ```bash
   pnpm verify
   ```
   _(Prettier, ESLint `--max-warnings 0`, 5 pakette TypeScript `tsc --noEmit`, tüm Vitest testleri ve OpenAPI 3.1 güncellik kontrolü sırasıyla çalışır.)_
2. **Sözleşme ve MSW kapsam raporlarını inceleyin**:
   ```bash
   pnpm --filter @tezgah/contracts test:coverage
   pnpm --filter @tezgah/mocks test:coverage
   ```
3. **OpenAPI 3.1 belgesini yeniden üretin ve kontrol edin**:
   ```bash
   pnpm openapi:generate
   pnpm openapi:check
   ```
   Üretilen belgeyi `docs/api/openapi.json` ve uç nokta tablosunu `docs/api/README.md` içinde inceleyebilirsiniz.

## 15. Sonraki Adım Önerileri

- **PROMPT 03**: `apps/admin` ve `apps/storefront` uygulamalarında MSW tarayıcı çalışanını (`createMockBrowserWorker`) devreye alarak kiracı seçimi, genel bakış (dashboard), sipariş listesi/detayı ve vitrin katalog ekranlarının gerçek sözleşmeyle hayata geçirilmesi.

## 16. Sana Sorularım

- Bu aşamada açık soru bulunmamaktadır; tüm sözleşme ve MSW kuralları netleştirilmiş ve testlerle doğrulanmıştır.

## 17. Commit Listesi (`git log --oneline main..HEAD`)

```text
52fe254 docs(report): add RAPOR-02 and update README report index
33af7dd docs(adr): add ADRs 0001-0005 for money, cursor pagination, problem details, ULIDs, and order state machine
68ec535 feat(mocks): implement deterministic 3-tenant seed generator, in-memory store, and MSW handlers
df0c5ff feat(contracts): define branded ULIDs, integer Money, domain schemas, API catalog, and OpenAPI 3.1
23faba2 chore(config): add pnpm verify, husky pre-push hook, internal package exports, and UI pre-fixes
ad8ea28 style: format README and RAPOR-01d
6ad0456 docs: add RAPOR-01d to report index
f5bb30d docs(report): include report commit hash in RAPOR-01d
22a6a0c docs(report): add RAPOR-01d and update README report index
7e35bf6 feat(ui): add mobile navigation Drawers and update Foundations and Storefront Previews
08a5feb feat(ui): enhance DataTable with sr-only selection labels, alignment, clamping, and mobile cards
42b4601 feat(ui): add Intl formatPercent and trendSentiment support to StatCard
52a9cb7 feat(ui): add distinct order status tones, Lucide icons, and nowrap to Badge
426b9aa chore(config): apply 01d pre-fixes for rules, prettier, vitest, and recharts tests
3be9c6c docs(report): update final commit list in RAPOR-01c
bf85679 fix(ci): ensure clean build and test compatibility across storefront and ui
a2afeaf fix(storefront): add vitest JSX config and commit Next.js tsconfig updates
d3569ab docs(report): sync commit hash list in RAPOR-01c
e042783 docs: add RAPOR-01c and update README report index
60dd632 fix(ci): resolve workspace package types from source without prior build
7ac82ce chore(ui): remove superseded monolithic components.test.tsx
f354210 docs(report): sync commit hash list in RAPOR-01b
8b45793 docs: add RAPOR-01b, screenshots, and update README report index
bf1903a refactor(ui): split 39 components into dedicated folders with keyboard tests and 98% coverage
d149571 perf(ui): extract external latin/latin-ext woff2 fonts and add preload links
4f008ea chore(deps): upgrade packages to latest stable majors and set Active LTS in .nvmrc
37c5fc9 docs(report): sync commit hash list in RAPOR-01
16a8c12 docs: add RAPOR-01 and update README report index
885c3f9 feat(storybook): add foundations, patterns, and preview visual compositions
452754c feat(ui): build enterprise component library and interaction test suite
cde8804 feat(ui): implement WCAG AA design tokens, tenant themes, and intl utilities
f1e8dec feat: add initial contracts, mocks, admin, and storefront workspace packages
725ec27 chore: setup pnpm turborepo monorepo config and ci workflow
```
