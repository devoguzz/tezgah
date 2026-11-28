# ADR 0001 · Parasal Tutarların Tamsayı Küçük Birimde (Kuruş / Cent) Tutulması

- **Durum**: Kabul Edildi
- **Tarih**: 2026-11-28
- **İlgili Paketler**: `@tezgah/contracts` (`packages/contracts/src/money.ts`), `@tezgah/mocks`

## Bağlam

Tezgah çok kiracılı bir e-ticaret, sipariş ve tahsilat platformudur. Sistemde ürün fiyatları, sepet ara toplamları, KDV (%1, %7, %10, %19, %20), indirimler, kargo ücretleri ve kısmi iadeler (`TRY`, `EUR`, `USD`) hesaplanmaktadır.

JavaScript ve TypeScript'te standart `number` tipi **IEEE 754 çift duyarlıklı kayan noktalı (64-bit floating-point)** sayı biçimini kullanır. İkilik (binary) tabanda `0.1` ve `0.2` gibi ondalık kesirler tam olarak temsil edilemediği için:

```js
0.1 + 0.2 === 0.30000000000000004;
19.99 * 3 === 59.97000000000001;
```

gibi yuvarlama sapmaları oluşur. Binlerce sipariş satırı, KDV ve iade toplandığında bu sapmalar kuruş/cent farklarına, muhasebe mutabakat hatalarına ve ödeme ağ geçidi (iyzico, Stripe) redlerine yol açar.

## Karar

1. **Tamsayı Küçük Birim (`MoneySchema`)**:
   Hiçbir API isteğinde, cevabında veya veritabanı modelinde parasal tutar için kayan noktalı (`float`) sayı kullanılmaz. Tüm tutarlar ilgili para biriminin en küçük tamsayı biriminde (**kuruş / cent**) ve açık para birimi koduyla taşınır:
   ```ts
   { amount: 68000, currency: 'TRY' } // ₺680,00
   { amount: 2250,  currency: 'EUR' } // €22.50
   ```
2. **Saf Yardımcı Fonksiyonlar**:
   Toplama (`addMoney`), çıkarma (`subtractMoney`), adetle çarpma (`multiplyMoney`), yüzde/KDV hesaplama (`percentageMoney`, `applyVatMoney`, `applyDiscountMoney`) işlemleri yalnızca `packages/contracts/src/money.ts` içindeki saf fonksiyonlarla yapılır.
3. **Para Birimi Güvenliği**:
   Farklı para birimlerinin (`TRY` ile `EUR`) doğrudan toplanması veya çıkarılması `CurrencyMismatchError` fırlatarak çalışma zamanında engellenir.

## Değerlendirilen Alternatifler

- **Kayan noktalı sayı (`number` float)**: İkilik taban temsil hataları nedeniyle reddedildi.
- **Ondalık metin (`"680.00"`)**: Ağ üzerinde güvenli olsa da her aritmetik işlemde `BigDecimal` kütüphanesi gerektirdiği ve JSON şemasında sayısal aralık doğrulamasını zorlaştırdığı için reddedildi.

## Sonuçlar

- Zod şeması (`z.number().int()`) ondalıklı bir değer gönderildiğinde (`790.55`) isteği `422 Unprocessable Entity` ile anında reddeder.
- Ön yüz (`@tezgah/ui`) tutarı gösterirken yalnızca en son adımda `amount / 100` değerini `Intl.NumberFormat` ile biçimlendirir.
