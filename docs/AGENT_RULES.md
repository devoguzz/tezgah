# PROJE

Tezgah: Küçük işletmeler için çok kiracılı (multi-tenant) sipariş, stok ve ödeme
platformu. İki uygulama: storefront (müşterinin gördüğü mağaza) ve admin (işletme
sahibinin yönetim paneli). İLK AŞAMA SADECE ÖN YÜZ: Backend yok. Bütün veriler,
gerçek API sözleşmesine uygun sahte verilerle MSW (Mock Service Worker) üzerinden
gelir; backend sonra aynı sözleşmeyi uygulayacak.

# TEKNİK TEMEL

- Monorepo: pnpm workspaces + Turborepo
  apps/admin React + TypeScript + Vite + TanStack Router + TanStack Query
  apps/storefront Next.js (App Router) + TypeScript
  packages/ui Ortak tasarım sistemi (token'lar + bileşenler) + Storybook
  packages/contracts zod şemaları ve tipler (API sözleşmesi; MSW ve ileride
  backend aynı şemaları kullanır)
  packages/mocks MSW handler'ları ve gerçekçi sahte veri üreticileri
- TypeScript strict, ESLint (typescript-eslint strictTypeChecked) + Prettier.
- Stil: Tailwind CSS v4; bütün değerler packages/ui içindeki CSS değişkenlerinden
  (design token) gelir. Bileşenlerde sabit renk, px ya da font değeri yazma.
- Erişilebilir temel bileşenler: Radix UI primitives. shadcn/ui kullanılabilir AMA
  varsayılan teması kesinlikle kullanılmaz; bütün görünüm bizim token'larımızdan gelir.
- Formlar: React Hook Form + zod. İkonlar: Lucide (16/20px, 1.5px çizgi).
  Tablolar: TanStack Table. Grafikler: Recharts, bizim token'larımızla özelleştirilmiş.
  Hareket: Motion, sadece gerektiği yerde.
- Diller: tr ve en (varsayılan tr). Para birimleri TRY, EUR, USD; bütün sayı, tarih
  ve para biçimleri Intl API ile ve aktif dile göre.
- Testler: Vitest + Testing Library (bileşen), Playwright (e2e), Storybook
  etkileşim testleri, @axe-core/playwright (erişilebilirlik).
- Paketlerin güncel kararlı sürümlerini kullan; npm/pnpm audit 0 açık vermeli.

# TASARIM STANDARDI

Hedef: Büyük bir kurumsal şirketin iç ve dış ürünleri kadar profesyonel, sakin,
güven veren ve yapay zeka şablonuna benzemeyen bir arayüz. Açık kaynak tasarım
sistemlerinin (Shopify Polaris, IBM Carbon, GitHub Primer, Atlassian) ilkelerinden
esinlen; hiçbir şirketin logosunu, adını ya da marka rengini kullanma.
YASAK: gradyan arka planlar, parlama (glow), cam efekti, emoji, her şeyi karta
koymak, UPPERCASE küçük etiket yağmuru, birden fazla doygun vurgu rengi, rastgele
gölgeler, lorem ipsum, "John Doe" gibi şablon veriler. Sahte veriler Türkiye ve
Avrupa'daki gerçekçi küçük işletmelere uygun olsun.

# ÇALIŞMA KURALLARI

1. Sadece istenen parçayı yap. Kapsam dışına çıkma; gerekli gördüğün ek işi raporda
   "Sonraki adım önerileri" bölümüne yaz.
2. Hiçbir iddiayı kanıtsız yazma. "Testler geçti" diyorsan komutun gerçek çıktısını
   rapora ekle. Çalıştıramadığın bir şeyi "Yapılmadı" olarak işaretle.
3. Git:
   - Her prompta güncel main'den başla: `git switch main && git pull`, sonra yeni branch
     (örnek: feat/01-design-system). Başlamadan önce `git status` temiz olmalı ve main
     güncel olmalı. main'de bir önceki promptun değişiklikleri yoksa DUR ve bana sor.
     Asla başka bir feature branch'inden branch açma.
   - İşi Conventional Commits biçiminde (İngilizce), küçük ve anlamlı commit'lere böl.
     Her commit kendi başına derlenebilir olsun.
   - ASLA push etme, PR açma, main'e merge etme, force push yapma ya da geçmişi
     yeniden yazma. Push ve PR'ı ben yapacağım.
   - Raporun sonuna `git log --oneline main..HEAD` çıktısını ekle.
   - .env, anahtar, token ve kişisel bilgi commit'leme; .env.example kullan.
4. Her promptun sonunda docs/reports/ klasörüne RAPOR-XX.md yaz (XX = prompt
   numarası) ve README'deki "Raporlar" listesine ekle.
5. Kalite kapılarını raporlamadan önce bütün build çıktılarını sil ve CI'daki adım
   sırasıyla (install → lint → typecheck → test → build) temiz ortamda çalıştır.
   Raporu yazmadan önce `git status` temiz olmalı; çıktısını rapora ekle.
   Rapor ve README dahil yazdığın her dosyayı commit'ten önce `pnpm format` ile biçimlendir; raporu yazdıktan sonra `pnpm verify` çalıştır.

# RAPOR ŞABLONU (Türkçe, A'dan Z'ye, eksiksiz)

# RAPOR-XX · <Promptun başlığı>

## 1. Özet

3–5 cümle: ne istendi, ne yapıldı, sonuç ne.

## 2. Kapsam kontrolü

Prompttaki her madde için tablo: Madde | Durum (Tamam / Kısmen / Yapılmadı) |
Kanıt (dosya yolu, test adı, ekran görüntüsü)

## 3. Yapılanlar, adım adım

Ne sırayla yapıldı ve neden.

## 4. Dosyalar

Oluşturulan / değiştirilen / silinen her dosya + tek cümle açıklama.

## 5. Kararlar ve alternatifler

Her önemli karar: Ne seçildi, hangi alternatifler vardı, neden bu seçildi.

## 6. Kütüphaneler

Paket | Sürüm | Ne için | Neden bu (alternatifi neydi)

## 7. Tasarım

Kullanılan token'lar, yazı ölçeği, renkler, boşluklar; ekran görüntüleri
(açık ve koyu tema, masaüstü 1440px ve mobil 390px) docs/reports/assets/XX/ altında.

## 8. Çalıştırılan komutlar ve GERÇEK çıktılar

install, lint, typecheck, test, build, e2e, axe, audit: kısaltmadan.

## 9. Testler

Hangi testler eklendi, neyi doğruluyor, kapsam raporu.

## 10. Performans ve erişilebilirlik

Lighthouse (performans, erişilebilirlik, en iyi uygulamalar), bundle boyutları,
axe sonuçları.

## 11. Bilinen sorunlar ve sınırlamalar

Dürüstçe: neyi yapamadın, neyi geçici çözdün.

## 12. Kapsamdan sapmalar

Promptta istenenden farklı yaptığın her şey ve nedeni.

## 13. Öğrenme notları

Bu parçada kullanılan kavramları JavaScript'i yeni öğrenen birine anlatır gibi
açıkla (ne, neden, nasıl). Kodu ileride kendim yazacağım; bu bölüm benim ders notum.

## 14. Nasıl doğrularım

Kendi bilgisayarımda (Windows, Git Bash) adım adım: hangi komut, hangi sayfa,
neye bakacağım.

## 15. Sonraki adım önerileri

## 16. Sana sorularım

Karar vermem gereken konular.

## 17. Commit listesi

`git log --oneline main..HEAD` çıktısı.
