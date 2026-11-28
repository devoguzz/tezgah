# ADR 0005 · Sipariş Durum Makinesi (Order State Machine)

- **Durum**: Kabul Edildi
- **Tarih**: 2026-11-28
- **İlgili Paketler**: `@tezgah/contracts` (`packages/contracts/src/domain.ts`), `@tezgah/mocks`

## Bağlam

Sipariş yaşam döngüsü ödeme, stok düşümü, kargo etiketi oluşturma ve para iadesi süreçlerini doğrudan tetikler. Eğer sipariş durumu serbest bir metin veya kontrolsüz bir `enum` alanı olarak güncellenirse, henüz ödenmemiş (`pending`) bir siparişin doğrudan teslim edildi (`delivered`) olarak işaretlenmesi veya iptal edilmiş (`cancelled`) bir siparişin kargoya verilmesi (`shipped`) gibi veri bütünlüğünü bozan geçişler yaşanır.

## Karar

Sipariş durumları 7 durumlu deterministik bir sonlu durum makinesi (Finite State Machine) olarak modellenmiştir:

| Mevcut Durum (`from`) | İzin Verilen Hedef Durumlar (`to`)   | Açıklama                                                    |
| :-------------------- | :----------------------------------- | :---------------------------------------------------------- |
| `pending`             | `paid`, `cancelled`                  | Ödeme alınabilir veya sipariş iptal edilebilir.             |
| `paid`                | `fulfilled`, `cancelled`, `refunded` | Hazırlanabilir, kargolanmadan iptal veya iade edilebilir.   |
| `fulfilled`           | `shipped`                            | Paketlenen sipariş kargo firmasına teslim edilir.           |
| `shipped`             | `delivered`                          | Kargo alıcıya teslim edilir.                                |
| `delivered`           | `refunded`                           | Teslim sonrası cayma veya hasar nedeniyle iade yapılabilir. |
| `cancelled`           | _(Yok — Uç durum)_                   | İptal edilen sipariş başka duruma geçemez.                  |
| `refunded`            | _(Yok — Uç durum)_                   | İadesi tamamlanan sipariş başka duruma geçemez.             |

Geçiş kontrolü `canTransition(from, to)` ve `assertOrderTransition(from, to)` fonksiyonlarıyla tek merkezden yapılır.

## Değerlendirilen Alternatifler

- **Durum kontrolünü yalnızca arayüzde (UI) buton gizleyerek yapmak**: API düzeyinde hatalı istekleri engellemediği için reddedildi.

## Sonuçlar

- Hem arayüzdeki durum geçiş düğmeleri hem MSW handler'ları hem de ilerideki backend aynı `canTransition(from, to)` fonksiyonunu kullanır.
- İzin verilmeyen bir geçiş denendiğinde API `409 Conflict` ve RFC 9457 Problem Details döner.
