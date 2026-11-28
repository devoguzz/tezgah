# ADR 0002 · İmleç Tabanlı (Cursor-Based) Sayfalama

- **Durum**: Kabul Edildi
- **Tarih**: 2026-11-28
- **İlgili Paketler**: `@tezgah/contracts` (`packages/contracts/src/pagination.ts`), `@tezgah/mocks`

## Bağlam

Tezgah yönetim panelinde ve vitrinde sipariş, ürün, stok, müşteri ve denetim kaydı (audit log) listeleri canlı olarak güncellenir. Klasik sayfa numarası tabanlı (`?page=2&pageSize=20` / SQL `OFFSET 20 LIMIT 20`) sayfalamada iki temel sorun vardır:

1. **Kayıt Atlanması veya Tekrarlanması (Page Drift)**: İşletme sahibi 1. sayfayı incelerken yeni bir sipariş düştüğünde listedeki tüm kayıtlar bir sıra aşağı kayar. Kullanıcı 2. sayfaya geçtiğinde, 1. sayfanın sonundaki siparişi ikinci kez görür; bir kayıt ise sayfa sınırında kaybolabilir.
2. **Performans**: Yüksek `OFFSET` değerlerinde veritabanı atlanacak tüm satırları taramak zorundadır (`O(offset + limit)`).

## Karar

Tüm liste uç noktalarında **İmleç Tabanlı Sayfalama (Cursor-Based Pagination)** kullanılır:

- **Sorgu Şeması (`CursorPaginationQuerySchema`)**: `{ cursor?: string, limit: number (1..100, varsayılan 20), sortBy?: string, sortDir: 'asc' | 'desc', search?: string, status?: string }`.
- **Cevap Şeması (`CursorPage<T>`)**: `{ items: T[], nextCursor: string | null, hasMore: boolean }`.
- İmleç (`cursor`), bir önceki sayfanın son kaydının sıralanabilir kimliğidir (ULID). Sonraki sayfa tam olarak bu kayıttan sonraki öğeden başlar.

## Değerlendirilen Alternatifler

- **Offset / Sayfa Numarası (`page` & `limit`)**: Canlı sipariş akışında kayıt tekrarı/kaybı yarattığı için reddedildi.

## Sonuçlar

- Araya yeni sipariş eklense bile imleç belirli bir kayda işaret ettiği için hiçbir kayıt atlanmaz veya iki kez listelenmez.
- İleride PostgreSQL tabanlı backend kurulduğunda `WHERE id < :cursor ORDER BY id DESC LIMIT :limit` sorgusuyla indeks üzerinden `O(1)` erişim sağlanır.
