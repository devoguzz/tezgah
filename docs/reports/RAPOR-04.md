# RAPOR-04 · Admin: ürünler, varyantlar ve stok yönetimi

**Tarih:** 29 Kasım 2026  
**Branch:** `feat/04-products-inventory`  
**Durum:** Tamamlandı

---

## 1. Özet

Bu adımda Tezgah yönetim paneline (`apps/admin`) çok kiracılı katalog ve stok yönetimi yetenekleri uçtan uca kazandırılmıştır: URL senkronize arama/filtreleme/sıralama, imleç sayfalama ve toplu durum değiştirme destekli **Ürün Listesi (`/products`)**, React Hook Form + Zod doğrulamalı, sürükle-bırak görsel galerili, Kartezyen varyant üreticili ve kuruş (integer minor unit) tabanlı **Ürün Oluşturma ve Düzenleme (`/products/new`, `/products/$productId`)** ile denetim izi (`AuditEvent`) ve aktif sepet rezervasyonlarını içeren **Stok Yönetimi (`/inventory`)** ekranları tamamlanmıştır. Sözleşmeler (`@tezgah/contracts`, 38 OpenAPI 3.1 uç noktası), MSW sahte sunucu işleyicileri (`@tezgah/mocks`, `handlers.ts` %88,78 dal kapsamı) ve ortak bileşenler (`FileUpload`, `NumberField`) genişletilmiş; `staff` rolü için salt okunur fiyat koruması ve yalnızca `owner` rolüne açık ürün silme yetkisi hem istemci hem sunucu katmanında doğrulanmıştır. Temiz ortamda tüm kalite kapıları (`pnpm verify`, `pnpm build`, 10/10 Playwright E2E, 0 Axe erişilebilirlik ihlali, `/products` Lighthouse **99 / 100 / 100** ve `pnpm audit` 0 açık) eksiksiz geçmiştir.

---

## 2. Kapsam kontrolü

| Madde                                                                                                                  | Durum | Kanıt                                                                                                                                                                                                                                                                                                                                    |
| :--------------------------------------------------------------------------------------------------------------------- | :---- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Not: Açık GitHub issue'larına dokunulmaması**                                                                        | Tamam | Yalnızca Prompt 04 kapsamındaki ürün, varyant, stok ve kabuk gezinme dosyaları güncellendi (`git diff --name-status main..HEAD`).                                                                                                                                                                                                        |
| **A.1 `/products` arama, filtreler, sıralama (URL'de) ve imleç sayfalama**                                             | Tamam | [ProductsListPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/ProductsListPage.tsx), [router.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/router.tsx), `ProductsInventory.test.tsx` (`syncs /products filters in URL...`).                                                            |
| **A.2 Satırda küçük görsel, ad, varyant sayısı, fiyat aralığı, satılabilir stok + rozet, durum**                       | Tamam | [ProductsListPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/ProductsListPage.tsx), [product-utils.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/lib/product-utils.ts) (`computeProductPriceRange`), `docs/reports/assets/04/products-list-light-1440.png`.                            |
| **A.3 Toplu işlem: seçilenleri arşivle / aktif yap**                                                                   | Tamam | `POST /api/admin/products/bulk-status` ([handlers.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/handlers.ts)), [ProductsListPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/ProductsListPage.tsx), `ProductsInventory.test.tsx`.                                                   |
| **A.4 Boş durum: "İlk ürününü ekle" eylemiyle**                                                                        | Tamam | [ProductsListPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/ProductsListPage.tsx), [tr.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/i18n/messages/tr.ts) (`products.empty.firstProductAction`), `ProductsInventory.test.tsx`.                                                        |
| **B.1 RHF + Zod şemaları ve Problem Details alan bazlı sunucu hataları**                                               | Tamam | [ProductFormPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/ProductFormPage.tsx) (`mapProblemErrorsToForm`), `ProductsInventory.test.tsx` (`maps 409 server Problem Details errors to form fields`).                                                                                                       |
| **B.2 Ad, açıklama, kategori, durum, otomatik/düzenlenebilir benzersiz slug, FileUpload galeri**                       | Tamam | [ProductFormPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/ProductFormPage.tsx), [FileUpload.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/ui/src/components/form/FileUpload/FileUpload.tsx), `FileUpload.test.tsx`, `products-inventory.spec.ts` (Test 1).                                |
| **B.3 Seçenek + otomatik varyant kombinasyonları; SKU, barkod, ağırlık, NumberField kuruş fiyat (float yok)**          | Tamam | [product-utils.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/lib/product-utils.ts) (`generateVariantCombinations`, `majorToMinorUnits`), `product-utils.test.ts` (5 birim testi), `docs/reports/assets/04/product-form-light-1440.png`.                                                                              |
| **B.4 Kaydedilmemiş değişiklik varken sayfadan çıkma uyarısı**                                                         | Tamam | [ProductFormPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/ProductFormPage.tsx) (`useBlocker` + `enableBeforeUnload`), `products-inventory.spec.ts` (Test 3).                                                                                                                                             |
| **B.5 `Ctrl+S` ile kaydet, loading durumu, başarıda Toast**                                                            | Tamam | [ProductFormPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/ProductFormPage.tsx), `products-inventory.spec.ts` (Test 1).                                                                                                                                                                                   |
| **B.6 Yetki: `staff` fiyatları salt okunur + açıklamalı görür; silme sadece `owner`**                                  | Tamam | [domain.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/domain.ts) (`ROLE_PERMISSION_TABLE`), [NumberField.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/ui/src/components/form/NumberField/NumberField.tsx) (`readOnly`), `ProductsInventory.test.tsx`, `products-inventory.spec.ts` (Test 2). |
| **C.1 `/inventory` varyant tablosu: SKU, ürün, eldeki, rezerve, satılabilir, kritik eşik, durum**                      | Tamam | [InventoryPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/InventoryPage.tsx), `docs/reports/assets/04/inventory-dark-1440.png`.                                                                                                                                                                            |
| **C.2 Stok düzeltme (`artır`/`azalt`/`belirle` + zorunlu neden) → `AuditEvent` + `Timeline`**                          | Tamam | [handlers.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/handlers.ts), [InventoryPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/InventoryPage.tsx), `products-inventory.spec.ts` (Test 1).                                                                                         |
| **C.3 Satılabilir stok negatife düşemez (arayüz + mock handler `422`)**                                                | Tamam | [InventoryPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/InventoryPage.tsx) (`computePreviewCounts`), [handlers.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/handlers.ts), `products-inventory.spec.ts` (Test 2).                                                                |
| **C.4 Varyant başına kritik eşik düzenleme; Dashboard kritik stok kartı/listesi `/inventory?status=low` linki**        | Tamam | `PATCH /api/admin/inventory/:variantId/threshold`, [DashboardPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/DashboardPage.tsx), `products-inventory.spec.ts` (Test 1).                                                                                                                                    |
| **C.5 Aktif sepet rezervasyonları listesi (varyant, adet, bitiş zamanı)**                                              | Tamam | `GET /api/admin/inventory/reservations`, [InventoryPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/InventoryPage.tsx), `docs/reports/assets/04/inventory-light-390.png`.                                                                                                                                   |
| **D.1 SideNav'a "Ürünler" ve "Stok" (sayılarıyla); `Ctrl+K` paletine ürün araması ve "Yeni ürün" komutu**              | Tamam | [AdminShell.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/components/AdminShell.tsx), `products-inventory.spec.ts` (Test 1).                                                                                                                                                                                        |
| **E.1 Form şeması ve varyant kombinasyon üreticisi birim testleri**                                                    | Tamam | [product-utils.test.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/lib/product-utils.test.ts) (5/5 geçti).                                                                                                                                                                                                            |
| **E.2 Sayfa testleri (`msw/node`): filtreler/URL, doğrulama/sunucu hataları, slug benzersizliği, salt okunur alanlar** | Tamam | [ProductsInventory.test.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/ProductsInventory.test.tsx) (4/4 kapsamlı entegrasyon testi geçti).                                                                                                                                                                           |
| **E.3 Playwright E2E senaryoları + Axe 0 ihlal + Lighthouse `/products` ≥ 90 / 100 / ≥ 95**                            | Tamam | [products-inventory.spec.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/e2e/products-inventory.spec.ts) (4/4 yeni + 6/6 mevcut = 10/10 geçti), Axe: 0 ihlal, Lighthouse `/products`: **99 / 100 / 100**.                                                                                                                  |
| **TESLİM: 12 ekran görüntüsü (`docs/reports/assets/04/`), `RAPOR-04.md`, temiz ortam `pnpm verify` ve `git status`**   | Tamam | `docs/reports/assets/04/*.png` (12 dosya), [RAPOR-04.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/RAPOR-04.md), [README.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/README.md).                                                                                                                                |

---

## 3. Yapılanlar, adım adım

1. **Sözleşme Katmanının Genişletilmesi (`@tezgah/contracts`):**
   - `PermissionActionSchema` içerisine yalnızca `owner` rolüne tanımlı `'product:delete'` izni eklendi; `staff` rolüne ürün metinlerini ve görsellerini düzenleyebilmesi için `'product:write'` izni verilirken `'product:price:update'` izni kapalı tutuldu.
   - `ProductImageSchema`, `ProductOptionSchema`, `StockStatusSchema`, `computeVariantStockStatus`, `computeProductStockStatus`, `AdminProductListItemSchema`, `AdminInventoryItemSchema` ve `AdminStockReservationItemSchema` tanımlandı.
   - `API_CATALOG` ve `docs/api/openapi.json` toplam **38 uç noktaya** yükseltildi (`GET /api/admin/categories`, `GET /api/admin/products/check-slug`, `POST /api/admin/products/bulk-status`, `PATCH /api/admin/inventory/:variantId/threshold`, `GET /api/admin/inventory/reservations`, `DELETE /api/admin/products/:productId` vb.).
2. ** Deterministik Sahte Veri ve MSW İşleyicileri (`@tezgah/mocks`):**
   - `seed.ts` içerisinde her ürün için veri URI tabanlı küçük görsel önizlemeleri, varyant seçenekleri, `active`/`draft`/`archived` ürün durumları, başlangıç stok `AuditEvent` kayıtları ve süresi dolmamış aktif sepet rezervasyonları (`StockReservation`) üretildi.
   - `handlers.ts` üzerinde slug ve SKU çakışmalarını RFC 9457 Problem Details `errors: [{ field, message, code }]` biçiminde döndüren `409 Conflict` kontrolleri, `staff` rolünün fiyat veya karşılaştırma fiyatı değiştirmesini engelleyen `403 Forbidden` sunucu koruması, `increase`/`decrease`/`set` stok düzeltme modları ve negatif satılabilir stoğu reddeden `422 Unprocessable Entity` iş kuralları kodlandı.
3. **Tasarım Sistemi Bileşen Geliştirmeleri (`@tezgah/ui`):**
   - `FileUpload` bileşenine kontrollü `files` desteği, sürükle-bırak yükleme, yukarı/aşağı sıralama (`ArrowUp`/`ArrowDown`), ana görsel seçimi (`Star` + `Ana Görsel` rozeti) ve `URL.createObjectURL` yedekli önizleme eklendi.
   - `NumberField` bileşenine `readOnly` özelliği eklendi; salt okunur modda `aria-readonly="true"` atanması, artırma/azaltma düğmelerinin devre dışı bırakılması ve odaklanabilirliğin korunması sağlandı.
4. **Admin Ürün, Varyant, Stok ve Kabuk Ekranları (`apps/admin`):**
   - `/products`, `/products/new`, `/products/$productId` ve `/inventory` rotaları TanStack Router üzerinde URL arama şemaları ve kod bölme (`lazyRouteComponent`) ile tanımlandı.
   - `DashboardPage` üzerindeki `"Kritik Stoklu Varyant"` kartı ve `"Kritik Stoklu Ürünler"` bağlantıları `/inventory?status=low` adresine bağlandı; `AdminShell` yan menüsüne sayılarıyla `"Ürünler"` ve `"Stok"` öğeleri, `Ctrl+K` komut paletine ise `"Yeni ürün oluştur"` komutu ve canlı ürün adı/SKU araması eklendi.
5. **Birim, Entegrasyon, E2E, Erişilebilirlik ve Performans Doğrulaması:**
   - `product-utils.test.ts` ve `ProductsInventory.test.tsx` yazıldı; Playwright E2E paketi (`products-inventory.spec.ts`) ve gerçek oturum çereziyle kimlik doğrulayan Lighthouse betiği (`scripts/lighthouse.mjs`) çalıştırıldı.

### Koddan Doğrulanmış Durum ve Stok Hesaplama Diyagramları

#### A. Ürün Yayın Durumu Geçişleri (`ProductStatusSchema` — `packages/contracts/src/domain.ts`)

```mermaid
stateDiagram-v2
    [*] --> draft : Yeni ürün (Taslak seçilirse)
    [*] --> active : Yeni ürün (Varsayılan Aktif)
    draft --> active : Formdan kaydet / Toplu "Seçilenleri Aktif Yap"
    active --> draft : Formdan durumu "Taslak" olarak kaydet
    active --> archived : Formdan kaydet / Toplu "Seçilenleri Arşivle"
    draft --> archived : Formdan kaydet / Toplu "Seçilenleri Arşivle"
    archived --> active : Formdan kaydet / Toplu "Seçilenleri Aktif Yap"
    active --> [*] : DELETE /api/admin/products/:id (Yalnızca owner)
    draft --> [*] : DELETE /api/admin/products/:id (Yalnızca owner)
    archived --> [*] : DELETE /api/admin/products/:id (Yalnızca owner)
```

#### B. Varyant ve Ürün Stok Durumu Kuralları (`computeVariantStockStatus` & `InventoryAdjustBodySchema`)

```mermaid
flowchart TD
    A["Stok Düzeltme İsteği (increase / decrease / set + zorunlu neden)"] --> B{"nextOnHand >= 0 ve nextOnHand - reserved >= 0?"}
    B -- "Hayır" --> C["422 Unprocessable Entity (Satılabilir stok negatife düşemez)"]
    B -- "Evet" --> D["available = nextOnHand - reserved · AuditEvent(inventory.adjusted) yazılır"]
    D --> E{"available <= 0?"}
    E -- "Evet" --> F["out_of_stock (Tükendi - Critical Badge)"]
    E -- "Hayır" --> G{"available <= lowStockThreshold?"}
    G -- "Evet" --> H["low (Az Stok - Warning Badge)"]
    G -- "Hayır" --> I["in_stock (Stokta - Success Badge)"]
```

### Koddan Doğrulanmış Rol Yetki Matrisi ve Demo Kullanıcı Tablosu (`domain.ts` & `seed.ts`)

| Rol         | `product:read` | `product:write` | `product:price:update` | `product:delete` | `inventory:read` | `inventory:adjust` | Arayüz Davranışı                                                                                                           |
| :---------- | :------------: | :-------------: | :--------------------: | :--------------: | :--------------: | :----------------: | :------------------------------------------------------------------------------------------------------------------------- |
| **`owner`** |      Evet      |      Evet       |          Evet          |     **Evet**     |       Evet       |        Evet        | Tüm ürün/fiyat düzenleme + **Ürünü Sil** butonu açık                                                                       |
| **`admin`** |      Evet      |      Evet       |          Evet          |      Hayır       |       Evet       |        Evet        | Ürün ve fiyat düzenleme açık; **Ürünü Sil** butonu gizli (`403`)                                                           |
| **`staff`** |      Evet      |      Evet       |       **Hayır**        |      Hayır       |       Evet       |        Evet        | Fiyat ve karşılaştırma fiyatı **salt okunur + açıklamalı** (`PUT` fiyat değişimini `403` ile reddeder); stok düzeltme açık |

| Mağaza (Tenant)                            | Varsayılan Para / Dil | Rol     | Ad Soyad        | E-posta (`Şifre: Tezgah2026!`)   |
| :----------------------------------------- | :-------------------- | :------ | :-------------- | :------------------------------- |
| **Ayvalık Zeytin & Sabun Evi** (`forest`)  | `TRY` / `tr`          | `owner` | Sinan Kurtuluş  | `sinan@ayvalikzeytinevi.com.tr`  |
|                                            |                       | `admin` | Meltem Kurtuluş | `meltem@ayvalikzeytinevi.com.tr` |
|                                            |                       | `staff` | Barış Özdemir   | `baris@ayvalikzeytinevi.com.tr`  |
| **Avanos Seramik Atölyesi** (`terracotta`) | `TRY` / `tr`          | `owner` | Nevzat Çanakçı  | `nevzat@avanosseramik.com.tr`    |
|                                            |                       | `admin` | Dilara Çanakçı  | `dilara@avanosseramik.com.tr`    |
|                                            |                       | `staff` | Kaan Göreme     | `kaan@avanosseramik.com.tr`      |
| **Anatolia Feinkost Berlin** (`navy`)      | `EUR` / `en`          | `owner` | Tayfun Şimşek   | `tayfun@anatolia-feinkost.de`    |
|                                            |                       | `admin` | Hannah Weber    | `hannah@anatolia-feinkost.de`    |
|                                            |                       | `staff` | Moritz Klein    | `moritz@anatolia-feinkost.de`    |

---

## 4. Dosyalar

### Oluşturulan Dosyalar

- [product-utils.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/lib/product-utils.ts): Türkçe/Almanca/İngilizce slug üretici, kuruş–ana birim dönüştürücüleri, fiyat aralığı hesaplayıcı, Kartezyen varyant kombinasyon üreticisi ve Zod form şeması.
- [product-utils.test.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/lib/product-utils.test.ts): Slug üretimi, kuruş yuvarlama, fiyat aralığı, Kartezyen varyant kombinasyonu ve form şeması doğrulamaları için birim testleri.
- [ProductsListPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/ProductsListPage.tsx): URL senkronize filtreleme/sıralama, imleç sayfalama, toplu arşivleme/aktifleştirme ve boş durum destekli ürün listesi ekranı (`/products`).
- [ProductFormPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/ProductFormPage.tsx): Ürün oluşturma ve düzenleme, görsel galerisi, dinamik seçenek/varyant matrisi, `Ctrl+S`, `useBlocker` ve RBAC salt okunur fiyat korumalı form ekranı (`/products/new`, `/products/$productId`).
- [InventoryPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/InventoryPage.tsx): Varyant stok tablosu, satır içi kritik eşik düzenleyici, negatif stok korumalı düzeltme diyaloğu, stok geçmişi zaman çizelgesi ve aktif sepet rezervasyonları ekranı (`/inventory`).
- [ProductsInventory.test.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/ProductsInventory.test.tsx): `msw/node` ve Testing Library ile ürün listesi, form doğrulama, Problem Details sunucu hataları, slug benzersizliği, RBAC ve stok yönetimi entegrasyon testleri.
- [products-inventory.spec.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/e2e/products-inventory.spec.ts): Ürün oluşturma → liste → stok düzeltme → Dashboard kritik stok değişimi, `staff` salt okunur fiyat, negatif stok reddi, kaydedilmemiş değişiklik uyarısı, Axe erişilebilirlik ve 12 ekran görüntüsü Playwright E2E paketi.
- `docs/reports/assets/04/*.png`: `products-list`, `product-form` ve `inventory` ekranlarının açık/koyu tema ve 1440px/390px çözünürlükteki 12 tam sayfa ekran görüntüsü.
- [RAPOR-04.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/RAPOR-04.md): Prompt 04 kapsam, mimari karar, doğrulama çıktıları ve öğrenme notlarını içeren teslim raporu.

### Değiştirilen Dosyalar

- [pagination.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/pagination.ts): İmleç sayfalama sorgu şemasına `categoryId` ve `stockStatus` filtre alanları eklendi.
- [domain.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/domain.ts): `'product:delete'` izni, ürün görseli/seçeneği şemaları, stok durumu hesaplayıcıları, zenginleştirilmiş admin liste şemaları ve `totalVariantsCount` alanı eklendi.
- [catalog.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/catalog.ts): Kategori listeleme, slug kontrolü, ürün oluşturma/silme/toplu durum, stok eşiği güncelleme ve aktif sepet rezervasyonu uç noktaları tanımlandı.
- [index.test.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/contracts/src/index.test.ts): Yeni stok durumu hesaplayıcıları ve `product:delete` / `staff` RBAC kuralları için sözleşme testleri eklendi.
- [openapi.json](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/api/openapi.json): Sözleşme kataloğundaki 38 uç noktayı yansıtacak şekilde otomatik üretildi.
- [README.md (API)](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/api/README.md): Yeni ürün ve stok yönetimi uç noktalarının dokümantasyon tablosu güncellendi.
- [seed.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/seed.ts): Ürün küçük görselleri, varyant seçenekleri, durum çeşitliliği, başlangıç stok denetim olayları ve aktif sepet rezervasyonları eklendi.
- [store.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/store.ts): Monoton artan zaman damgası yardımcısı (`nextTimestampIso`), `totalVariantsCount` özeti ve genişletilmiş idempotency kayıt tipleri eklendi.
- [handlers.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/handlers.ts): Ürün CRUD, benzersiz slug/SKU `409` alan hataları, `staff` fiyat değişimi `403` engeli, toplu durum, stok düzeltme modları (`increase`/`decrease`/`set`) ve aktif rezervasyon işleyicileri eklendi.
- [index.test.ts (mocks)](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/mocks/src/index.test.ts): Yeni ürün ve stok iş kurallarını doğrulayan odaklı testler eklendi (`handlers.ts` dal kapsamı %88,78).
- [FileUpload.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/ui/src/components/form/FileUpload/FileUpload.tsx): Kontrollü galeri modu, sürükle-bırak, görsel sıralama ve ana görsel seçimi yetenekleri eklendi.
- [FileUpload.test.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/ui/src/components/form/FileUpload/FileUpload.test.tsx): Sürükle-bırak, sıralama ve ana görsel değiştirme etkileşim testleri eklendi.
- [NumberField.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/ui/src/components/form/NumberField/NumberField.tsx): Salt okunur (`readOnly`) görünüm, `aria-readonly` ve devre dışı artırma/azaltma düğmeleri eklendi.
- [NumberField.test.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/packages/ui/src/components/form/NumberField/NumberField.test.tsx): `readOnly` modunda değerin değiştirilemediğini doğrulayan birim testi eklendi.
- [api-client.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/lib/api-client.ts): Kategori, ürün CRUD, slug kontrolü, toplu durum, stok düzeltme/eşik ve rezervasyon istemci metotları bağlandı.
- [tr.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/i18n/messages/tr.ts): Ürün listesi, ürün formu, varyant düzenleyici, stok yönetimi ve rezervasyon Türkçe ICU mesajları eklendi.
- [en.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/i18n/messages/en.ts): Ürün ve stok yönetimi ekranlarının İngilizce ICU mesaj karşılıkları eklendi.
- [DashboardPage.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/pages/DashboardPage.tsx): Kritik stok StatCard ve liste bağlantıları `/inventory?status=low` adresine yönlendirildi.
- [AdminShell.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/components/AdminShell.tsx): Yan menüye sayılarıyla "Ürünler" ve "Stok" bağlantıları, `Ctrl+K` paletine ürün adı/SKU araması ve "Yeni ürün oluştur" komutu eklendi.
- [router.tsx](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/src/router.tsx): `/products`, `/products/new`, `/products/$productId` ve `/inventory` rotaları ile ekmek kırıntısı (breadcrumb) başlıkları tanımlandı.
- [admin.spec.ts](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/e2e/admin.spec.ts): Önceki adımların arşivlenmiş ekran görüntülerinin gereksiz yere üzerine yazılmasını önleyen dosya varlığı kontrolü eklendi (Axe denetimleri her çalışmada tam koşar).
- [lighthouse.mjs](file:///c:/Users/beyaz/Desktop/Projects/tezgah/apps/admin/scripts/lighthouse.mjs): Denetim öncesi Chrome DevTools protokolüyle gerçek `owner` oturumu açılması sağlandı ve `/products` hedefi eklendi.
- [README.md](file:///c:/Users/beyaz/Desktop/Projects/tezgah/README.md): "Raporlar" bölümüne `RAPOR-04.md` bağlantısı eklendi.

---

## 5. Kararlar ve alternatifler

1. **Kuruş (Integer Minor Unit) Fiyat Girişi ve Sıfır Float Depolama:**
   - **Seçilen:** Form state'i (`ProductFormValues`) içinde fiyatlar `priceMinor: number` (`z.number().int().min(1)`) ve `compareAtPriceMinor: number | null` olarak tam sayı kuruş/cent cinsinden tutulur; yalnızca `NumberField` bileşeninin görüntüleme sınırında `minorToMajorUnits` ve `majorToMinorUnits` (`roundMinorUnit` ile deterministik yarı-yukarı yuvarlama) dönüşümü yapılır.
   - **Alternatif:** Form state'inde ondalıklı TL/EUR (`149.90`) tutup yalnızca API gönderiminde `100` ile çarpmak.
   - **Neden:** JavaScript IEEE-754 kayan nokta aritmetiğinde `19.99 * 100 === 1998.9999999999998` gibi duyarlılık kayıpları oluşur; ADR-0001 uyarınca form state'i dahil veri katmanında yalnızca tam sayı alt birim saklanması kesin doğruluk sağlar.
2. **Kartezyen Varyant Üreticisinde Mevcut Veriyi Koruma (`generateVariantCombinations`):**
   - **Seçilen:** Kullanıcı yeni bir seçenek değeri eklediğinde veya sildiğinde kombinasyonlar yeniden üretilirken mevcut kombinasyon başlığıyla eşleşen satırların kullanıcı tarafından girilmiş SKU, fiyat, barkod ve ağırlık değerleri korunur; yeni kombinasyonlar ilk varyantın şablon değerlerini devralır.
   - **Alternatif:** Seçenek her değiştiğinde tüm varyant dizisini sıfırdan oluşturmak.
   - **Neden:** Sıfırdan oluşturma, kullanıcının daha önce özenle girdiği SKU ve fiyatları tek tuşla kaybetmesine yol açar.
3. **Personel (`staff`) Fiyat Alanlarının Gizlenmemesi, Salt Okunur Sunulması ve Çift Katmanlı Koruma:**
   - **Seçilen:** `staff` oturumunda fiyat ve karşılaştırma fiyatı alanları gizlenmez; bilgilendirici bir `Banner` ve alan altı `"Salt okunur (fiyat yetkisi gerekli)"` açıklamasıyla `NumberField readOnly` olarak gösterilir. Ayrıca `PUT /api/admin/products/:productId` işleyicisi gelen varyant fiyatlarını mevcut kayıtla karşılaştırarak yetkisiz değişiklik girişimlerini `403 Forbidden` ile reddeder.
   - **Alternatif:** Fiyat alanlarını `staff` rolünde DOM'dan tamamen gizlemek veya yalnızca istemcide devre dışı bırakmak.
   - **Neden:** Depo/operasyon personelinin ürünü düzenlerken satış fiyatını görebilmesi operasyonel bağlam için gereklidir; güvenlik ise istemci arayüzüne güvenmeyip sunucu/MSW katmanında zorunlu kılınmalıdır.
4. **RFC 9457 Problem Details Sunucu Hatalarının Alan Bazlı Eşleştirilmesi (`mapProblemErrorsToForm`):**
   - **Seçilen:** Sunucudan dönen `409 Conflict` veya `422 Unprocessable Entity` yanıtlarındaki `errors: [{ field: 'variants.0.sku', message }]` dizisi React Hook Form'un `setError(field, { type: 'server', message })` API'sine doğrudan bağlanır.
   - **Alternatif:** Tüm sunucu hatalarını yalnızca sayfa üstü genel bir hata kutusunda göstermek.
   - **Neden:** Çok varyantlı bir üründe hangi varyantın SKU kodunun çakıştığını doğrudan ilgili input'un altında (`aria-invalid="true"`) göstermek form kullanılabilirliğini ve erişilebilirliğini üst seviyeye taşır.

---

## 6. Kütüphaneler

Bu promptta monorepo'ya **yeni bir dış paket eklenmemiştir**; mevcut kararlı kütüphaneler kullanılmıştır (`pnpm audit`: 0 açık).

| Paket                    | Sürüm      | Ne için                                                                                 | Neden bu (alternatifi neydi)                                                                                                                      |
| :----------------------- | :--------- | :-------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `react-hook-form`        | `^7.92.0`  | Ürün formu, `useFieldArray` varyant dizisi, `useWatch` ve sunucu hata eşleştirmesi      | Kontrollü olmayan/hibrit abonelik modeliyle çok varyantlı formlarda yeniden çizim maliyetini minimumda tutar (alternatif: Formik, TanStack Form). |
| `@hookform/resolvers`    | `^7.0.9`   | `@tezgah/contracts` tabanlı Zod v4 şemalarını React Hook Form'a bağlama                 | Tek doğrulama kaynağını hem istemci hem sözleşme katmanında paylaşmayı sağlar (alternatif: elle `validate` fonksiyonları yazmak).                 |
| `zod`                    | `^4.6.7`   | Sözleşme şemaları, form doğrulama ve OpenAPI 3.1 üretimi                                | Statik TypeScript tipleri ile çalışma zamanı doğrulamasını tek tanımda birleştirir (alternatif: Valibot, Yup).                                    |
| `@tanstack/react-router` | `^1.114.3` | URL arama parametresi doğrulama (`/products`, `/inventory`), `useBlocker` çıkış uyarısı | Arama parametrelerini birinci sınıf tipli state olarak yönetir ve SPA geçiş kilitlemeyi (`useBlocker`) yerleşik sunar (alternatif: React Router). |
| `@tanstack/react-query`  | `^5.66.9`  | Ürün, kategori, slug kontrolü, stok ve rezervasyon önbellek yönetimi                    | Mutasyon sonrası `products`, `inventory` ve `dashboard` sorgularını tutarlı biçimde geçersiz kılar (alternatif: SWR).                             |

---

## 7. Tasarım

Tüm ekranlar `@tezgah/ui` içerisindeki CSS değişkenleriyle (`--tz-*`) oluşturulmuş; bileşenlerde hiçbir sabit renk, `px` veya font adı kullanılmamıştır:

- **Renk ve Durum Semantiği:** Yüzeyler `--tz-bg-canvas`, `--tz-bg-surface`, `--tz-bg-surface-subtle`; kenarlıklar `--tz-border-subtle`, `--tz-border-default`, `--tz-border-strong`; stok ve ürün rozetleri `Badge` üzerinden `success` (`Stokta` / `Aktif`), `warning` (`Az Stok` / `Arşivlendi`), `critical` (`Tükendi`) ve `neutral` (`Taslak`) tonlarıyla WCAG AA kontrastını sağlar.
- **Tipografi ve Sayısal Hizalama:** Başlık ve metinlerde `IBM Plex Sans` (`tz-text-2xl`, `tz-text-sm`, `tz-text-xs`); SKU kodları, barkodlar, para aralıkları ve stok adetlerinde `IBM Plex Mono` (`font-mono tz-tabular-nums`) ve masaüstü tabloda sağa hizalama (`align: 'end'`) kullanılmıştır.
- **Boşluk ve Yerleşim:** 4px tabanlı `--tz-space-*` ölçeği (`--tz-space-1` .. `--tz-space-16`); ürün formunda masaüstünde `8 + 4` sütunlu (`lg:grid-cols-12`) iki kolonlu düzen, mobilde (`390px`) tek kolonlu akış ve tablolarda otomatik mobil kart görünümü uygulanmıştır.

### Üretilen Ekran Görüntüleri (`docs/reports/assets/04/`)

1. Ürün Listesi (`/products`):
   - [products-list-light-1440.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/products-list-light-1440.png)
   - [products-list-dark-1440.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/products-list-dark-1440.png)
   - [products-list-light-390.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/products-list-light-390.png)
   - [products-list-dark-390.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/products-list-dark-390.png)
2. Ürün Formu ve Varyantlar (`/products/$productId`):
   - [product-form-light-1440.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/product-form-light-1440.png)
   - [product-form-dark-1440.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/product-form-dark-1440.png)
   - [product-form-light-390.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/product-form-light-390.png)
   - [product-form-dark-390.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/product-form-dark-390.png)
3. Stok Yönetimi ve Rezervasyonlar (`/inventory`):
   - [inventory-light-1440.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/inventory-light-1440.png)
   - [inventory-dark-1440.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/inventory-dark-1440.png)
   - [inventory-light-390.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/inventory-light-390.png)
   - [inventory-dark-390.png](file:///c:/Users/beyaz/Desktop/Projects/tezgah/docs/reports/assets/04/inventory-dark-390.png)

---

## 8. Çalıştırılan komutlar ve GERÇEK çıktılar

Bütün derleme çıktıları (`packages/ui/dist`, `packages/ui/storybook-static`, `apps/admin/dist`, `apps/storefront/.next`, `.turbo`) silindikten sonra temiz ortamda sırasıyla çalıştırılan komutların gerçek çıktıları aşağıdadır:

### 8.1 Rapor Öncesi `git status`

```text
$ git status
On branch feat/04-products-inventory
nothing to commit, working tree clean
```

### 8.2 `pnpm install --frozen-lockfile`

```text
$ pnpm install --frozen-lockfile
Scope: all 6 workspace projects
Lockfile is up to date, resolution step is skipped
Already up to date

. prepare$ husky
. prepare: Done
Done in 1.8s using pnpm v10.33.2
```

### 8.3 `pnpm verify` (`format:check` → `lint` → `typecheck` → `test` → `openapi:check`)

```text
$ pnpm verify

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

   • turbo 2.11.13
   • Packages in scope: @tezgah/admin, @tezgah/contracts, @tezgah/mocks, @tezgah/storefront, @tezgah/ui
   • Running typecheck in 5 packages
   • Remote caching disabled

@tezgah/admin:typecheck: > tsc --noEmit
@tezgah/contracts:typecheck: > tsc --noEmit
@tezgah/ui:typecheck: > tsc --noEmit
@tezgah/mocks:typecheck: > tsc --noEmit
@tezgah/storefront:typecheck: > tsc --noEmit

 Tasks:    5 successful, 5 total
Cached:    0 cached, 5 total
  Time:    10.841s


> tezgah@0.1.0 test C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run test

   • turbo 2.11.13
   • Packages in scope: @tezgah/admin, @tezgah/contracts, @tezgah/mocks, @tezgah/storefront, @tezgah/ui
   • Running test in 5 packages
   • Remote caching disabled

@tezgah/contracts:test:  ✓ src/index.test.ts (12 tests) 89ms
@tezgah/contracts:test:  Test Files  1 passed (1)
@tezgah/contracts:test:       Tests  12 passed (12)

@tezgah/mocks:test:  ✓ src/index.test.ts (22 tests) 7726ms
@tezgah/mocks:test:  Test Files  1 passed (1)
@tezgah/mocks:test:       Tests  22 passed (22)

@tezgah/storefront:test:  ✓ src/page.test.ts (1 test) 11ms
@tezgah/storefront:test:  Test Files  1 passed (1)
@tezgah/storefront:test:       Tests  1 passed (1)

@tezgah/admin:test:  ✓ src/lib/product-utils.test.ts (5 tests) 14ms
@tezgah/admin:test:  ✓ src/lib/api-client.test.ts (4 tests) 1036ms
@tezgah/admin:test:  ✓ src/App.test.tsx (5 tests) 5770ms
@tezgah/admin:test:  ✓ src/ProductsInventory.test.tsx (4 tests) 10284ms
@tezgah/admin:test:  Test Files  4 passed (4)
@tezgah/admin:test:       Tests  18 passed (18)

@tezgah/ui:test:  Test Files  47 passed (47)
@tezgah/ui:test:       Tests  53 passed (53)

 Tasks:    6 successful, 6 total
Cached:    0 cached, 6 total
  Time:    43.525s


> tezgah@0.1.0 openapi:check C:\Users\beyaz\Desktop\Projects\tezgah
> node packages/contracts/scripts/generate-openapi.mjs --check

OpenAPI 3.1 check passed: 38 endpoints verified against docs/api/openapi.json.
```

### 8.4 `pnpm build` (`@tezgah/ui`, `@tezgah/admin`, `@tezgah/storefront`, `build-storybook`)

```text
$ pnpm build

> tezgah@0.1.0 build C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run build build-storybook

@tezgah/ui:build: vite v8.4.0 building client environment for production...
@tezgah/ui:build: ✓ 185 modules transformed.
@tezgah/ui:build: dist/fonts/ibm-plex-mono-latin-ext-400-normal.woff2   13.34 kB
@tezgah/ui:build: dist/fonts/ibm-plex-mono-latin-ext-500-normal.woff2   13.43 kB
@tezgah/ui:build: dist/fonts/ibm-plex-mono-latin-400-normal.woff2       14.70 kB
@tezgah/ui:build: dist/fonts/ibm-plex-mono-latin-500-normal.woff2       14.88 kB
@tezgah/ui:build: dist/fonts/ibm-plex-sans-latin-ext-400-normal.woff2   15.98 kB
@tezgah/ui:build: dist/fonts/ibm-plex-sans-latin-ext-600-normal.woff2   16.44 kB
@tezgah/ui:build: dist/fonts/ibm-plex-sans-latin-ext-500-normal.woff2   16.45 kB
@tezgah/ui:build: dist/fonts/ibm-plex-sans-latin-400-normal.woff2       22.58 kB
@tezgah/ui:build: dist/fonts/ibm-plex-sans-latin-500-normal.woff2       24.18 kB
@tezgah/ui:build: dist/fonts/ibm-plex-sans-latin-600-normal.woff2       24.25 kB
@tezgah/ui:build: dist/fonts/fraunces-latin-ext-wght-normal.woff2       33.58 kB
@tezgah/ui:build: dist/fonts/fraunces-latin-wght-normal.woff2           36.62 kB
@tezgah/ui:build: dist/index.css                                        45.57 kB │ gzip:  8.95 kB
@tezgah/ui:build: dist/index.js                                        309.72 kB │ gzip: 76.77 kB
@tezgah/ui:build: ✓ built in 1.45s

@tezgah/admin:build: vite v8.4.0 building client environment for production...
@tezgah/admin:build: ✓ 3172 modules transformed.
@tezgah/admin:build: dist/index.html                               0.68 kB │ gzip:   0.40 kB
@tezgah/admin:build: dist/assets/index-CVvRLpuE.css               51.44 kB │ gzip:   9.60 kB
@tezgah/admin:build: dist/assets/product-utils-DX6ai-Ij.js         4.14 kB │ gzip:   1.78 kB
@tezgah/admin:build: dist/assets/OrdersListPage-iUs-HQLC.js        6.85 kB │ gzip:   2.29 kB
@tezgah/admin:build: dist/assets/DashboardPage-D8hL08g4.js         7.81 kB │ gzip:   2.14 kB
@tezgah/admin:build: dist/assets/ProductsListPage-Bnzb3MQi.js      9.69 kB │ gzip:   2.98 kB
@tezgah/admin:build: dist/assets/OrderDetailPage-WDBXmxtB.js      14.22 kB │ gzip:   3.71 kB
@tezgah/admin:build: dist/assets/InventoryPage-DaQRwtQ2.js        14.49 kB │ gzip:   3.80 kB
@tezgah/admin:build: dist/assets/ProductFormPage-Bh3JfBA4.js      17.24 kB │ gzip:   5.23 kB
@tezgah/admin:build: dist/assets/browser-DzX_aVy_.js             471.21 kB │ gzip: 175.40 kB
@tezgah/admin:build: dist/assets/index-CvoAp7ZL.js             1,292.44 kB │ gzip: 379.36 kB
@tezgah/admin:build: ✓ built in 1.82s

@tezgah/ui:build-storybook: —  Storybook build completed successfully
@tezgah/storefront:build: ✓ Generating static pages using 4 workers (3/3) in 1297ms

 Tasks:    4 successful, 4 total
Cached:    1 cached, 4 total
  Time:    19.846s
```

### 8.5 `pnpm --filter @tezgah/admin test:e2e` (Playwright + Axe)

```text
$ pnpm --filter @tezgah/admin test:e2e

> @tezgah/admin@0.1.0 test:e2e C:\Users\beyaz\Desktop\Projects\tezgah\apps\admin
> playwright test

Running 10 tests using 1 worker

  ok  1 [chromium] › e2e\admin.spec.ts:11:3 › Tezgah Admin E2E (Production Build + MSW) › 1. owner login -> dashboard -> orders -> "Ödendi" filter -> open order -> mark "Hazırlandı" -> timeline shows event (2.3s)
  ok  2 [chromium] › e2e\admin.spec.ts:53:3 › Tezgah Admin E2E (Production Build + MSW) › 2. staff login -> refund and cancel buttons are hidden on order detail (RBAC) (2.2s)
  ok  3 [chromium] › e2e\admin.spec.ts:84:3 › Tezgah Admin E2E (Production Build + MSW) › 3. switch store -> loads different tenant data and updates theme attribute (1.3s)
  ok  4 [chromium] › e2e\admin.spec.ts:105:3 › Tezgah Admin E2E (Production Build + MSW) › 4. navigating to another tenant order URL renders 404 page (2.2s)
  ok  5 [chromium] › e2e\admin.spec.ts:143:3 › Tezgah Admin E2E (Production Build + MSW) › 5. mobile (390px): menu drawer, order card list, and order detail (2.2s)
  ok  6 [chromium] › e2e\admin.spec.ts:174:3 › Tezgah Admin E2E (Production Build + MSW) › 6. Axe accessibility (0 violations) and 16 screenshots across login, dashboard, orders-list, order-detail (light/dark, 1440/390) (14.1s)
  ok  7 [chromium] › e2e\products-inventory.spec.ts:20:3 › Tezgah Admin Products & Inventory E2E (Production Build + MSW) › 1. owner creates new product (2 options, 4 variants, image) -> visible in /products -> adds stock in /inventory -> Dashboard low-stock count changes (3.5s)
  ok  8 [chromium] › e2e\products-inventory.spec.ts:133:3 › Tezgah Admin Products & Inventory E2E (Production Build + MSW) › 2. staff cannot edit prices (read-only) on product form, CAN adjust stock, and negative stock is rejected (2.7s)
  ok  9 [chromium] › e2e\products-inventory.spec.ts:187:3 › Tezgah Admin Products & Inventory E2E (Production Build + MSW) › 3. unsaved changes blocker prompts before leaving dirty product form (2.7s)
  ok 10 [chromium] › e2e\products-inventory.spec.ts:219:3 › Tezgah Admin Products & Inventory E2E (Production Build + MSW) › 4. Axe accessibility (0 violations) and 12 screenshots across products-list, product-form, inventory (light/dark, 1440/390) (16.4s)

  10 passed (54.2s)
```

### 8.6 `pnpm --filter @tezgah/admin test:lighthouse` ve `pnpm audit`

```text
$ pnpm --filter @tezgah/admin test:lighthouse

> @tezgah/admin@0.1.0 test:lighthouse C:\Users\beyaz\Desktop\Projects\tezgah\apps\admin
> node scripts/lighthouse.mjs

[Lighthouse] Dashboard (/) (http://localhost:4173/?period=30d) -> Performance: 100 | Accessibility: 100 | Best Practices: 100
[Lighthouse] Sipariş Listesi (/orders) (http://localhost:4173/orders) -> Performance: 100 | Accessibility: 100 | Best Practices: 100
[Lighthouse] Ürün Listesi (/products) (http://localhost:4173/products) -> Performance: 99 | Accessibility: 100 | Best Practices: 100

$ pnpm audit
No known vulnerabilities found
```

---

## 9. Testler

Monorepo genelinde toplam **106 birim/entegrasyon testi** (`@tezgah/ui`: 53, `@tezgah/mocks`: 22, `@tezgah/admin`: 18, `@tezgah/contracts`: 12, `@tezgah/storefront`: 1) ve **10 uçtan uca Playwright E2E senaryosu** çalışmaktadır.

### Bu Adımda Eklenen Başlıca Testler

- **Birim Testleri (`apps/admin/src/lib/product-utils.test.ts` — 5 test):**
  - Türkçe/Almanca karakterlerden (`ç, ğ, ı, İ, ö, ş, ü, ä, ß`) temiz URL slug üretimi.
  - Kayan nokta hatası olmaksızın ana para birimi ↔ tam sayı kuruş dönüşümü (`149.90` ↔ `14990`).
  - Varyantlar arası en düşük/en yüksek `Money` fiyat aralığı hesaplaması ve para birimi uyuşmazlığı koruması.
  - 2 seçenek × 2 değer = 4 Kartezyen varyant kombinasyonu üretimi ve yeniden üretimde mevcut SKU/fiyatların korunması.
  - `ProductFormValuesSchema` üzerinde tekil SKU, `compareAtPriceMinor >= priceMinor` ve float reddi kontrolleri.
- **Sayfa Entegrasyon Testleri (`apps/admin/src/ProductsInventory.test.tsx` — 4 kapsamlı akış):**
  - `/products` arama ve stok durumu filtrelerinin URL ile senkronizasyonu, toplu arşivleme ve `"İlk ürününü ekle"` boş durum yönlendirmesi.
  - `/products/new` istemci doğrulama hataları, canlı slug uygunluk/çakışma kontrolü ve sunucudan dönen `409` Problem Details alan hatasının doğrudan `variants.0.sku` alanına yazılması.
  - Ürün formunda `staff` için salt okunur fiyat alanları + açıklama metni, `admin` için düzenlenebilir fiyat ama silme butonu yokluğu, `owner` için silme onayı ve silme akışı.
  - `/inventory?status=low` görünümü, aktif sepet rezervasyonları ve stok düzeltme bildirimi.
- **Playwright E2E Testleri (`apps/admin/e2e/products-inventory.spec.ts` — 4 senaryo):**
  1. `owner` `Ctrl+K` ile yeni ürün formunu açar → 2 seçenek (`Hacim`, `Ambalaj`), 4 varyant ve görsel yükleyip `Ctrl+S` ile kaydeder → `/products` listesinde doğrular → Dashboard kritik stok sayısının `+4` arttığını görür → `/inventory` üzerinden ilk varyanta `+30` stok ekler ve `Timeline`'da `AuditEvent` kaydını doğrular → Dashboard kritik stok sayısının azaldığını doğrular.
  2. `staff` ürün düzenleme sayfasında fiyatları değiştiremez (`readonly`), `/inventory` sayfasında negatif stok düzeltmesi reddedilir, geçerli stok artırımı başarıyla uygulanır.
  3. Kirli ürün formundan yan menüye tıklandığında kaydedilmemiş değişiklik uyarısı (`Sayfada Kal` / `Değişiklikleri Yoksay ve Çık`) çalışır.
  4. `products-list`, `product-form` ve `inventory` ekranlarının tamamında açık/koyu tema ve 1440px/390px çözünürlüklerde `AxeBuilder` **0 ihlal** doğrular.

### Kapsam Özeti (`v8`)

- **`@tezgah/contracts`:** %99,54 ifadeler (statements), %94,36 dal (branch), %99,52 satır.
- **`@tezgah/mocks`:** Toplam %97,03 ifadeler, **%88,78 `handlers.ts` dal kapsamı** (hedef ≥ %85), %98,16 satır.

---

## 10. Performans ve erişilebilirlik

### Lighthouse Sonuçları (Üretim Derlemesi + Gerçek Oturum, Masaüstü)

| Ekran               | Denetlenen URL                      | Performans (Hedef ≥ 90) | Erişilebilirlik (Hedef = 100) | En İyi Uygulamalar (Hedef ≥ 95) |
| :------------------ | :---------------------------------- | :---------------------: | :---------------------------: | :-----------------------------: |
| **Dashboard**       | `http://localhost:4173/?period=30d` |         **100**         |            **100**            |             **100**             |
| **Sipariş Listesi** | `http://localhost:4173/orders`      |         **100**         |            **100**            |             **100**             |
| **Ürün Listesi**    | `http://localhost:4173/products`    |         **99**          |            **100**            |             **100**             |

### Bundle Boyutları (`apps/admin/dist`)

Rota bazlı kod bölme (`lazyRouteComponent`) sayesinde yeni eklenen her sayfa yalnızca ilgili rotaya girildiğinde yüklenen küçük parçalara ayrılmıştır:

- `ProductsListPage.js`: **9,69 kB** (gzip: **2,98 kB**)
- `InventoryPage.js`: **14,49 kB** (gzip: **3,80 kB**)
- `ProductFormPage.js`: **17,24 kB** (gzip: **5,23 kB**)
- `product-utils.js`: **4,14 kB** (gzip: **1,78 kB**)
- `index.css` (tüm tasarım token'ları + yardımcı sınıflar): **51,44 kB** (gzip: **9,60 kB**)

### Axe Erişilebilirlik Sonuçları

`@axe-core/playwright` ile `/products`, `/products/$id` ve `/inventory` ekranlarının her biri `light` ve `dark` temalarda hem `1440×900` hem de `390×844` görünüm pencerelerinde taranmış; **toplam 0 ihlal (0 violations)** kaydedilmiştir.

---

## 11. Bilinen sorunlar ve sınırlamalar

1. **Tarayıcı Bellek İçi Görsel URL'leri (`blob:`):** Backend henüz bulunmadığından yüklenen yeni ürün görselleri tarayıcı oturumu boyunca `URL.createObjectURL` ile saklanır; tam sayfa yenilemesinde (`F5`) MSW veritabanı deterministik başlangıç verisine (`data:image/svg+xml` küçük görsellerine) döner.
2. **Demo Derlemesinde MSW Paketi Boyutu:** Canlı önizleme (`VITE_USE_MOCKS=true`) modunda MSW tarayıcı çalışanı ve deterministik tohum verisi (`browser-*.js`: ~175 kB gzip) ile grafik/tablo ortak satıcı paketi (`index-*.js`: ~379 kB gzip) derlemeye dahildir; gerçek backend'e geçildiğinde `VITE_USE_MOCKS=false` ile MSW paketi dışarıda kalacaktır.

---

## 12. Kapsamdan sapmalar

Prompt 04'te istenen hiçbir maddeden sapılmamış ve açık GitHub issue'larına dokunulmamıştır.

---

## 13. Öğrenme notları

Bu bölüm, bu adımda kullandığımız beş temel mühendislik tekniğini sıfırdan kendi başınıza yazabilmeniz için ders notu olarak hazırlanmıştır.

### 1. Kartezyen Çarpım (Cartesian Product) ile Otomatik Varyant Üretimi

- **Ne:** Bir ürünün birden fazla seçeneği olduğunda (örneğin `Hacim: [500 ml, 2 L]` ve `Ambalaj: [Cam Şişe, Teneke]`), olası tüm alt varyantların (`2 × 2 = 4` adet) otomatik hesaplanması işlemidir.
- **Neden:** Satıcının 3 seçenekli (`3 × 3 × 2 = 18` varyant) bir üründe kombinasyonları tek tek elle yazması hem hataya açıktır hem de zaman kaybettirir.
- **Nasıl çalışır:** Başlangıçta tek bir boş kombinasyon içeren diziyle (`[[]]`) başlarız. Her seçenek için mevcut tüm kombinasyonları dolaşıp her yeni değeri sona ekleriz:

```ts
let combinations: string[][] = [[]];
for (const option of options) {
  const next: string[][] = [];
  for (const prefix of combinations) {
    for (const value of option.values) {
      next.push([...prefix, value]);
    }
  }
  combinations = next;
}
// Sonuç: [['500 ml', 'Cam Şişe'], ['500 ml', 'Teneke'], ['2 L', 'Cam Şişe'], ['2 L', 'Teneke']]
```

### 2. Parayı Ondalıklı Sayı (`float`) Yerine Tam Sayı Kuruş Olarak Saklamak

- **Ne:** `450,90 TL` tutarını bellekte ve API'de `450.9` yerine `{ amount: 45090, currency: 'TRY' }` olarak tam sayı kuruş cinsinden tutmaktır.
- **Neden:** Bilgisayarlar ikilik (binary) sistemde `0.1 + 0.2` işlemini `0.30000000000000004` olarak hesaplar. E-ticarette bu küçük sapmalar KDV ve sepet toplamlarında kuruş uyuşmazlığına yol açar.
- **Nasıl çalışır:** Kullanıcı `NumberField` içine `450.9` yazdığında `Math.round(major * 100)` ile anında `45090` tam sayısına çevirip React Hook Form state'ine kaydederiz; ekranda gösterirken `amount / 100` değerini `Intl.NumberFormat` ile biçimlendiririz.

### 3. Sunucu Alan Hatalarını (RFC 9457 Problem Details) Forma Bağlamak

- **Ne:** Sunucunun döndürdüğü yapılandırılmış hata cevabını (`errors: [{ field: 'variants.1.sku', message: 'Bu SKU kullanılıyor' }]`) doğrudan ilgili input kutusunun altına yazdırmaktır.
- **Neden:** İstemci form şeması "SKU en az 3 karakter mi?" kuralını bilebilir ama "Veritabanındaki başka bir üründe bu SKU var mı?" sorusunu yalnızca sunucu kesin olarak yanıtlayabilir.
- **Nasıl çalışır:** API istemcimiz `409` veya `422` cevabını `ApiProblemError` nesnesine çevirir. Formun `onError` bloğunda her ihlal için `setError(violation.field, { type: 'server', message: violation.message })` çağrılır; React Hook Form `variants.1.sku` yolundaki input'u otomatik bulup hata mesajını gösterir.

### 4. Kaydedilmemiş Değişiklik Uyarıcısı (`useBlocker` + `beforeunload`)

- **Ne:** Kullanıcı formda değişiklik yapıp (`isDirty === true`) kaydetmeden başka bir menüye tıkladığında veya tarayıcı sekmesini kapatmaya çalıştığında onay penceresi çıkarmaktır.
- **Neden:** Çok varyantlı bir ürün formunda yanlışlıkla yan menüdeki "Siparişler" bağlantısına tıklamak dakikalık veri girişini silebilir.
- **Nasıl çalışır:** İki ayrı mekanizma birlikte çalışır:
  1. Uygulama içi (SPA) link tıklamalarını TanStack Router'ın `useBlocker({ shouldBlockFn: () => isDirty })` kancası yakalar ve bizim erişilebilir `ConfirmDialog` bileşenimizi açar (`blocker.proceed()` veya `blocker.reset()`).
  2. Sekme kapatma veya `F5` yenilemesini tarayıcının yerleşik `beforeunload` olayı (`enableBeforeUnload`) yakalar.

### 5. Eldeki (`onHand`), Rezerve (`reserved`) ve Satılabilir (`available`) Stok Denklemi

- **Ne:** Depo yönetiminde tek bir "stok adedi" yerine üç ayrı sayaç tutulmasıdır: `available = onHand - reserved`.
- **Neden:** Depoda fiziksel olarak `10` şişe zeytinyağı (`onHand = 10`) olabilir; ancak o sırada iki müşterinin aktif ödeme sepetinde toplam `3` şişe (`reserved = 3`) tutuluyorsa yeni bir müşteriye en fazla `7` şişe (`available = 7`) satılabilir.
- **Nasıl çalışır:** Bir personel hasar veya sayım nedeniyle stok düşürürken `nextOnHand - reserved < 0` olmasına izin verilmez; aksi halde sepetteki müşteriye olmayan ürün satılmış (overselling) olur.

---

## 14. Nasıl doğrularım

Windows üzerinde **Git Bash** açarak aşağıdaki adımlarla tüm özellikleri kendi bilgisayarınızda doğrulayabilirsiniz:

```bash
# 1. Dalı kontrol edin ve kalite kapılarını çalıştırın
git status
pnpm verify

# 2. Geliştirme sunucusunu başlatın (http://localhost:5173)
pnpm --filter @tezgah/admin dev
```

Tarayıcıda `http://localhost:5173` adresini açıp şu adımları izleyin:

1. **Ürün Listesi ve URL Filtreleri (`/products`):**
   - Giriş ekranında **Sinan Kurtuluş (`owner`)** kartına tıklayıp **Giriş Yap** deyin.
   - Sol menüden **Ürünler** (`42`) sayfasına geçin; arama kutusuna `Zeytinyağı` yazın, **Az Stok** düğmesine basın ve tarayıcı adres çubuğunda `?search=Zeytinyağı&stockStatus=low` parametrelerinin oluştuğunu görün.
   - İki satır seçip **Seçilenleri Arşivle** düğmesine tıklayarak toplu durum geçişini doğrulayın.
2. **Yeni Ürün, Varyant Kombinasyonları ve `Ctrl+S` (`/products/new`):**
   - `Ctrl+K` tuşlarına basıp komut paletinden **Yeni ürün oluştur** seçeneğine tıklayın.
   - Ürün adını yazdığınızda **URL Slug Adresi** alanının otomatik dolduğunu ve altında `Uygun: /...` mesajının çıktığını görün.
   - **Seçenek Ekle** ile `Hacim` (`500 ml, 2 L`) ve `Ambalaj` (`Cam, Teneke`) girerek 4 varyantın otomatik oluştuğunu, görsel yükleyip sırasını/ana görselini değiştirebildiğinizi ve `Ctrl+S` ile kaydedildiğini test edin.
   - Kaydetmeden önce herhangi bir alanı değiştirip sol menüden **Siparişler**'e tıklayarak **"Kaydedilmemiş Değişiklikler Var"** uyarısını görün.
3. **Personel (`staff`) Yetki Kısıtı ve Stok Yönetimi (`/inventory`):**
   - Sağ üst kullanıcı menüsünden oturumu kapatıp **Barış Özdemir (`staff`)** ile giriş yapın.
   - Bir ürünün düzenleme sayfasına girin: **Satış Fiyatı** ve **Karşılaştırma Fiyatı** alanlarının salt okunur olduğunu ve **Ürünü Sil** butonunun görünmediğini doğrulayın.
   - Sol menüden **Stok** sayfasına geçin; bir varyantta **Stok Düzelt** diyaloğunu açıp `Azalt (−)` ve `9999` girerek negatif stok engelini görün, ardından `Artır (+)` ve `Tedarik Girişi` seçerek kaydedip **Geçmiş** butonundan zaman çizelgesindeki denetim kaydını inceleyin.
   - Sayfanın altındaki **Aktif Sepet Rezervasyonları** tablosunu ve **Genel Bakış** sayfasındaki **Kritik Stoklu Varyant** kartının `/inventory?status=low` sayfasına yönlendirdiğini kontrol edin.

---

## 15. Sonraki adım önerileri

1. **Müşteri Vitrini (`apps/storefront`) Katalog ve Sepet Akışı:** Admin panelinde yönetilen ürünlerin, varyant seçeneklerinin ve aktif sepet rezervasyonlarının müşteri vitrininde (`Next.js App Router`) gerçek zamanlı listelenmesi ve sepete ekleme sırasında rezervasyon oluşturulması.
2. **Toplu Fiyat ve CSV Stok İçe/Dışa Aktarma:** Çok varyantlı işletmelerin sayım dönemlerinde stoklarını CSV olarak indirip toplu sayım farkı yükleyebileceği yardımcı bir akış.
3. **Satıcı Paketi Kod Bölme (`codeSplitting`):** Üretim derlemesinde grafik (`recharts`) ve tablo (`@tanstack/react-table`) paketlerinin ayrı önbelleklenebilir chunk'lara ayrılması.

---

## 16. Sana sorularım

1. Bir sonraki adımda admin panelinin kalan modüllerine (müşteriler, mağaza ayarları, ekip ve denetim izi ekranları) mi geçelim, yoksa doğrudan `apps/storefront` müşteri mağazası vitrinine mi başlayalım?
2. Varyant seçenekleri için ileride renk kodu (swatch) veya seçenek bazlı ayrı görsel eşleştirmesi eklememizi ister misiniz?

---

## 17. Commit listesi

```text
$ git log --oneline main..HEAD
9fedd37 test(admin): add product & inventory unit, page, E2E, Axe, and Lighthouse tests
b73acf4 feat(admin): implement products list, variant editor, inventory, and shell links
e46109f fix(ui,mocks): stack FileUpload gallery list and type sku in mocks test
9b6e0e4 feat(ui): add gallery ordering and primary image to FileUpload and readOnly to NumberField
5b3966f feat(mocks): implement product crud, bulk status, inventory modes, and reservations
164ccab feat(contracts): add product crud, bulk status, and inventory management schemas
```
