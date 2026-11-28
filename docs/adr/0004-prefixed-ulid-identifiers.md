# ADR 0004 · Önekli ve Markalı (Branded) ULID Kimlikler

- **Durum**: Kabul Edildi
- **Tarih**: 2026-11-28
- **İlgili Paketler**: `@tezgah/contracts` (`packages/contracts/src/ids.ts`)

## Bağlam

Dağıtık ve çok kiracılı bir sistemde düz otomatik artan sayılar (`1, 2, 3`) kiracıların sipariş hacmini tahmin edilebilir kılar ve URL üzerinden ardışık tarama (enumeration) riskini artırır. Standart UUID v4 (`550e8400-e29b-41d4-a716-446655440000`) ise:

1. Hangi varlığa ait olduğunu (ürün mü, sipariş mi, müşteri mi?) ilk bakışta belli etmez.
2. Tamamen rastgele olduğu için oluşturulma zamanına göre sıralanamaz.
3. TypeScript'te tüm kimlikler düz `string` olduğunda `getOrder(customerId)` gibi yanlış argüman geçişleri derleme zamanında yakalanamaz.

## Karar

1. **Varlık Öneki + ULID**:
   Tüm birincil anahtarlar 3 harfli varlık öneki ve 26 karakterli Crockford Base32 **ULID** (Universally Unique Lexicographically Sortable Identifier) birleşiminden oluşur:
   - `ten_` (Tenant), `usr_` (User), `prd_` (Product), `var_` (Variant), `ord_` (Order), `cus_` (Customer), `pay_` (Payment), `ref_` (Refund), `shp_` (Shipment), `evt_` (AuditEvent).
2. **Zod `.brand()` ile Nominal Tip Güvenliği**:
   Her kimlik şeması kendi markasıyla (`z.string().regex(...).brand<'ord_id'>()`) damgalanır. Böylece `ProductId` bekleyen bir fonksiyona `TenantId` veya düz `string` verilmesi TypeScript derleme hatası üretir.

## Değerlendirilen Alternatifler

- **Otomatik Artan Tamsayı (`SERIAL`)**: Güvenlik ve tahmin edilebilirlik nedeniyle reddedildi.
- **Öneksiz UUID v4**: Loglarda ve hata ayıklamada hangi tabloya ait olduğunun anlaşılamaması ve zamansal sıralama eksikliği nedeniyle reddedildi.

## Sonuçlar

- Yanlış türde kimlik kullanımı hem derleme zamanında (`tsc`) hem çalışma zamanında (`zod`) engellenir.
- ULID'nin ilk 10 karakteri milisaniye cinsinden zaman damgası içerdiği için kimlikler alfabetik sıralandığında aynı zamanda kronolojik sıralanmış olur (ADR 0002 imleç sayfalamayla tam uyumlu).
