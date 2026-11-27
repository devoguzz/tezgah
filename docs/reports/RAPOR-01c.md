# RAPOR-01c · CI düzeltmesi

## 1. Özet

CI ortamında `pnpm lint` adımının `pnpm build`'den önce çalışması nedeniyle `apps/storefront/app/layout.tsx` içinde `@tezgah/ui` paketinin `dist/index.d.ts` dosyasının bulunamaması ve `@typescript-eslint/no-unsafe-assignment` hatası vermesi sorunu kökünden çözüldü. `packages/ui`, `packages/contracts` ve `packages/mocks` paketlerinin `package.json` `exports` alanlarında `"types": "./src/index.ts"` koşullu dışa aktarımı tanımlanarak TypeScript ve `typescript-eslint` (`projectService`) dil sunucularının tipleri derleme (`dist`) çıktısına ihtiyaç duymadan doğrudan kaynak koddan çözmesi sağlandı; yayın ve üretim derlemesi için `dist` girişleri korundu. `turbo.json` içindeki `lint`, `typecheck` ve `test` görevlerinin `^build` bağımlılığı kaldırıldı, `docs/AGENT_RULES.md` dosyasına temiz ortam doğrulama kuralı eklendi ve tüm `dist` / `.next` / `storybook-static` klasörleri silinerek CI sırasıyla (`lint` → `typecheck` → `test` → `build` → `test:storybook`) sıfır hatayla doğrulandı.

## 2. Kapsam kontrolü

| Madde                                                                                                                                                                                                                                                                             | Durum | Kanıt                                                                                        |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---- | :------------------------------------------------------------------------------------------- |
| **1** `packages/ui`, `packages/contracts`, `packages/mocks` `package.json` `exports` alanlarında kaynak dosyaları gösteren `"types"` girişleri + yayın için `dist` girişlerinin korunması                                                                                         | Tamam | `packages/ui/package.json`, `packages/contracts/package.json`, `packages/mocks/package.json` |
| **2** `turbo.json`'da `lint`, `typecheck` ve `test` görevlerinin `^build`'e ihtiyaç duymadan çalışacak şekilde tanımlanması                                                                                                                                                       | Tamam | `turbo.json`                                                                                 |
| **3** Temiz ortam doğrulaması: Tüm build çıktıları (`packages/*/dist`, `apps/*/dist`, `apps/storefront/.next`, `storybook-static`) silindikten sonra sırasıyla `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:storybook` çalıştırılması ve gerçek çıktıları | Tamam | Bölüm 8 gerçek komut çıktıları                                                               |
| **4** `docs/AGENT_RULES.md`'ye temiz ortamda CI sırasıyla kalite kapısı çalıştırma kuralının eklenmesi                                                                                                                                                                            | Tamam | `docs/AGENT_RULES.md` (Çalışma Kuralları Madde 5)                                            |
| **TESLİM** `docs/reports/RAPOR-01c.md` ve `README.md` güncellemesi                                                                                                                                                                                                                | Tamam | `docs/reports/RAPOR-01c.md`, `README.md`                                                     |

## 4. Dosyalar

- `packages/ui/package.json`: `"types": "./src/index.ts"`, `exports["."]` ve `exports["./tokens"]` altında `"types": "./src/index.ts"`, `"import": "./dist/index.js"`, `"default": "./dist/index.js"` tanımlandı.
- `packages/ui/vite.config.ts`: Next.js 16 App Router Server Component uyumluluğu için `rollupOptions.output.banner: '"use client";'` eklendi.
- `packages/contracts/package.json`: `exports["."]` altında `"types": "./src/index.ts"`, `"import": "./src/index.ts"`, `"default": "./dist/index.js"` tanımlandı.
- `packages/mocks/package.json`: `exports["."]` altında `"types": "./src/index.ts"`, `"import": "./src/index.ts"`, `"default": "./dist/index.js"` tanımlandı.
- `apps/storefront/tsconfig.json`: `jsx: "react-jsx"` ve `.next/dev/types/**/*.ts` kapsamı korundu.
- `apps/storefront/vitest.config.ts`: Vitest'in Next.js derlemesinden bağımsız olarak JSX dosyalarını işlemesi sağlandı.
- `turbo.json`: `lint`, `typecheck` ve `test` görevlerinden `"dependsOn": ["^build"]` kaldırıldı.
- `docs/AGENT_RULES.md`: Çalışma Kuralları bölümüne 5. madde olarak temiz ortamda CI sırasıyla (`install → lint → typecheck → test → build`) doğrulama kuralı eklendi.
- `README.md`: Raporlar listesine `RAPOR-01c` eklendi.
- `docs/reports/RAPOR-01c.md`: Bu rapor dosyası oluşturuldu.

## 5. Kararlar ve alternatifler

- **Seçilen Yöntem (`package.json` Conditional Exports `"types": "./src/index.ts"`):**
  - _Neden bu seçildi:_ TypeScript `moduleResolution: "Bundler"` (ve ESLint `projectService: true`) bir workspace paketini (`@tezgah/ui`, `@tezgah/contracts`, `@tezgah/mocks`) çözerken `package.json` içindeki `exports["."].types` alanına ilk sırada bakar. Buraya `"./src/index.ts"` yazıldığında hem ESLint (`strictTypeChecked`) hem `tsc --noEmit` hiçbir `dist` klasörü yokken bile doğrudan `.ts/.tsx` kaynak kodundan tam tip bilgisini okur. Aynı zamanda `"default": "./dist/index.js"` korunduğu için üretim/yayın derlemeleri `dist` çıktılarını kullanmaya devam eder.
  - _Alternatif (TypeScript Project References `composite: true`):_ Her pakette `.tsbuildinfo` ve `tsc --build` ön adımı veya IDE dışında deklarasyon önbelleği yönetimi gerektirir; Next.js App Router'ın kendi `tsconfig.json` yönetimiyle ek karmaşıklık yaratır. Koşullu `exports.types` yaklaşımı sıfır derleme ön koşuluyla hem CI'da hem yerel geliştirme ortamında anında çalışır.

## 8. Çalıştırılan komutlar ve GERÇEK çıktılar

### 8.1 Tüm Build Çıktılarının Silinmesi ve Temiz Ortamda `pnpm lint`

```text
Deleted: packages/ui/dist exists: false
Deleted: packages/contracts/dist exists: false
Deleted: packages/mocks/dist exists: false
Deleted: apps/admin/dist exists: false
Deleted: apps/storefront/.next exists: false
Deleted: packages/ui/storybook-static exists: false

> tezgah@0.1.0 lint C:\Users\beyaz\Desktop\Projects\tezgah
> eslint . --max-warnings 0
```

### 8.2 Temiz Ortamda `pnpm typecheck --force` (`dist` olmadan)

```text
> tezgah@0.1.0 typecheck C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run typecheck "--force"

   • turbo 2.11.13
   • Packages in scope: @tezgah/admin, @tezgah/contracts, @tezgah/mocks, @tezgah/storefront, @tezgah/ui
   • Running typecheck in 5 packages
   • Remote caching disabled
   • Force Mode: cache bypass, force executing 5 tasks

@tezgah/ui:typecheck: cache bypass, force executing 826c1603fb93e1d6
@tezgah/mocks:typecheck: cache bypass, force executing dcdfbd00d157d1bb
@tezgah/admin:typecheck: cache bypass, force executing 52c40e38c26d7524
@tezgah/contracts:typecheck: cache bypass, force executing d11ab306599bfdd0
@tezgah/storefront:typecheck: cache bypass, force executing d8f0dc001c794c4c
@tezgah/admin:typecheck: > @tezgah/admin@0.1.0 typecheck C:\Users\beyaz\Desktop\Projects\tezgah\apps\admin
@tezgah/admin:typecheck: > tsc --noEmit
@tezgah/mocks:typecheck: > @tezgah/mocks@0.1.0 typecheck C:\Users\beyaz\Desktop\Projects\tezgah\packages\mocks
@tezgah/mocks:typecheck: > tsc --noEmit
@tezgah/ui:typecheck: > @tezgah/ui@0.1.0 typecheck C:\Users\beyaz\Desktop\Projects\tezgah\packages\ui
@tezgah/ui:typecheck: > tsc --noEmit
@tezgah/contracts:typecheck: > @tezgah/contracts@0.1.0 typecheck C:\Users\beyaz\Desktop\Projects\tezgah\packages\contracts
@tezgah/contracts:typecheck: > tsc --noEmit
@tezgah/storefront:typecheck: > @tezgah/storefront@0.1.0 typecheck C:\Users\beyaz\Desktop\Projects\tezgah\apps\storefront
@tezgah/storefront:typecheck: > tsc --noEmit

 Tasks:    5 successful, 5 total
Cached:    0 cached, 5 total
  Time:    10.228s
```

### 8.3 Temiz Ortamda `pnpm test --force` (`dist` olmadan)

```text
> tezgah@0.1.0 test C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run test "--force"

   • turbo 2.11.13
   • Packages in scope: @tezgah/admin, @tezgah/contracts, @tezgah/mocks, @tezgah/storefront, @tezgah/ui
   • Running test in 5 packages
   • Remote caching disabled

@tezgah/admin:test:  ✓ src/App.test.ts (1 test) 15ms
@tezgah/contracts:test:  ✓ src/index.test.ts (2 tests) 17ms
@tezgah/storefront:test:  ✓ src/page.test.ts (1 test) 24ms
@tezgah/mocks:test:  ✓ src/index.test.ts (1 test) 8ms
@tezgah/ui:test:  Test Files  41 passed (41)
@tezgah/ui:test:       Tests  44 passed (44)
@tezgah/ui:test:    Duration  22.10s

 Tasks:    5 successful, 5 total
Cached:    0 cached, 5 total
  Time:    25.274s
```

### 8.4 Temiz Ortamda `pnpm build --force`

```text
> tezgah@0.1.0 build C:\Users\beyaz\Desktop\Projects\tezgah
> turbo run build build-storybook "--force"

@tezgah/contracts:build: > tsc --noEmit
@tezgah/mocks:build: > tsc --noEmit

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
@tezgah/ui:build: dist/index.css                                        44.39 kB │ gzip:  8.68 kB
@tezgah/ui:build: dist/index.js                                        297.27 kB │ gzip: 74.37 kB
@tezgah/ui:build: ✓ built in 329ms

@tezgah/admin:build: vite v8.4.0 building client environment for production...
@tezgah/admin:build: dist/index.html                  0.49 kB │ gzip:  0.30 kB
@tezgah/admin:build: dist/assets/index-CA4vnbjx.js  192.21 kB │ gzip: 60.41 kB
@tezgah/admin:build: ✓ built in 248ms

@tezgah/storefront:build: ▲ Next.js 16.4.6 (Turbopack)
@tezgah/storefront:build: ✓ Compiled successfully in 2.6s
@tezgah/storefront:build: Route (app)
@tezgah/storefront:build: ┌ ○ /
@tezgah/storefront:build: └ ○ /_not-found

@tezgah/ui:build-storybook: T  Building storybook v10.6.9
@tezgah/ui:build-storybook: —  Storybook build completed successfully

 Tasks:    6 successful, 6 total
Cached:    0 cached, 6 total
  Time:    18.308s
```

### 8.5 `pnpm test:storybook`

```text
> tezgah@0.1.0 test:storybook C:\Users\beyaz\Desktop\Projects\tezgah
> pnpm --filter @tezgah/ui test:storybook

=== Storybook 10 Play Interaction & Axe A11y Runner (54 stories) ===
  ✓ PASS Components/Core/Avatar / Default [play + axe 0 violations]
  ✓ PASS Components/Core/Badge / Order Paid [play + axe 0 violations]
  ✓ PASS Components/Core/Button / Primary [play + axe 0 violations]
  ✓ PASS Components/Core/Divider / Default [play + axe 0 violations]
  ✓ PASS Components/Core/IconButton / Default [play + axe 0 violations]
  ✓ PASS Components/Core/Kbd / Default [play + axe 0 violations]
  ✓ PASS Components/Core/Link / Default [play + axe 0 violations]
  ✓ PASS Components/Core/Skeleton / Default [play + axe 0 violations]
  ✓ PASS Components/Core/Spinner / Default [play + axe 0 violations]
  ✓ PASS Components/Data/BarChartCard / Default [play + axe 0 violations]
  ✓ PASS Components/Data/DataTable / Default [play + axe 0 violations]
  ✓ PASS Components/Data/DescriptionList / Default [play + axe 0 violations]
  ✓ PASS Components/Data/LineChartCard / Default [play + axe 0 violations]
  ✓ PASS Components/Data/StatCard / Default [play + axe 0 violations]
  ✓ PASS Components/Data/Timeline / Default [play + axe 0 violations]
  ✓ PASS Components/Feedback/Banner / Default [play + axe 0 violations]
  ✓ PASS Components/Feedback/EmptyState / Default [play + axe 0 violations]
  ✓ PASS Components/Feedback/ErrorState / Default [play + axe 0 violations]
  ✓ PASS Components/Feedback/ProgressBar / Default [play + axe 0 violations]
  ✓ PASS Components/Feedback/Toast / Default [play + axe 0 violations]
  ✓ PASS Components/Form/Checkbox / Default [play + axe 0 violations]
  ✓ PASS Components/Form/Combobox / Default [play + axe 0 violations]
  ✓ PASS Components/Form/DatePicker / Default [play + axe 0 violations]
  ✓ PASS Components/Form/FileUpload / Default [play + axe 0 violations]
  ✓ PASS Components/Form/FormField / With Error [play + axe 0 violations]
  ✓ PASS Components/Form/NumberField / Default [play + axe 0 violations]
  ✓ PASS Components/Form/RadioGroup / Default [play + axe 0 violations]
  ✓ PASS Components/Form/Select / Default [play + axe 0 violations]
  ✓ PASS Components/Form/Switch / Default [play + axe 0 violations]
  ✓ PASS Components/Form/TextField / Default [play + axe 0 violations]
  ✓ PASS Components/Form/Textarea / Default [play + axe 0 violations]
  ✓ PASS Components/Navigation/Breadcrumbs / Default [play + axe 0 violations]
  ✓ PASS Components/Navigation/Pagination / Default [play + axe 0 violations]
  ✓ PASS Components/Navigation/SideNav / Default [play + axe 0 violations]
  ✓ PASS Components/Navigation/Tabs / Default [play + axe 0 violations]
  ✓ PASS Components/Navigation/TopBar / Default [play + axe 0 violations]
  ✓ PASS Components/Overlay/CommandPalette / Default [play + axe 0 violations]
  ✓ PASS Components/Overlay/ConfirmDialog / Default [play + axe 0 violations]
  ✓ PASS Components/Overlay/Dialog / Default [play + axe 0 violations]
  ✓ PASS Components/Overlay/Drawer / Default [play + axe 0 violations]
  ✓ PASS Components/Overlay/DropdownMenu / Default [play + axe 0 violations]
  ✓ PASS Components/Overlay/Popover / Default [play + axe 0 violations]
  ✓ PASS Components/Overlay/Tooltip / Default [play + axe 0 violations]
  ✓ PASS Components/Page/Card / Default [play + axe 0 violations]
  ✓ PASS Components/Page/PageHeader / Default [play + axe 0 violations]
  ✓ PASS Components/Page/Section / Default [play + axe 0 violations]
  ✓ PASS Foundations/Design Tokens / Colors And Contrast [play + axe 0 violations]
  ✓ PASS Foundations/Design Tokens / Typography Spacing And Tokens [play + axe 0 violations]
  ✓ PASS Patterns/Enterprise Page Patterns / Form Page Pattern [play + axe 0 violations]
  ✓ PASS Patterns/Enterprise Page Patterns / List Page Pattern [play + axe 0 violations]
  ✓ PASS Patterns/Enterprise Page Patterns / Detail Page Pattern [play + axe 0 violations]
  ✓ PASS Patterns/Enterprise Page Patterns / Empty And Error Pattern [play + axe 0 violations]
  ✓ PASS Preview/Visual Approval Compositions / Admin Dashboard Preview [play + axe 0 violations]
  ✓ PASS Preview/Visual Approval Compositions / Storefront Catalog Preview [play + axe 0 violations]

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

## 11. Bilinen sorunlar ve sınırlamalar

- Bilinen açık bir sorun veya sınırlama kalmamıştır. `lint`, `typecheck` ve `test` adımları artık hiçbir paket derlenmeden (`dist` klasörleri yokken) doğrudan kaynak kod üzerinden çalışmaktadır.

## 14. Nasıl doğrularım

Kendi bilgisayarınızda (Windows, Git Bash) aşağıdaki tek komutla tüm derleme çıktılarını silip CI sırasıyla doğrulayabilirsiniz:

```bash
rm -rf packages/*/dist apps/*/dist apps/storefront/.next packages/ui/storybook-static && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:storybook
```

## 17. Commit listesi

```text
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
