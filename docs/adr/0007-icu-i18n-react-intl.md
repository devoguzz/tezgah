# ADR 0007 · Çok Dillilik (i18n) İçin ICU MessageFormat ve `react-intl` Seçimi

- **Durum**: Kabul Edildi
- **Tarih**: 2026-11-28
- **İlgili Paketler**: `@tezgah/admin`

## Bağlam

Tezgah yönetim paneli Türkçe (`tr`, varsayılan) ve İngilizce (`en`) dillerini desteklemektedir. Arayüzde basit anahtar-değer çevirilerinin ötesinde:

- Çoğul kuralları (`{count, plural, one {# sipariş seçildi} other {# sipariş seçildi}}` vs `{count, plural, one {# order selected} other {# orders selected}}`),
- Parametreli durum geçiş özetleri (`{processed} sipariş güncellendi, {skipped} sipariş durum makinesi kuralı nedeniyle atlandı`),
- Tarih ve sayı biçimlendirmeleri
  gerekmektedir.

## Karar

FormatJS ekosisteminin standart **ICU MessageFormat** motorunu kullanan **`react-intl`** kütüphanesi seçilmiştir:

1. Tüm mesajlar `apps/admin/src/i18n/messages/tr.ts` ve `apps/admin/src/i18n/messages/en.ts` altında tip güvenli bir sözlük (`MessageKey`) olarak tutulur; bir dilde eksik anahtar bırakılması TypeScript derleme hatası üretir.
2. Çoğul, seçim (`select`) ve değişken yerleştirme ifadeleri standart ICU MessageFormat sözdizimiyle yazılır.
3. Aktif dil tercihi `localStorage` (`tezgah:admin:locale`) üzerinde saklanır ve oturum açıldığında kiracının varsayılan diliyle senkronize edilebilir.

## Değerlendirilen Alternatifler

- **`i18next` + `react-i18next`**: Standart kurulumda kendi özel çoğul soneklerini (`key_one`, `key_other`) kullanır; tam ICU MessageFormat için ek `i18next-icu` eklentisi gerektirir.
- **Kendi basit `t(key)` fonksiyonumuzu yazmak**: ICU çoğul (`plural`) ve seçim (`select`) kurallarını desteklemediği için reddedildi.

## Sonuçlar

- Arayüz bileşenlerinde hiçbir sabit Türkçe veya İngilizce metin kalmamıştır.
- Hem `IntlProvider` / `useIntl()` kancaları hem de tarayıcı yerel `Intl` API'si birbiriyle tam uyumlu çalışır.
