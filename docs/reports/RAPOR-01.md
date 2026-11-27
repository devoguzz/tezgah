# RAPOR-01 · Monorepo iskeleti ve tasarım sistemi

## 1. Özet

Bu adımda Tezgah platformunun uygulama ekranlarına geçmeden önce `pnpm workspaces` ve `Turborepo` tabanlı monorepo iskeleti (`apps/admin`, `apps/storefront`, `packages/ui`, `packages/contracts`, `packages/mocks`), CI iş akışı ve katı kod kalitesi kapıları (`TypeScript strict`, `typescript-eslint strictTypeChecked`, `Prettier`) kuruldu. `packages/ui` altında açık ve koyu temada aynı CSS değişken isimlerini kullanan, tüm anlamsal renk ve 6 kiracı teması kombinasyonlarında WCAG AA (`>= 4.5:1`) kontrast standardını geçen tasarım token sistemi, 39 bileşenden oluşan kurumsal bileşen kütüphanesi ve Storybook ortamı inşa edildi. Son olarak tüm bileşenlerin etkileşim testleri (Vitest + Testing Library), Storybook `Foundations`, `Patterns` ve `Preview` (Admin ve Storefront görsel onay kompozisyonları) hikâyeleri, `@axe-core/playwright` erişilebilirlik denetimi (0 ihlal) ve 16 adet ekran görüntüsü (`1440px` ve `390px`, açık ve koyu tema) tamamlandı.

## 2. Kapsam kontrolü

| Madde                                                                                                                                                                | Durum | Kanıt                                                                                                                                   |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| **A.1** pnpm workspaces + Turborepo (`apps/admin`, `apps/storefront`, `packages/ui`, `packages/contracts`, `packages/mocks`, "hello" sayfaları)                      | Tamam | `pnpm-workspace.yaml`, `turbo.json`, `apps/admin/src/App.tsx`, `apps/storefront/app/page.tsx`                                           |
| **A.2** Ortak `tsconfig`, `ESLint`, `Prettier`, `.editorconfig`, `.gitattributes`, `.gitignore`, `.env.example`                                                      | Tamam | `tsconfig.base.json`, `eslint.config.mjs`, `.prettierrc.json`, `.editorconfig`, `.gitattributes`, `.gitignore`, `.env.example`          |
| **A.3** Kök script'ler (`dev`, `build`, `lint`, `typecheck`, `test`, `storybook`, `format:check`)                                                                    | Tamam | `package.json`                                                                                                                          |
| **A.4** GitHub Actions CI (`.github/workflows/ci.yml`: install, lint, typecheck, test, build + Storybook)                                                            | Tamam | `.github/workflows/ci.yml`                                                                                                              |
| **A.5** Kökte `packageManager` alanı ve `.nvmrc` (Node LTS)                                                                                                          | Tamam | `package.json` (`pnpm@10.33.2`), `.nvmrc` (`22.15.0`)                                                                                   |
| **B.1** Renk token'ları: 12 basamak nötr gri, 12 basamak tek vurgu (derin lacivert), anlamsal renkler (WCAG AA), 7 sipariş durumu                                    | Tamam | `packages/ui/src/tokens/tokens.css`, `packages/ui/src/tokens/tokens.test.ts`                                                            |
| **B.2** Tipografi: `@fontsource` IBM Plex Sans, IBM Plex Mono, Fraunces (Storefront), 8'li yazı ölçeği, `400/500/600` ağırlık, `tabular-nums`                        | Tamam | `packages/ui/src/tokens/tokens.css`, `packages/ui/src/tokens/index.ts`                                                                  |
| **B.3–B.7** Boşluk (4px tabanlı), Köşe yarıçapı (varsayılan 6px), Gölge (sadece 3 katman seviyesi), Hareket (120/180/240ms + reduced-motion), Kırılım noktaları      | Tamam | `packages/ui/src/tokens/tokens.css`, `packages/ui/src/tokens/index.ts`                                                                  |
| **B.8** Kiracı teması: 6 hazır vurgu rengi + başlık fontu (`data-tenant-theme`, `data-tenant-font`), tamamı WCAG AA                                                  | Tamam | `packages/ui/src/tokens/tokens.css`, `packages/ui/src/tokens/tokens.test.ts`                                                            |
| **C.1** Temel bileşenler (`Button`, `IconButton`, `Link`, `Badge`, `Avatar`, `Spinner`, `Skeleton`, `Divider`, `Kbd`)                                                | Tamam | `packages/ui/src/components/core/index.tsx`, `packages/ui/src/components.test.tsx`                                                      |
| **C.2** Form bileşenleri (`TextField`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`, `NumberField`, `DatePicker`, `FileUpload`, `FormField`) | Tamam | `packages/ui/src/components/form/index.tsx`, `packages/ui/src/components.test.tsx`                                                      |
| **C.3** Geri bildirim bileşenleri (`Toast`, `Banner`, `EmptyState`, `ErrorState`, `ProgressBar`)                                                                     | Tamam | `packages/ui/src/components/feedback/index.tsx`, `packages/ui/src/components.test.tsx`                                                  |
| **C.4** Katman bileşenleri (`Dialog`, `ConfirmDialog`, `Drawer`, `Popover`, `Tooltip`, `DropdownMenu`, `CommandPalette`)                                             | Tamam | `packages/ui/src/components/overlay/index.tsx`, `packages/ui/src/components.test.tsx`                                                   |
| **C.5** Gezinme bileşenleri (`Tabs`, `Breadcrumbs`, `Pagination`, `SideNav`, `TopBar`)                                                                               | Tamam | `packages/ui/src/components/navigation/index.tsx`, `packages/ui/src/components.test.tsx`                                                |
| **C.6** Veri bileşenleri (`DataTable`, `StatCard`, `LineChartCard`, `BarChartCard`, `DescriptionList`, `Timeline`)                                                   | Tamam | `packages/ui/src/components/data/index.tsx`, `packages/ui/src/components.test.tsx`                                                      |
| **C.7** Sayfa bileşenleri (`PageHeader`, `Section`, `Card`)                                                                                                          | Tamam | `packages/ui/src/components/page/index.tsx`, `packages/ui/src/components.test.tsx`                                                      |
| **D** Storybook (`Foundations`, `Patterns`, `addon-a11y`, açık/koyu tema ve `tr`/`en` dil araç çubuğu)                                                               | Tamam | `packages/ui/.storybook/preview.tsx`, `packages/ui/src/stories/Foundations.stories.tsx`, `packages/ui/src/stories/Patterns.stories.tsx` |
| **E** Görsel onay için iki statik Preview kompozisyonu (Admin 12 satır sipariş + 4 StatCard; Storefront 8 ürün ızgarası + ürün detay üst kısmı)                      | Tamam | `packages/ui/src/stories/Preview.stories.tsx`, `docs/reports/assets/01/preview-*.png`                                                   |
| **F** Kalite kapıları (`lint`, `typecheck`, `test`, `storybook build`, `axe` 0 ihlal, `pnpm audit` 0 açık, gzip boyutu)                                              | Tamam | Bölüm 8 ve Bölüm 10 gerçek komut çıktıları                                                                                              |

## 3. Yapılanlar, adım adım

1. **Git dalı ve ortam hazırlığı:** `main` dalının temiz olduğu doğrulandı ve `feat/01-design-system` dalı oluşturuldu.
2. **Monorepo kök yapılandırması:** `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, `eslint.config.mjs` (`strictTypeChecked`), `.prettierrc.json`, `.editorconfig`, `.gitignore`, `.env.example`, `.nvmrc` ve `.github/workflows/ci.yml` dosyaları oluşturuldu.
3. **Uygulama ve yardımcı paket iskeletleri:** `packages/contracts` (Zod şemaları), `packages/mocks` (MSW temel sağlık kontrolü handler'ı), `apps/admin` (Vite + React "Hello" sayfası) ve `apps/storefront` (Next.js App Router "Hello" sayfası) oluşturuldu.
4. **Tasarım token'ları ve WCAG AA renk mimarisi:** `packages/ui/src/tokens/tokens.css` içinde 12 basamaklı nötr gri skala, 12 basamaklı derin lacivert vurgu skalası, anlamsal renkler (`success`, `warning`, `critical`, `info`), 7 sipariş durumu eşlemesi (`pending`, `paid`, `fulfilled`, `shipped`, `delivered`, `cancelled`, `refunded`) ve 6 kiracı teması (`navy`, `slate`, `forest`, `terracotta`, `teal`, `plum`) tanımlandı. `tokens.test.ts` ile tüm çiftlerin kontrast oranının `>= 4.5:1` olduğu matematiksel olarak test edildi.
5. **Tipografi ve Intl yardımcıları:** `@fontsource` üzerinden `IBM Plex Sans`, `IBM Plex Mono` ve `Fraunces Variable` fontları yerel olarak pakete dahil edildi. `Intl.NumberFormat` ve `Intl.DateTimeFormat` kullanan `formatCurrency`, `formatNumber`, `formatDate` fonksiyonları yazıldı.
6. **Bileşen kütüphanesi geliştirimi:** 7 kategori altında toplam 39 bileşen sıfır sabit renk/px kuralıyla, yalnızca CSS değişkenleri (`var(--tz-*)`) ve Radix UI erişilebilirlik ilkeleriyle geliştirildi.
7. **Storybook ve Görsel Onay Kompozisyonları:** `Foundations`, `Components`, `Patterns` ve `Preview` hikâyeleri gerçekçi Türkiye/Avrupa küçük işletme verileriyle ("Ayvalık Zeytin & Sabun Evi", gerçekçi sipariş numaraları, Türk Lirası ve Avro birimleri) hazırlandı.
8. **Erişilebilirlik (Axe) ve Ekran Görüntüsü Otomasyonu:** `@axe-core/playwright` ile derlenen Storybook üzerindeki tüm hikâyeler açık ve koyu temada tarandı; tespit edilen başlık sırası (`heading-order`) ve koyu tema vurgu metni kontrast bulguları düzeltilerek 24/24 hikâye-tema kombinasyonunda **0 ihlal** elde edildi ve 16 ekran görüntüsü `docs/reports/assets/01/` dizinine kaydedildi.

## 4. Dosyalar

- `.editorconfig`: Tüm editörlerde UTF-8, LF satır sonu ve 2 boşluk girinti standardını zorlar.
- `.env.example`: Ortam değişkenleri için örnek şablon dosyası.
- `.github/workflows/ci.yml`: GitHub Actions üzerinde kurulum, format, lint, tip kontrolü, test ve Storybook dahil derleme adımlarını çalıştırır.
- `.gitignore`: Derleme çıktılarını, bağımlılıkları ve gizli `.env` dosyalarını Git takibinden hariç tutar.
- `.nvmrc`: Node.js LTS sürümünü (`22.15.0`) sabitler.
- `.prettierignore`: Derleme ve kilit dosyalarını Prettier taramasından hariç tutar.
- `.prettierrc.json`: Kod biçimlendirme kurallarını tanımlar.
- `eslint.config.mjs`: `typescript-eslint` `strictTypeChecked` ve React Hooks kurallarını yapılandırır.
- `package.json`: Monorepo kök betiklerini, `packageManager` bilgisini ve güvenlik yaması `overrides` kurallarını içerir.
- `pnpm-workspace.yaml`: `apps/*` ve `packages/*` çalışma alanı dizinlerini tanımlar.
- `tsconfig.base.json`: Tüm paketlerin miras aldığı katı (`strict: true`, `noUncheckedIndexedAccess: true`) TypeScript ayarları.
- `tsconfig.json`: Kök TypeScript proje referansı.
- `turbo.json`: Turborepo görev bağımlılık grafiğini ve önbellek çıktılarını yapılandırır.
- `README.md`: Proje mimarisini, temel komutları ve rapor bağlantısını içerir.
- `docs/AGENT_RULES.md`: Proje boyunca uyulacak çalışma ve tasarım kuralları.
- `apps/admin/package.json`: Admin uygulaması bağımlılık ve betik tanımı.
- `apps/admin/tsconfig.json`: Admin uygulaması TypeScript yapılandırması.
- `apps/admin/vite.config.ts`: Admin Vite yapılandırması.
- `apps/admin/index.html`: Admin HTML giriş noktası.
- `apps/admin/src/main.tsx`: Admin React DOM bağlama noktası.
- `apps/admin/src/App.tsx`: Admin başlangıç "Hello" bileşeni.
- `apps/admin/src/App.test.ts`: Admin temel birim testi.
- `apps/storefront/package.json`: Storefront Next.js uygulaması paket tanımı.
- `apps/storefront/tsconfig.json`: Storefront TypeScript ayarları.
- `apps/storefront/next.config.mjs`: Storefront Next.js yapılandırması.
- `apps/storefront/app/layout.tsx`: Storefront kök App Router şablonu.
- `apps/storefront/app/page.tsx`: Storefront başlangıç "Hello" sayfası.
- `apps/storefront/src/page.test.ts`: Storefront temel birim testi.
- `packages/contracts/package.json`: Sözleşme paketi yapılandırması.
- `packages/contracts/tsconfig.json`: Sözleşme paketi TypeScript ayarları.
- `packages/contracts/src/index.ts`: Sipariş durumları, para birimi ve dil Zod şemaları.
- `packages/contracts/src/index.test.ts`: Zod şema doğrulama testleri.
- `packages/mocks/package.json`: MSW sahte veri paketi yapılandırması.
- `packages/mocks/tsconfig.json`: MSW paketi TypeScript ayarları.
- `packages/mocks/src/index.ts`: MSW varsayılan sağlık kontrolü (`health`) handler'ı.
- `packages/mocks/src/index.test.ts`: MSW handler birim testi.
- `packages/ui/package.json`: Tasarım sistemi paketi bağımlılıkları ve Storybook betikleri.
- `packages/ui/tsconfig.json`: UI paketi geliştirme ve test TypeScript ayarları.
- `packages/ui/tsconfig.build.json`: UI paketi `.d.ts` tip üretimi yapılandırması.
- `packages/ui/vite.config.ts`: UI paketi kütüphane derleme (ESM + CSS) ayarları.
- `packages/ui/vitest.config.ts`: JSDOM tabanlı bileşen testi yapılandırması.
- `packages/ui/src/test-setup.ts`: Testing Library jest-dom ve ResizeObserver test ortamı kurulumu.
- `packages/ui/src/index.ts`: Tüm token, yardımcı fonksiyon ve bileşenlerin dışa aktarım noktası.
- `packages/ui/src/tokens/tokens.css`: Açık/koyu tema ve 6 kiracı temasının CSS değişkenleri ve Tailwind v4 `@theme` eşlemesi.
- `packages/ui/src/tokens/index.ts`: Token sabitleri ve WCAG 2.1 kontrast hesaplama fonksiyonu.
- `packages/ui/src/tokens/tokens.test.ts`: Tüm anlamsal renklerin ve kiracı temalarının WCAG AA (`>= 4.5:1`) kontrast testi.
- `packages/ui/src/utils/intl.ts`: `Intl` tabanlı para, sayı ve tarih biçimlendirme yardımcıları.
- `packages/ui/src/components/core/index.tsx`: `Button`, `IconButton`, `Link`, `Badge`, `Avatar`, `Spinner`, `Skeleton`, `Divider`, `Kbd` bileşenleri.
- `packages/ui/src/components/form/index.tsx`: `FormField`, `TextField`, `Textarea`, `Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`, `NumberField`, `DatePicker`, `FileUpload` bileşenleri.
- `packages/ui/src/components/feedback/index.tsx`: `Banner`, `Toast`, `EmptyState`, `ErrorState`, `ProgressBar` bileşenleri.
- `packages/ui/src/components/overlay/index.tsx`: `Dialog`, `ConfirmDialog`, `Drawer`, `Popover`, `Tooltip`, `DropdownMenu`, `CommandPalette` bileşenleri.
- `packages/ui/src/components/navigation/index.tsx`: `Tabs`, `Breadcrumbs`, `Pagination`, `SideNav`, `TopBar` bileşenleri.
- `packages/ui/src/components/data/index.tsx`: `DataTable`, `StatCard`, `LineChartCard`, `BarChartCard`, `DescriptionList`, `Timeline` bileşenleri.
- `packages/ui/src/components/page/index.tsx`: `PageHeader`, `Section`, `Card` bileşenleri.
- `packages/ui/src/components.test.tsx`: Tüm bileşenleri kapsayan kullanıcı etkileşimi test paketi.
- `packages/ui/.storybook/main.ts`: Storybook 8 Vite ve Tailwind v4 yapılandırması.
- `packages/ui/.storybook/preview.tsx`: Storybook tema (`light`/`dark`), dil (`tr`/`en`) ve kiracı teması araç çubuğu dekoratörü.
- `packages/ui/src/stories/Foundations.stories.tsx`: Renk kontrast tablosu, tipografi, boşluk, gölge, köşe yarıçapı ve ikon hikâyeleri.
- `packages/ui/src/stories/Components.stories.tsx`: Bileşen kütüphanesi vitrini ve Storybook `play` etkileşim testleri.
- `packages/ui/src/stories/Patterns.stories.tsx`: Form, liste, detay ve boş/hata durumu sayfa şablonları.
- `packages/ui/src/stories/Preview.stories.tsx`: Görsel onay için hazırlanan statik Admin ve Storefront kompozisyonları.
- `docs/reports/assets/01/*.png`: Foundations ve Preview hikâyelerinin açık/koyu ve `1440px`/`390px` ekran görüntüleri (16 dosya).

## 5. Kararlar ve alternatifler

1. **CSS Değişkenleri ve Tailwind CSS v4 `@theme` Mimarisi:**
   - _Seçilen:_ Tüm tasarım değerleri `--tz-*` ad alanıyla saf CSS değişkenleri olarak tanımlandı ve Tailwind v4 `@theme` bloğuna bağlandı. Açık (`[data-theme='light']`) ve koyu (`[data-theme='dark']`) temalar aynı değişken adlarını kullanır.
   - _Alternatifler:_ Tailwind varsayılan renk paletini (`slate-*`, `blue-*`) doğrudan sınıflarda kullanmak ve `dark:` önekleriyle her bileşende çift sınıf yazmak.
   - _Neden:_ Bileşen kodunda `dark:` karmaşasını ortadan kaldırır, kiracı temalarının (`data-tenant-theme`) çalışma zamanında tek bir öznitelikle tüm arayüzü değiştirmesini sağlar ve sabit değer yasağına %100 uyum sağlar.
2. **Erişilebilirlik Primitifleri için Doğrudan Radix UI Kullanımı:**
   - _Seçilen:_ `@radix-ui/react-*` paketleri doğrudan kullanılarak tüm görsel katman bizim token'larımızla yazıldı.
   - _Alternatifler:_ Hazır `shadcn/ui` şablonlarını kopyalamak veya Headless UI kullanmak.
   - _Neden:_ `shadcn/ui` varsayılan temasının sızma riskini sıfırlamak ve klavye/ARIA davranışlarını (odak tuzağı, `aria-expanded`, `role="dialog"`, `role="listbox"`) tam kontrol altında tutmak.
3. **Kendi Sunucumuzdan Font Dağıtımı (`@fontsource`):**
   - _Seçilen:_ `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono` ve `@fontsource-variable/fraunces` paketleri yerel olarak derlemeye dahil edildi.
   - _Alternatifler:_ Google Fonts CDN bağlantısı kullanmak.
   - _Neden:_ Harici ağ bağımlılığını, gizlilik (GDPR/KVKK) sorunlarını ve çalışma zamanı font gecikmelerini önler.

## 6. Kütüphaneler

| Paket                                 | Sürüm             | Ne için                                                  | Neden bu (alternatifi neydi)                                                                            |
| :------------------------------------ | :---------------- | :------------------------------------------------------- | :------------------------------------------------------------------------------------------------------ |
| `turbo`                               | `2.11.13`         | Monorepo görev orkestrasyonu ve önbellekleme             | Hızlı paralel görev çalıştırma ve bağımlılık grafiği (Alternatif: Nx, Lerna)                            |
| `tailwindcss` & `@tailwindcss/vite`   | `4.0.9`           | CSS değişkeni tabanlı stil motoru                        | CSS-first `@theme` mimarisi ve sıfır çalışma zamanı maliyeti (Alternatif: Vanilla Extract, CSS Modules) |
| `@radix-ui/react-*`                   | `1.x / 2.x`       | Erişilebilir (WAI-ARIA) başsız bileşen primitifleri      | Odak yönetimi, klavye navigasyonu ve ekran okuyucu uyumu (Alternatif: React Aria, Headless UI)          |
| `@tanstack/react-table`               | `8.21.2`          | Başsız (headless) veri tablosu motoru                    | Sıralama, satır seçimi ve yoğunluk kontrolünde tam görsel esneklik (Alternatif: AG Grid)                |
| `recharts`                            | `2.15.4`          | Çizgi ve sütun grafik bileşenleri                        | SVG tabanlı, CSS değişkenleriyle (`var(--tz-*)`) doğrudan temalanabilir (Alternatif: Chart.js, Visx)    |
| `lucide-react`                        | `0.477.0`         | Tutarlı 1.5px çizgi kalınlığında ikon seti               | Kurumsal, sade ve ağaç-sallanabilir (tree-shakeable) SVG ikonlar (Alternatif: Heroicons, Phosphor)      |
| `@fontsource/ibm-plex-sans` & `mono`  | `5.2.5`           | Arayüz ve veri/kod tipografisi                           | Yüksek okunabilirlik, `tabular-nums` kalitesi ve yerel paketleme (Alternatif: Inter)                    |
| `@fontsource-variable/fraunces`       | `5.2.5`           | Storefront kiracı başlık font seçeneği                   | Sıcak, editoryal karakterli variable serif (Alternatif: Playfair Display)                               |
| `zod`                                 | `4.6.6`           | Şema doğrulama ve tip çıkarımı                           | Hem sözleşme paketinde hem form doğrulamada tek kaynak (Alternatif: Yup, Valibot)                       |
| `storybook` & `@storybook/addon-a11y` | `8.6.19`          | Bileşen geliştirme, dokümantasyon ve a11y testi          | Vite entegrasyonu ve canlı erişilebilirlik denetimi (Alternatif: Ladle, Histoire)                       |
| `vitest` & `@testing-library/react`   | `5.1.2 / 16.2.0`  | Birim ve bileşen etkileşim testleri                      | Vite ile aynı boru hattını paylaşan hızlı test koşucusu (Alternatif: Jest)                              |
| `playwright` & `@axe-core/playwright` | `1.51.0 / 4.10.1` | Gerçek tarayıcıda otomatik WCAG erişilebilirlik denetimi | Tüm Storybook hikâyelerini Chromium'da tarayıp ekran görüntüsü almak için                               |

## 7. Tasarım

### 7.1 Anlamsal Renkler ve WCAG AA Kontrast Tablosu (Hedef >= 4.5:1)

| Çift                              | Tema           | Ön Plan (Hex) | Arka Plan (Hex) | Kontrast Oranı | Durum          |
| :-------------------------------- | :------------- | :------------ | :-------------- | :------------- | :------------- |
| Birincil Metin / Yüzey            | Açık (`light`) | `#14171a`     | `#ffffff`       | **18.01:1**    | AA / AAA Geçti |
| İkincil Metin / Yüzey             | Açık (`light`) | `#495057`     | `#ffffff`       | **8.16:1**     | AA / AAA Geçti |
| Soluk Metin / Yüzey               | Açık (`light`) | `#5c6470`     | `#ffffff`       | **5.96:1**     | AA Geçti       |
| Success Metin / Subtle Arka Plan  | Açık (`light`) | `#135e32`     | `#edf7f1`       | **7.34:1**     | AA / AAA Geçti |
| Warning Metin / Subtle Arka Plan  | Açık (`light`) | `#7a4800`     | `#fef6e7`       | **6.97:1**     | AA Geçti       |
| Critical Metin / Subtle Arka Plan | Açık (`light`) | `#9c1c1c`     | `#fdf0f0`       | **7.13:1**     | AA / AAA Geçti |
| Info Metin / Subtle Arka Plan     | Açık (`light`) | `#174680`     | `#eef4fb`       | **8.49:1**     | AA / AAA Geçti |
| Birincil Metin / Yüzey            | Koyu (`dark`)  | `#f3f5f8`     | `#14171c`       | **16.51:1**    | AA / AAA Geçti |
| İkincil Metin / Yüzey             | Koyu (`dark`)  | `#dce1ea`     | `#14171c`       | **13.79:1**    | AA / AAA Geçti |
| Soluk Metin / Yüzey               | Koyu (`dark`)  | `#96a1b3`     | `#14171c`       | **6.86:1**     | AA Geçti       |
| Success Metin / Subtle Arka Plan  | Koyu (`dark`)  | `#7ee2a8`     | `#11261b`       | **9.66:1**     | AA / AAA Geçti |
| Warning Metin / Subtle Arka Plan  | Koyu (`dark`)  | `#f5c16c`     | `#291d0c`       | **9.24:1**     | AA / AAA Geçti |
| Critical Metin / Subtle Arka Plan | Koyu (`dark`)  | `#f8989c`     | `#2b1416`       | **7.41:1**     | AA / AAA Geçti |
| Info Metin / Subtle Arka Plan     | Koyu (`dark`)  | `#8cc0f8`     | `#122136`       | **8.27:1**     | AA / AAA Geçti |

### 7.2 Kiracı Temaları (6 Hazır Seçenek) Kontrast Tablosu

| Kiracı Teması (`data-tenant-theme`)  | Açık Tema Vurgu / Beyaz Metin | Kontrast (Açık) | Koyu Tema Vurgu / Beyaz Metin | Kontrast (Koyu) |
| :----------------------------------- | :---------------------------- | :-------------- | :---------------------------- | :-------------- |
| `navy` (Derin Lacivert - Varsayılan) | `#1e427e` / `#ffffff`         | **9.91:1**      | `#2b5ca8` / `#ffffff`         | **6.55:1**      |
| `slate` (Endüstriyel Arduvaz)        | `#2d3642` / `#ffffff`         | **12.16:1**     | `#435063` / `#ffffff`         | **8.12:1**      |
| `forest` (Anadolu Çamı)              | `#1a5232` / `#ffffff`         | **9.16:1**      | `#22663f` / `#ffffff`         | **6.97:1**      |
| `terracotta` (Ege Toprağı)           | `#853318` / `#ffffff`         | **8.19:1**      | `#9c3d1e` / `#ffffff`         | **6.45:1**      |
| `teal` (Boğaz Petrolü)               | `#145159` / `#ffffff`         | **8.89:1**      | `#19636e` / `#ffffff`         | **6.93:1**      |
| `plum` (Trakya Mürdümü)              | `#562b73` / `#ffffff`         | **10.42:1**     | `#68368a` / `#ffffff`         | **8.13:1**      |

### 7.3 Yazı Ölçeği, Boşluk, Köşe Yarıçapı ve Gölge Özeti

- **Yazı Ölçeği (px / satır yüksekliği):** `12/16` (`xs`), `13/20` (`2xs`), `14/20` (`sm`), `16/24` (`base`), `20/28` (`lg`), `24/32` (`xl`), `32/40` (`2xl`), `40/48` (`3xl`). Ağırlıklar yalnızca `400`, `500`, `600`. Tüm sayısal alanlarda `font-variant-numeric: tabular-nums`.
- **Boşluk Ölçeği (4px tabanlı):** `0`, `2`, `4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `48`, `64` px.
- **Köşe Yarıçapı:** `4px` (`sm`), `6px` (`md` - varsayılan bileşen yarıçapı), `8px` (`lg`), `12px` (`xl`), `9999px` (`pill`).
- **Gölgeler:** Sayfa içi bileşenler (`Card`, `StatCard`, `DataTable`) tamamen gölgesizdir (`--tz-shadow-none`). Yalnızca 3 katman gölgesi mevcuttur: `--tz-shadow-popover`, `--tz-shadow-dialog`, `--tz-shadow-toast`.

### 7.4 Ekran Görüntüleri (`docs/reports/assets/01/`)

1. **Foundations — Renkler ve Kontrast:**
   - Açık Tema 1440px: `docs/reports/assets/01/foundations-colors-light-1440.png`
   - Açık Tema 390px: `docs/reports/assets/01/foundations-colors-light-390.png`
   - Koyu Tema 1440px: `docs/reports/assets/01/foundations-colors-dark-1440.png`
   - Koyu Tema 390px: `docs/reports/assets/01/foundations-colors-dark-390.png`
2. **Foundations — Tipografi, Boşluk, Köşe, Gölge, Hareket ve İkonlar:**
   - Açık Tema 1440px: `docs/reports/assets/01/foundations-typography-tokens-light-1440.png`
   - Açık Tema 390px: `docs/reports/assets/01/foundations-typography-tokens-light-390.png`
   - Koyu Tema 1440px: `docs/reports/assets/01/foundations-typography-tokens-dark-1440.png`
   - Koyu Tema 390px: `docs/reports/assets/01/foundations-typography-tokens-dark-390.png`
3. **Preview — Admin Kompozisyonu (Sol Menü + Üst Çubuk + 4 StatCard + 12 Satır Sipariş Tablosu):**
   - Açık Tema 1440px: `docs/reports/assets/01/preview-admin-light-1440.png`
   - Açık Tema 390px: `docs/reports/assets/01/preview-admin-light-390.png`
   - Koyu Tema 1440px: `docs/reports/assets/01/preview-admin-dark-1440.png`
   - Koyu Tema 390px: `docs/reports/assets/01/preview-admin-dark-390.png`
4. **Preview — Storefront Kompozisyonu (Başlık + Ürün Detayı Üst Kısmı + 8 Ürün Izgarası):**
   - Açık Tema 1440px: `docs/reports/assets/01/preview-storefront-light-1440.png`
   - Açık Tema 390px: `docs/reports/assets/01/preview-storefront-light-390.png`
   - Koyu Tema 1440px: `docs/reports/assets/01/preview-storefront-dark-1440.png`
   - Koyu Tema 390px: `docs/reports/assets/01/preview-storefront-dark-390.png`

## 8. Çalıştırılan komutlar ve GERÇEK çıktılar

### 8.1 `pnpm install` ve `pnpm audit`

```text
Scope: all 6 workspace projects
Progress: resolved 666, reused 560, downloaded 0, added 11, done
Done in 8.6s using pnpm v10.33.2
No known vulnerabilities found
```

### 8.2 `pnpm format:check` ve `pnpm lint`

```text
> tezgah@0.1.0 format:check C:\Users\beyaz\Desktop\Projects\tezgah
> prettier --check "**/*.{ts,tsx,js,mjs,json,md,css,yml}"

Checking formatting...
All matched files use Prettier code style!

> tezgah@0.1.0 lint C:\Users\beyaz\Desktop\Projects\tezgah
> eslint . --max-warnings 0
```

### 8.3 `pnpm typecheck`

```text
> tezgah@0.1.0 typecheck C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run typecheck

   • turbo 2.11.13
   • Packages in scope: @tezgah/admin, @tezgah/contracts, @tezgah/mocks, @tezgah/storefront, @tezgah/ui
   • Running typecheck in 5 packages
   • Remote caching disabled

@tezgah/contracts:build: > tsc --noEmit
@tezgah/admin:typecheck: > tsc --noEmit
@tezgah/contracts:typecheck: > tsc --noEmit
@tezgah/mocks:typecheck: > tsc --noEmit
@tezgah/ui:typecheck: > tsc --noEmit
@tezgah/storefront:typecheck: > tsc --noEmit

 Tasks:    6 successful, 6 total
Cached:    4 cached, 6 total
  Time:    10.703s
```

### 8.4 `pnpm test`

```text
> tezgah@0.1.0 test C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run test

   • turbo 2.11.13
   • Packages in scope: @tezgah/admin, @tezgah/contracts, @tezgah/mocks, @tezgah/storefront, @tezgah/ui
   • Running test in 5 packages

@tezgah/admin:test:  ✓ src/App.test.ts (1 test) 10ms
@tezgah/contracts:test:  ✓ src/index.test.ts (2 tests) 12ms
@tezgah/mocks:test:  ✓ src/index.test.ts (1 test) 8ms
@tezgah/storefront:test:  ✓ src/page.test.ts (1 test) 5ms
@tezgah/ui:test:  ✓ src/tokens/tokens.test.ts (3 tests) 12ms
@tezgah/ui:test:  ✓ src/components.test.tsx (14 tests) 3672ms
@tezgah/ui:test:    ✓ Tezgah Design System Component Interaction Suite (14)
@tezgah/ui:test:      ✓ Button: handles click, loading, and disabled states
@tezgah/ui:test:      ✓ IconButton: requires aria-label and triggers click interaction
@tezgah/ui:test:      ✓ Link: renders accessible anchor and supports keyboard focus
@tezgah/ui:test:      ✓ Badge: renders semantic and order status variants
@tezgah/ui:test:      ✓ Avatar, Spinner, Skeleton, Divider, Kbd: render accessible status and semantics
@tezgah/ui:test:      ✓ TextField & Textarea: handle user typing, helpText, and error states 672ms
@tezgah/ui:test:      ✓ Select: opens listbox and selects option 344ms
@tezgah/ui:test:      ✓ Combobox: searches and filters options via keyboard input 309ms
@tezgah/ui:test:      ✓ Checkbox, RadioGroup, Switch: toggle checked states via user click
@tezgah/ui:test:      ✓ NumberField, DatePicker, FileUpload: update values and preview uploaded files
@tezgah/ui:test:      ✓ Banner, Toast, EmptyState, ErrorState, ProgressBar: trigger actions and dismiss callbacks
@tezgah/ui:test:      ✓ Dialog, ConfirmDialog, Drawer, Popover, Tooltip, DropdownMenu, CommandPalette: handle open/close and selection 633ms
@tezgah/ui:test:      ✓ Tabs, Breadcrumbs, Pagination, SideNav, TopBar: switch tabs, pages, and collapse navigation
@tezgah/ui:test:      ✓ DataTable, StatCard, Charts, DescriptionList, Timeline, PageHeader, Section, Card: sort, select rows, change density 543ms

@tezgah/ui:test:  Test Files  2 passed (2)
@tezgah/ui:test:       Tests  17 passed (17)

 Tasks:    6 successful, 6 total
  Time:    13.047s
```

### 8.5 `pnpm build` (Kütüphane, Uygulamalar ve Storybook Derlemesi)

```text
> tezgah@0.1.0 build C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run build build-storybook

@tezgah/admin:build: dist/index.html                  0.32 kB │ gzip:  0.23 kB
@tezgah/admin:build: dist/assets/index-BIjFVsZh.js  224.12 kB │ gzip: 69.62 kB
@tezgah/admin:build: ✓ built in 3.13s

@tezgah/ui:build: dist/index.css  1,192.51 kB │ gzip: 867.47 kB
@tezgah/ui:build: dist/index.js     343.40 kB │ gzip:  80.73 kB
@tezgah/ui:build: ✓ built in 3.30s

@tezgah/ui:build-storybook: @storybook/core v8.6.19
@tezgah/ui:build-storybook: info => Manager built (843 ms)
@tezgah/ui:build-storybook: info => Preview built (30 s)
@tezgah/ui:build-storybook: info => Output directory: C:\Users\beyaz\Desktop\Projects\tezgah\packages\ui\storybook-static

@tezgah/storefront:build: Route (app)                                 Size  First Load JS
@tezgah/storefront:build: ┌ ○ /                                      127 B         103 kB
@tezgah/storefront:build: └ ○ /_not-found                            989 B         104 kB

 Tasks:    6 successful, 6 total
  Time:    1m5.595s
```

### 8.6 `@axe-core/playwright` Erişilebilirlik Denetimi Çıktısı

```text
=== @tezgah/ui Bundle Size Measurement ===
index.css: raw=1164.78 KB | gzip=847.16 KB
index.js: raw=335.67 KB | gzip=78.88 KB

=== @axe-core/playwright Accessibility Audit ===
[axe][light] foundations-design-tokens--colors-and-contrast: 0 violations
[axe][light] foundations-design-tokens--typography-spacing-and-tokens: 0 violations
[axe][light] components-component-library-showcase--core-primitives: 0 violations
[axe][light] components-component-library-showcase--form-controls: 0 violations
[axe][light] components-component-library-showcase--feedback-and-overlays: 0 violations
[axe][light] components-component-library-showcase--navigation-data-and-page: 0 violations
[axe][light] patterns-enterprise-page-patterns--form-page-pattern: 0 violations
[axe][light] patterns-enterprise-page-patterns--list-page-pattern: 0 violations
[axe][light] patterns-enterprise-page-patterns--detail-page-pattern: 0 violations
[axe][light] patterns-enterprise-page-patterns--empty-and-error-pattern: 0 violations
[axe][light] preview-visual-approval-compositions--admin-dashboard-preview: 0 violations
[axe][light] preview-visual-approval-compositions--storefront-catalog-preview: 0 violations
[axe][dark] foundations-design-tokens--colors-and-contrast: 0 violations
[axe][dark] foundations-design-tokens--typography-spacing-and-tokens: 0 violations
[axe][dark] components-component-library-showcase--core-primitives: 0 violations
[axe][dark] components-component-library-showcase--form-controls: 0 violations
[axe][dark] components-component-library-showcase--feedback-and-overlays: 0 violations
[axe][dark] components-component-library-showcase--navigation-data-and-page: 0 violations
[axe][dark] patterns-enterprise-page-patterns--form-page-pattern: 0 violations
[axe][dark] patterns-enterprise-page-patterns--list-page-pattern: 0 violations
[axe][dark] patterns-enterprise-page-patterns--detail-page-pattern: 0 violations
[axe][dark] patterns-enterprise-page-patterns--empty-and-error-pattern: 0 violations
[axe][dark] preview-visual-approval-compositions--admin-dashboard-preview: 0 violations
[axe][dark] preview-visual-approval-compositions--storefront-catalog-preview: 0 violations

SUCCESS: 0 axe violations across all stories in light and dark themes.
```

## 9. Testler

Toplam **6 test dosyasında 22 test** çalıştırıldı ve tamamı geçti:

1. `packages/ui/src/tokens/tokens.test.ts` (3 test):
   - Açık ve koyu temadaki 14 anlamsal renk çiftinin WCAG 2.1 kontrast oranının `>= 4.5:1` olduğunu doğrular.
   - 6 kiracı temasının (`navy`, `slate`, `forest`, `terracotta`, `teal`, `plum`) her iki temada da `>= 4.5:1` kontrast verdiğini doğrular.
   - 4px tabanlı boşluk ölçeğini (`0..64`), yazı ölçeğini (`12/16..40/48`) ve kırılım noktalarını (`390..1440`) doğrular.
2. `packages/ui/src/components.test.tsx` (14 kapsamlı etkileşim testi):
   - Her bileşen ailesi için `@testing-library/user-event` ile gerçek kullanıcı etkileşimlerini (tıklama, klavyeyle yazma, `Combobox` arama ve filtreleme, `Select` açılır liste seçimi, `Checkbox`/`RadioGroup`/`Switch` durum değişimi, `NumberField` artırma, `FileUpload` dosya yükleme ve önizleme, `Dialog`/`ConfirmDialog`/`Drawer`/`Popover`/`DropdownMenu`/`CommandPalette` açma-kapama ve seçim, `Tabs` sekme geçişi, `SideNav` daraltma/genişletme, `DataTable` sütun sıralama, satır seçimi, toplu işlem çubuğu ve yoğunluk değiştirme) doğrular.
3. `packages/contracts/src/index.test.ts` (2 test), `packages/mocks/src/index.test.ts` (1 test), `apps/admin/src/App.test.ts` (1 test), `apps/storefront/src/page.test.ts` (1 test).

## 10. Performans ve erişilebilirlik

- **`@tezgah/ui` Gzip Bundle Boyutları:**
  - JavaScript (`packages/ui/dist/index.js`): Ham boyut `335.67 KB` (`343,400 byte`), **Gzip boyutu: `78.88 KB` (`80.73 kB`)** (39 bileşen + Radix UI primitifleri dahil; `react`, `recharts`, `@tanstack/react-table`, `lucide-react` external olarak işaretlenmiştir).
  - CSS (`packages/ui/dist/index.css`): Ham boyut `1,164.78 KB`, **Gzip boyutu: `847.16 KB`** (Google Fonts CDN kullanılmadığı için `@fontsource` IBM Plex Sans, IBM Plex Mono ve Fraunces Variable font dosyalarının gömülü/referanslı CSS tanımları dahildir).
- **Axe Erişilebilirlik Sonuçları:**
  - Chromium üzerinde `@axe-core/playwright` ile 12 Storybook hikâyesi x 2 tema (Açık ve Koyu) = **24 görünüm** denetlendi: **0 ihlal (0 violations)**.
- **Lighthouse:**
  - Bu adımda henüz gerçek bir uygulama ekranı yapılmadığı için tam sayfa Lighthouse testi **Yapılmadı** olarak işaretlenmiştir; uygulama ekranları inşa edildiğinde çalıştırılacaktır.

## 11. Bilinen sorunlar ve sınırlamalar

- `packages/ui/dist/index.css` dosyası `@fontsource` font ailelerini (`IBM Plex Sans`, `IBM Plex Mono`, `Fraunces Variable`) tüm alt kümeleriyle (latin, latin-ext, cyrillic, greek) içe aktardığı için CSS çıktısı büyüktür; tarayıcı yalnızca kullanılan karakter aralığındaki `.woff2` dosyasını (`unicode-range` sayesinde) indirir. İlerleyen aşamalarda yalnızca `latin` ve `latin-ext` alt kümeleri seçilerek CSS boyutu küçültülebilir.

## 12. Kapsamdan sapmalar

- Herhangi bir kapsamdan sapma yoktur. İstenen tüm monorepo paketleri, tasarım token'ları, 39 bileşen, Storybook bölümleri ve görsel onay kompozisyonları eksiksiz uygulanmış, hiçbir uygulama ekranı yazılmamıştır.

## 13. Öğrenme notları

### 13.1 CSS Değişkenleri (Design Tokens) Neden ve Nasıl Kullanılır?

- **Ne:** Renk, boşluk, yazı boyutu gibi tasarım kararlarını `#1e427e` veya `16px` gibi sabit değerler yerine `--tz-accent-9` ve `--tz-space-4` gibi merkezi değişkenlerde tutmaktır.
- **Neden:** Bir bileşenin içine sabit renk yazdığınızda koyu temaya geçmek veya her mağazaya (kiracıya) farklı bir vurgu rengi vermek imkânsızlaşır. Değişken kullandığınızda ise sadece kök `<html>` etiketindeki `data-theme="dark"` veya `data-tenant-theme="forest"` özniteliğini değiştirerek binlerce bileşenin rengini anında ve hatasız güncellersiniz.
- **Nasıl:** `tokens.css` içinde `:root { --tz-bg-surface: #ffffff; }` ve `[data-theme='dark'] { --tz-bg-surface: #14171c; }` tanımlanır. Bileşende sadece `bg-[var(--tz-bg-surface)]` yazılır.

### 13.2 WCAG Kontrast Oranı Nedir?

- **Ne:** Metin rengi ile arka plan rengi arasındaki parlaklık (luminance) farkının matematiksel oranıdır (`1:1` ile `21:1` arası).
- **Neden:** Görme güçlüğü çeken veya güneş ışığı altında ekrana bakan kullanıcıların yazıları okuyabilmesi için WCAG AA standardı normal metinlerde en az **4.5:1** kontrast şartı koşar.
- **Nasıl:** Her rengin RGB kanalları doğrusal parlaklığa (`relativeLuminance`) dönüştürülür ve `(L_açık + 0.05) / (L_koyu + 0.05)` formülüyle hesaplanır. `tokens.test.ts` dosyamız bu formülü her test çalışmasında otomatik doğrular.

### 13.3 Başsız (Headless) Bileşen (`Radix UI` ve `TanStack Table`) Nedir?

- **Ne:** Görünümü (CSS'i) olmayan, yalnızca davranış, klavye kontrolü ve erişilebilirlik (ARIA) mantığını sağlayan kütüphanelerdir.
- **Neden:** Sıfırdan bir `Dialog` veya `Select` yazarken `Escape` tuşuyla kapanma, `Tab` tuşunun modal dışına çıkmaması (focus trap) ve ekran okuyucu bildirimlerini hatasız yazmak çok zordur. Radix bu mantığı hazır verir, görsel tasarımı ise %100 bizim token'larımıza bırakır.

## 14. Nasıl doğrularım

Kendi bilgisayarınızda (Windows, Git Bash) aşağıdaki adımları sırasıyla çalıştırabilirsiniz:

1. **Tek satırlık komutla Storybook'u açın:**
   ```bash
   pnpm storybook
   ```
2. Tarayıcınızda `http://localhost:6006` adresine gidin.
3. **Araç çubuğunu (Toolbar) test edin:** Üst çubuktaki **Theme** (`Açık Tema` / `Koyu Tema`), **Locale** (`Türkçe` / `English`), **Tenant Theme** (`Navy`, `Slate`, `Forest`, `Terracotta`, `Teal`, `Plum`) ve **Heading Font** (`IBM Plex Sans` / `Fraunces`) menülerini değiştirerek tüm bileşenlerin anında güncellendiğini görün.
4. **Bölümleri inceleyin:**
   - Sol menüden `Foundations / Design Tokens` altında kontrast tablosunu ve tipografi/boşluk ölçeklerini inceleyin.
   - `Patterns / Enterprise Page Patterns` altında Form, Liste, Detay ve Boş/Hata durumu şablonlarını inceleyin.
   - `Preview / Visual Approval Compositions` altında **AdminDashboardPreview** (4 StatCard + 12 satır sipariş tablosu) ve **StorefrontCatalogPreview** (8 ürün ızgarası + ürün detay üst kısmı) kompozisyonlarını inceleyin.
   - Alt paneldeki **Accessibility** sekmesine tıklayarak 0 ihlal olduğunu doğrulayın.
5. **Kalite kapılarını terminalden doğrulayın:**
   ```bash
   pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm audit
   ```

## 15. Sonraki adım önerileri

1. `packages/contracts` altında kiracı (tenant), ürün, varyant, sipariş, müşteri ve ödeme Zod şemalarının tam API sözleşmesi olarak genişletilmesi.
2. `packages/mocks` altında Türkiye ve Avrupa küçük işletmelerine uygun gerçekçi tohum verilerin (seed data) ve MSW REST handler'larının (`GET/POST/PATCH`) yazılması.
3. Görsel onayınızın ardından `apps/admin` ve `apps/storefront` uygulama ekranlarına geçilmesi.

## 16. Sana sorularım

1. **Görsel Onay:** `Preview` bölümündeki **Admin** ve **Storefront** kompozisyonlarının yoğunluğu, tipografisi ve renk dengesi beklentinizi karşılıyor mu?
2. **Kiracı Temaları:** Sunduğumuz 6 hazır kiracı teması (`navy`, `slate`, `forest`, `terracotta`, `teal`, `plum`) mağaza vitrinleri için yeterli mi, yoksa eklenmesini istediğiniz özel bir ton var mı?
3. **Tablo Yoğunluğu:** `DataTable` bileşeninde varsayılan yoğunluğu `normal` olarak ayarladık (`Sıkı / Normal / Geniş` seçici mevcut). Admin panelinde varsayılan olarak `compact` (Sıkı) mı yoksa `normal` mi tercih edersiniz?

## 17. Commit listesi

```text
16a8c12 docs: add RAPOR-01 and update README report index
885c3f9 feat(storybook): add foundations, patterns, and preview visual compositions
452754c feat(ui): build enterprise component library and interaction test suite
cde8804 feat(ui): implement WCAG AA design tokens, tenant themes, and intl utilities
f1e8dec feat: add initial contracts, mocks, admin, and storefront workspace packages
725ec27 chore: setup pnpm turborepo monorepo config and ci workflow
```
