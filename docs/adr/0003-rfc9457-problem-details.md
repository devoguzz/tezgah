# ADR 0003 · RFC 9457 Problem Details Hata Biçimi

- **Durum**: Kabul Edildi
- **Tarih**: 2026-11-28
- **İlgili Paketler**: `@tezgah/contracts` (`packages/contracts/src/problem.ts`), `@tezgah/mocks`

## Bağlam

Ön yüz uygulamaları (`apps/admin` ve `apps/storefront`) bir API isteği başarısız olduğunda (`400`, `401`, `403`, `404`, `409`, `422`, `500`) hatayı hem kullanıcıya anlamlı bir mesajla (`Banner`, `ErrorState`, `Toast`) göstermek hem de form alanlarının (`FormField`) altına alan bazlı doğrulama hatalarını yerleştirmek zorundadır. Rastgele `{ error: "..." }` veya `{ msg: "..." }` yapıları istemci tarafında tip güvenliğini bozar.

## Karar

Tüm HTTP `4xx` ve `5xx` yanıtları **RFC 9457 Problem Details for HTTP APIs** (`Content-Type: application/problem+json`) standardına ve `ProblemDetailsSchema` şemasına uyar:

```json
{
  "type": "https://tezgah.app/problems/validation-error",
  "title": "Validation Failed",
  "status": 422,
  "detail": "One or more request fields failed schema validation.",
  "instance": "/api/admin/products/prd_.../variants/var_.../price",
  "errors": [
    {
      "field": "price.amount",
      "message": "Monetary amount must be an integer in minor units (kuruş/cents)",
      "code": "invalid_type"
    }
  ]
}
```

## Değerlendirilen Alternatifler

- **Özel `{ success: false, message: string }` zarfı**: Endüstri standardı olmaması ve OpenAPI 3.1 araçlarıyla doğrudan entegre olmaması nedeniyle reddedildi.

## Sonuçlar

- Zod doğrulama hataları `zodIssuesToProblemDetails()` yardımcısıyla otomatik olarak `422` Problem Details nesnesine ve `errors` dizisine dönüştürülür.
- React Hook Form entegrasyonunda `errors[].field` yolu doğrudan ilgili form alanına eşlenir.
