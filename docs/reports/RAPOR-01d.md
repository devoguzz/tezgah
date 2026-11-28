# RAPOR-01d · Tasarım İnceleme Düzeltmeleri

## 1. Özet

- **Prompt**: PROMPT 01d · Tasarım inceleme düzeltmeleri
- **Branch**: `feat/01-design-system`
- **Tarih**: 2026-11-28
- **Amaç**: Tasarım incelemesi sonrasında onaylanan görsel dilin üzerine, `packages/ui` içerisindeki bileşen düzeyinde (`DataTable`, `Badge`, `StatCard`, `TopBar`/`SideNav` mobil çekmeceleri, `Foundations` ve `Storefront Preview`) tespit edilen kullanılabilirlik, erişilebilirlik, duyarlı (responsive) yerleşim ve yerelleştirme düzeltmelerini uygulamak; ayrıca ön düzeltmeleri (`docs/AGENT_RULES.md`, `.prettierignore`, `apps/storefront/vitest.config.mts`, Recharts test boyutları) tamamlamak.

---

## 2. Tamamlanan İşler

- [x] **Ön düzeltmeler**:
  - `docs/AGENT_RULES.md` 5. maddesine `"Raporu yazmadan önce git status temiz olmalı; çıktısını rapora ekle."` kuralı eklendi.
  - Next.js'in derleme sırasında otomatik yeniden yazdığı `apps/storefront/tsconfig.json` dosyası `.prettierignore`'a eklendi.
  - `apps/storefront/vitest.config.ts` dosyası `apps/storefront/vitest.config.mts` olarak taşındı, Vite 8'de uyarı veren `esbuild.jsx` ayarı kaldırıldı ve `eslint.config.mjs`'ye `**/*.config.mts` deseni eklendi (`0` uyarı ile çalışıyor).
  - `LineChartCard` ve `BarChartCard` bileşenlerinde `ResponsiveContainer`'a `initialDimension` ve testlerde sabit `width={560}` / `height={240}` verilerek Recharts `"width(0) and height(0)"` stderr uyarısı tamamen giderildi.
- [x] **DataTable (`packages/ui/src/components/data/DataTable`)**:
  - `Checkbox` bileşenine `hideLabel?: boolean` özelliği eklendi; seçim kutularının etiketleri (`"Tüm satırları seç"`, `"Satır N seç"`) `sr-only` ile görsel olarak gizlenirken ekran okuyucu erişilebilir adı korundu. Seçim sütunu genişliği `40px` (`--tz-space-10`) olarak sabitlendi.
  - Kısa içerikli hücreler (sipariş no, tarih, durum, tutar, kalem adedi) için `cellWrap: 'nowrap'` (`white-space: nowrap`), uzun metinli hücreler (müşteri, bölge) için `cellWrap: 'clamp'` (`line-clamp-2`) desteği eklendi.
  - Sütun tanımlarına `align?: 'start' | 'end'` eklendi; sayı ve para sütunları ile başlıkları sağa hizalandı (`text-right`, `tabular-nums`).
  - Mobil (`< 768px`) görünümde `DataTable`'ın hiçbir içeriği kesmeyen **kart listesi görünümüne (`md:hidden`)** geçmesi sağlandı.
- [x] **Badge (`packages/ui/src/components/core/Badge` & `tokens.css`)**:
  - Yedi sipariş durumu (`pending`, `paid`, `fulfilled`, `shipped`, `delivered`, `cancelled`, `refunded`) birbirinden hem ton hem de `1.5px` çizgi kalınlıklı Lucide ikonu ile ayrıştırıldı (`pending`: `Clock` + warning, `paid`: `CreditCard` + info, `fulfilled`: `PackageCheck` + nötr-vurgu, `shipped`: `Truck` + vurgu, `delivered`: `CircleCheck` + success, `cancelled`: `CircleX` + critical, `refunded`: `RotateCcw` + nötr).
  - Tüm 7 sipariş durumu tonunun açık ve koyu temada WCAG AA (`>= 4.5:1`) kontrast testi `tokens.test.ts` ile doğrulandı.
  - Rozet metinlerinin iki satıra kırılmaması için `whitespace-nowrap` eklendi.
- [x] **StatCard & Intl (`packages/ui/src/utils/intl.ts` & `StatCard.tsx`)**:
  - `Intl.NumberFormat` (`style: 'percent'`, `signDisplay: 'exceptZero'`) tabanlı `formatPercent(percentValue, locale)` yardımcısı eklendi (`tr`: `+%14,8` / `-%2,1`, `en`: `+14.8%` / `-2.1%`).
  - `StatCard`'a `trendSentiment?: 'positive-is-good' | 'negative-is-good' | 'neutral'` eklendi; Kritik Stoklu Ürün kartında (`changePercent={-2.1}`, `trendSentiment="negative-is-good"`) azalışın yeşil (`--tz-success-text`) görünmesi sağlandı.
- [x] **Navigasyon (`TopBar`, `SideNav`, Storefront Header)**:
  - Admin'de `< 1024px` (`lg` breakpoint) altında masaüstü `SideNav` gizlendi (`hidden lg:flex`), `TopBar` soluna `Menu` ikonlu tetikleyici eklendi ve navigasyon öğelerinin `Drawer` içinde açılması sağlandı (`TopBar.test.tsx`'e odak yönetimi ve `Escape` ile kapanma testi eklendi).
  - Storefront başlığında `< 768px` (`md` breakpoint) altında kategori bağlantıları `Menu` düğmesiyle açılan `Drawer` içine taşındı.
- [x] **Foundations ve Storefront Preview (`Foundations.stories.tsx`, `Preview.stories.tsx`)**:
  - `Foundations` tipografi ölçeği örnekleri sola hizalı (`text-left`), `400` ağırlığında (`--tz-weight-regular`) ve ölçek adı her satırın başında yan yana olacak şekilde güncellendi.
  - Storefront Preview'da `data-tenant-font="serif"` aktif edilerek ürün ve sayfa başlıklarında `Fraunces` kullanıldı, 8 ürünlük ızgaradaki ürün kartlarından `SKU` kaldırıldı ve `"KazanZeytinyağı"` yazım hatası `"Kazan Zeytinyağı"` olarak düzeltildi.

---

## 3. Mimari ve Klasör Yapısı

```text
tezgah/
├── .prettierignore
├── eslint.config.mjs
├── docs/
│   ├── AGENT_RULES.md
│   └── reports/
│       ├── RAPOR-01.md
│       ├── RAPOR-01b.md
│       ├── RAPOR-01c.md
│       ├── RAPOR-01d.md
│       └── assets/01d/
├── apps/
│   └── storefront/
│       └── vitest.config.mts
└── packages/
    └── ui/
        ├── scripts/run-storybook-tests.mjs
        └── src/
            ├── tokens/
            │   ├── index.ts
            │   ├── tokens.css
            │   └── tokens.test.ts
            ├── utils/intl.ts
            ├── components/
            │   ├── core/Badge/
            │   ├── data/
            │   │   ├── BarChartCard/
            │   │   ├── DataTable/
            │   │   ├── LineChartCard/
            │   │   └── StatCard/
            │   ├── form/Checkbox/
            │   └── navigation/TopBar/
            └── stories/
                ├── Foundations.stories.tsx
                └── Preview.stories.tsx
```

---

## 4. Tasarım Kararları ve Token'lar

### 4.1. DataTable Mobil (`< 768px`) Görünüm Kararı ve Gerekçesi

- **Seçilen Yöntem**: **Kart Listesi Görünümü (`md:hidden` kart listesi + `hidden md:block` masaüstü tablosu)**.
- **Gerekçe**:
  1. Küçük işletme sahipleri sahada veya depoda cep telefonu (`390px`) üzerinden sipariş kontrolü yaparken 7 sütunlu bir tabloda yatay kaydırma yapmak zorunda kaldığında sipariş numarası ile tutar/durum arasındaki görsel bağ kopmaktadır.
  2. Kart listesi görünümünde her satır bağımsız bir kart (`role="listitem"`) olarak render edilmekte; birincil tanımlayıcı (`Sipariş No`) kart başlığında, kalan tüm alanlar (`Müşteri`, `Bölge`, `Kalem`, `Durum` rozeti, `Toplam Tutar`, `Tarih`) 2 sütunlu semantik tanım listesi (`<dl>/<dt>/<dd>`) halinde **hiçbir metin kesilmeden** tek bakışta okunabilmektedir.

### 4.2. Sipariş Durumu Rozetleri (`Badge`) İkon, Ton ve WCAG AA Kontrast Tablosu

| Durum (`OrderStatusType`) | Lucide İkonu (`1.5px`) | Ton Eşlemesi       | Açık Tema (Metin / Arka Plan) | Açık Kontrast | Koyu Tema (Metin / Arka Plan) | Koyu Kontrast | WCAG AA (`>= 4.5:1`) |
| :------------------------ | :--------------------- | :----------------- | :---------------------------- | :------------ | :---------------------------- | :------------ | :------------------- |
| `pending`                 | `Clock`                | `warning`          | `#7a4800` / `#fef6e7`         | **6.83:1**    | `#f5c16c` / `#291d0c`         | **9.62:1**    | Geçti                |
| `paid`                    | `CreditCard`           | `info`             | `#174680` / `#eef4fb`         | **8.49:1**    | `#8cc0f8` / `#122136`         | **8.36:1**    | Geçti                |
| `fulfilled`               | `PackageCheck`         | `nötr-vurgu`       | `#273752` / `#eef1f6`         | **10.22:1**   | `#c7d5ec` / `#192130`         | **10.42:1**   | Geçti                |
| `shipped`                 | `Truck`                | `vurgu` (`accent`) | `#173466` / `#eef3fa`         | **10.90:1**   | `#b8d2fa` / `#121e33`         | **10.46:1**   | Geçti                |
| `delivered`               | `CircleCheck`          | `success`          | `#135e32` / `#edf7f1`         | **7.32:1**    | `#7ee2a8` / `#11261b`         | **10.33:1**   | Geçti                |
| `cancelled`               | `CircleX`              | `critical`         | `#9c1c1c` / `#fdf0f0`         | **7.42:1**    | `#f8989c` / `#2b1416`         | **7.73:1**    | Geçti                |
| `refunded`                | `RotateCcw`            | `nötr` (`neutral`) | `#343a40` / `#f1f3f5`         | **10.20:1**   | `#dce1ea` / `#1c2026`         | **11.98:1**   | Geçti                |

---

## 5. Ekranlar ve Bileşenler

| Bileşen / Hikaye                 | Dosya Yolu                                                | Yapılan Değişiklik Özeti                                                                                                                                                                                                  |
| :------------------------------- | :-------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Badge`                          | `packages/ui/src/components/core/Badge/Badge.tsx`         | 7 sipariş durumuna özel Lucide ikonları, ayrışan tonlar ve `whitespace-nowrap`.                                                                                                                                           |
| `Checkbox`                       | `packages/ui/src/components/form/Checkbox/Checkbox.tsx`   | Seçim sütunları için erişilebilir adı koruyan `hideLabel` (`sr-only`) özelliği.                                                                                                                                           |
| `DataTable`                      | `packages/ui/src/components/data/DataTable/DataTable.tsx` | `40px` seçim sütunu, `align: 'start' \| 'end'`, `cellWrap: 'nowrap' \| 'clamp'`, `< 768px` mobil kart listesi.                                                                                                            |
| `StatCard`                       | `packages/ui/src/components/data/StatCard/StatCard.tsx`   | `formatPercent(changePercent, locale)` ve `trendSentiment` (`positive-is-good` \| `negative-is-good` \| `neutral`).                                                                                                       |
| `TopBar`                         | `packages/ui/src/components/navigation/TopBar/TopBar.tsx` | `< 1024px` (`lg:hidden`) için `Menu` tetikleyicili mobil navigasyon `Drawer`'ı.                                                                                                                                           |
| `LineChartCard` / `BarChartCard` | `packages/ui/src/components/data/{Line,Bar}ChartCard/`    | Test ortamında sıfır boyut uyarısını önleyen `width` ve `initialDimension` desteği.                                                                                                                                       |
| `Foundations`                    | `packages/ui/src/stories/Foundations.stories.tsx`         | Sola hizalı, `400` ağırlıklı, ölçek adı satır başında tipografi ölçeği.                                                                                                                                                   |
| `Preview`                        | `packages/ui/src/stories/Preview.stories.tsx`             | Storefront `data-tenant-font="serif"` (`Fraunces`), kartlardan SKU kaldırılması, `"Kazan Zeytinyağı"` düzeltmesi, `< 768px` kategori `Drawer`'ı; Admin `< 1024px` menü `Drawer`'ı ve `trendSentiment="negative-is-good"`. |

---

## 6. Veri Modeli ve API Sözleşmesi (MSW)

- Bu prompt kapsamında (`01d`) veri şemalarında veya MSW sözleşmesinde değişiklik yapılmamıştır (`packages/contracts` ve `packages/mocks` mevcut testleriyle doğrulanmıştır).

---

## 7. Kullanıcı Akışları

1. **Admin Mobil Navigasyon Akışı (`< 1024px`)**:
   - Masaüstü `SideNav` `< 1024px` genişlikte gizlenir (`hidden lg:flex`).
   - Kullanıcı `TopBar` solundaki `Menüyü aç` (`IconButton`) düğmesine tıklar veya klavyeyle etkinleştirir.
   - Radix Dialog tabanlı `Drawer` açılır, odak çekmece içine taşınır; `Escape` tuşuna basıldığında veya bir menü öğesi seçildiğinde çekmece kapanır ve odak tetikleyici düğmeye geri döner.
2. **Storefront Mobil Kategori Akışı (`< 768px`)**:
   - `< 768px` genişlikte üst menüdeki kategori bağlantıları gizlenir ve `Kategorileri aç` düğmesi görünür.
   - Düğmeye tıklandığında kategori bağlantıları `Drawer` içerisinde açılır.

---

## 8. Kalite Kapıları ve Test Sonuçları

> Bütün build çıktıları (`packages/*/dist`, `apps/*/dist`, `apps/storefront/.next`, `packages/ui/storybook-static`, `packages/ui/coverage`) silinmiş ve temiz ortamda CI sırasıyla çalıştırılmıştır.

### 8.1. Rapor Öncesi Temiz `git status` Çıktısı

```text
On branch feat/01-design-system
Your branch is ahead of 'origin/feat/01-design-system' by 5 commits.
  (use "git push" to publish your local commits)

nothing to commit, working tree clean
```

### 8.2. `pnpm format:check` ve `pnpm lint`

```text
> tezgah@0.1.0 format:check C:\Users\beyaz\Desktop\Projects\tezgah
> prettier --check "**/*.{ts,tsx,js,mjs,json,md,css,yml}"

Checking formatting...
All matched files use Prettier code style!

> tezgah@0.1.0 lint C:\Users\beyaz\Desktop\Projects\tezgah
> eslint . --max-warnings 0
```

_(0 hata, 0 uyarı)_

### 8.3. `pnpm typecheck`

```text
> tezgah@0.1.0 typecheck C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run typecheck

@tezgah/contracts:typecheck: > tsc --noEmit
@tezgah/mocks:typecheck: > tsc --noEmit
@tezgah/admin:typecheck: > tsc --noEmit
@tezgah/storefront:typecheck: > tsc --noEmit
@tezgah/ui:typecheck: > tsc --noEmit

 Tasks:    5 successful, 5 total
```

### 8.4. `pnpm test` ve `vitest --coverage` (`packages/ui`)

- `@tezgah/storefront` (`vitest.config.mts`) ve Recharts testleri (`LineChartCard`, `BarChartCard`) **0 uyarı ve 0 stderr** ile geçmiştir.
- `packages/ui` satır kapsamı (Line Coverage): **%98.04** (hedef: `>= %85`).

```text
 Test Files  47 passed (47)
      Tests  52 passed (52)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   97.36 |    89.53 |   96.77 |   98.04 |
 core/Avatar       |     100 |    71.42 |     100 |     100 |
 core/Badge        |     100 |       50 |     100 |     100 |
 core/Button       |     100 |    90.47 |     100 |     100 |
 core/Divider      |     100 |      100 |     100 |     100 |
 core/IconButton   |     100 |      100 |     100 |     100 |
 core/Kbd          |     100 |      100 |     100 |     100 |
 core/Link         |     100 |      100 |     100 |     100 |
 core/Skeleton     |     100 |      100 |     100 |     100 |
 core/Spinner      |     100 |      100 |     100 |     100 |
 data/BarChartCard |     100 |    83.33 |     100 |     100 |
 data/DataTable    |   95.52 |     92.3 |    91.3 |   96.82 |
 ...escriptionList |     100 |    66.66 |     100 |     100 |
 .../LineChartCard |     100 |    83.33 |     100 |     100 |
 data/StatCard     |     100 |    83.33 |     100 |     100 |
 data/Timeline     |     100 |      100 |     100 |     100 |
 feedback/Banner   |     100 |    91.66 |     100 |     100 |
 ...ack/EmptyState |     100 |      100 |     100 |     100 |
 ...ack/ErrorState |     100 |      100 |     100 |     100 |
 ...ck/ProgressBar |     100 |     90.9 |     100 |     100 |
 feedback/Toast    |     100 |       80 |     100 |     100 |
 form/Checkbox     |     100 |      100 |     100 |     100 |
 form/Combobox     |     100 |    89.47 |     100 |     100 |
 form/DatePicker   |     100 |    71.42 |     100 |     100 |
 form/FileUpload   |   96.15 |    82.35 |     100 |     100 |
 form/FormField    |     100 |      100 |     100 |     100 |
 form/NumberField  |     100 |       80 |     100 |     100 |
 form/RadioGroup   |     100 |      100 |     100 |     100 |
 form/Select       |     100 |    66.66 |     100 |     100 |
 form/Switch       |     100 |      100 |     100 |     100 |
 form/TextField    |     100 |       75 |     100 |     100 |
 form/Textarea     |     100 |      100 |     100 |     100 |
 ...on/Breadcrumbs |     100 |     92.3 |     100 |     100 |
 ...ion/Pagination |     100 |     87.5 |     100 |     100 |
 ...gation/SideNav |     100 |    88.46 |     100 |     100 |
 navigation/Tabs   |     100 |    83.33 |     100 |     100 |
 navigation/TopBar |      60 |      100 |   66.66 |      60 |
 ...CommandPalette |   94.11 |    93.75 |    87.5 |   93.75 |
 .../ConfirmDialog |     100 |       80 |     100 |     100 |
 overlay/Dialog    |     100 |      100 |     100 |     100 |
 overlay/Drawer    |     100 |      100 |     100 |     100 |
 ...y/DropdownMenu |     100 |      100 |     100 |     100 |
 overlay/Popover   |     100 |      100 |     100 |     100 |
 overlay/Tooltip   |     100 |      100 |     100 |     100 |
 page/Card         |     100 |    91.66 |     100 |     100 |
 page/PageHeader   |     100 |    78.57 |     100 |     100 |
 page/Section      |     100 |      100 |     100 |     100 |
-------------------|---------|----------|---------|---------|-------------------
```

### 8.5. `pnpm build` ve `pnpm test:storybook`

```text
=== Storybook 10 Play Interaction & Axe A11y Runner (54 stories) ===
  ✓ PASS 54/54 stories [play + axe 0 violations]

=== Dark Theme Accessibility Audit ===
  ✓ PASS [dark] foundations-design-tokens--colors-and-contrast (0 axe violations)
  ✓ PASS [dark] foundations-design-tokens--typography-spacing-and-tokens (0 axe violations)
  ✓ PASS [dark] patterns-enterprise-page-patterns--form-page-pattern (0 axe violations)
  ✓ PASS [dark] patterns-enterprise-page-patterns--list-page-pattern (0 axe violations)
  ✓ PASS [dark] patterns-enterprise-page-patterns--detail-page-pattern (0 axe violations)
  ✓ PASS [dark] patterns-enterprise-page-patterns--empty-and-error-pattern (0 axe violations)
  ✓ PASS [dark] preview-visual-approval-compositions--admin-dashboard-preview (0 axe violations)
  ✓ PASS [dark] preview-visual-approval-compositions--storefront-catalog-preview (0 axe violations)

Summary: 54/54 stories passed play tests | 0 axe violations.
```

---

## 9. Erişilebilirlik (WCAG AA)

- **Seçim Kutuları (`DataTable` & `Checkbox`)**: `hideLabel` (`sr-only`) ile görsel kalabalık kaldırılırken `<label htmlFor={id}>Satır N seç</label>` bağı korundu; `axe-core` tablo denetiminde `0` ihlal raporlandı.
- **Renk Tek Başına Anlam Taşımaz (`Badge` & `StatCard`)**: 7 sipariş durumunun her birine anlamlı Lucide ikonu (`Clock`, `CreditCard`, `PackageCheck`, `Truck`, `CircleCheck`, `CircleX`, `RotateCcw`) eklendi; `StatCard` yüzde değişimlerinde yön ikonu (`TrendingUp`/`TrendingDown`), işaret (`+`/`-`) ve `trendSentiment` rengi birlikte kullanıldı.
- **Mobil Çekmece (`Drawer`) Odak Yönetimi**: Admin `< 1024px` ve Storefront `< 768px` navigasyon çekmeceleri Radix Dialog primitive'i üzerinden odak tuzağı (focus trap), `Escape` ile kapanma ve odağın tetikleyici `Menu` düğmesine dönmesini garanti eder.

---

## 10. Çok Dillilik (tr / en) ve Para Birimi (TRY / EUR / USD)

- `formatPercent(percentValue, locale)` fonksiyonu `Intl.NumberFormat` (`style: 'percent'`, `signDisplay: 'exceptZero'`, `minimumFractionDigits: 1`, `maximumFractionDigits: 1`) kullanarak:
  - `tr` (`tr-TR`) dilinde: `+%14,8`, `-%2,1`
  - `en` (`en-US`) dilinde: `+14.8%`, `-2.1%`
    üretmektedir.

---

## 11. Güvenlik ve Bağımlılık Denetimi (`pnpm audit`)

```text
> pnpm audit
No known vulnerabilities found
```

_(0 güvenlik açığı)_

---

## 12. Performans ve Paket Boyutu

- `packages/ui/dist/index.css`: **45.28 KB** (gzip: **8.55 KB** — hedef `< 40 KB` gzip).
- Fontlar CSS'e gömülmeden `packages/ui/dist/fonts/` altında 12 adet harici `.woff2` dosyası olarak üretilmeye devam etmektedir.

---

## 13. Ekran Görüntüleri (`docs/reports/assets/01d/`)

### Admin Önizleme (Açık & Koyu Tema — `1440px`, `390px` ve `390px` Mobil Menü Açık)

- ![Admin Açık 1440px](assets/01d/preview-admin-light-1440.png)
- ![Admin Koyu 1440px](assets/01d/preview-admin-dark-1440.png)
- ![Admin Açık 390px (Mobil Kart Listesi)](assets/01d/preview-admin-light-390.png)
- ![Admin Koyu 390px (Mobil Kart Listesi)](assets/01d/preview-admin-dark-390.png)
- ![Admin Açık 390px (Mobil Navigasyon Çekmecesi Açık)](assets/01d/preview-admin-light-390-menu-open.png)
- ![Admin Koyu 390px (Mobil Navigasyon Çekmecesi Açık)](assets/01d/preview-admin-dark-390-menu-open.png)

### Storefront Önizleme (Açık & Koyu Tema — `1440px` ve `390px`, Fraunces Başlıklar)

- ![Storefront Açık 1440px](assets/01d/preview-storefront-light-1440.png)
- ![Storefront Koyu 1440px](assets/01d/preview-storefront-dark-1440.png)
- ![Storefront Açık 390px](assets/01d/preview-storefront-light-390.png)
- ![Storefront Koyu 390px](assets/01d/preview-storefront-dark-390.png)

### Foundations (Renk/Kontrast ve Sola Hizalı 400 Ağırlıklı Tipografi Ölçeği)

- ![Foundations Tipografi Açık 1440px](assets/01d/foundations-typography-tokens-light-1440.png)
- ![Foundations Tipografi Koyu 1440px](assets/01d/foundations-typography-tokens-dark-1440.png)
- ![Foundations Renkler Açık 1440px](assets/01d/foundations-colors-light-1440.png)
- ![Foundations Renkler Koyu 1440px](assets/01d/foundations-colors-dark-1440.png)

---

## 14. Bilinen Kısıtlar ve Teknik Borç

- `DataTable` mobil kart görünümünde toplu seçim (`enableRowSelection`) masaüstü tablo görünümünde aktif olup mobil kartlarda okunabilirliği ve dokunma alanını korumak için birincil veri alanlarına öncelik verilmiştir; ilerideki sipariş listesi ekranında kart bazlı hızlı eylem menüsü bağlanacaktır.

---

## 15. Kararlar ve Sorular

- Tüm tasarım inceleme maddeleri (`PROMPT 01d`) eksiksiz uygulanmış ve doğrulanmıştır; açık soru bulunmamaktadır.

---

## 16. Sonraki Adım Önerisi

- **PROMPT 02**: `packages/contracts` (Zod şemaları: kiracı, ürün, varyant, stok, sipariş, ödeme, müşteri) ve `packages/mocks` (MSW handler'ları ve gerçekçi Türkiye/Avrupa işletme verileri) katmanlarının kurulması.

---

## 17. Commit Listesi (`feat/01-design-system`)

- `426b9aa` — `chore(config): apply 01d pre-fixes for rules, prettier, vitest, and recharts tests`
- `52a9cb7` — `feat(ui): add distinct order status tones, Lucide icons, and nowrap to Badge`
- `42b4601` — `feat(ui): add Intl formatPercent and trendSentiment support to StatCard`
- `08a5feb` — `feat(ui): enhance DataTable with sr-only selection labels, alignment, clamping, and mobile cards`
- `7e35bf6` — `feat(ui): add mobile navigation Drawers and update Foundations and Storefront Previews`
- `22a6a0c` — `docs(report): add RAPOR-01d and update README report index`

