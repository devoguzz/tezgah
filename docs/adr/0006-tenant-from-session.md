# ADR 0006 · Kiracı ve Rol Bilgisinin İstemci Başlığı Yerine Oturumdan (Session Cookie) Çıkarılması

- **Durum**: Kabul Edildi
- **Tarih**: 2026-11-28
- **İlgili Paketler**: `@tezgah/contracts`, `@tezgah/mocks`, `@tezgah/admin`

## Bağlam

İlk aşamada (Prompt 02) Admin API uç noktaları (`/api/admin/...`) hangi kiracı adına işlem yapıldığını istemcinin gönderdiği `X-Tenant-Id` ve `X-Actor-Role` HTTP başlıklarından okuyordu. Ancak çok kiracılı (multi-tenant) bir SaaS uygulamasında **istemciden gelen kiracı veya rol başlığına güvenmek kritik bir güvenlik açığıdır (Broken Access Control / IDOR)**:

1. Tarayıcı geliştirici araçlarını (DevTools) açan herhangi bir kullanıcı `X-Tenant-Id` başlığına başka bir mağazanın kimliğini veya `X-Actor-Role: owner` değerini yazarak yetkisiz veri okuyabilir ya da fiyat/iade değişikliği yapabilir.
2. Gerçek bir backend mimarisinde kimlik doğrulama (`POST /api/auth/login`) sonrasında sunucu imzalı veya sunucu tarafında saklanan bir oturum çerezi (`HttpOnly` session cookie: `tezgah_session=<sessionId>`) üretir ve her istekte kullanıcının kimliğini, aktif kiracısını (`activeTenantId`) ve o kiracıdaki rolünü (`role`) yalnızca sunucu tarafındaki üyelik (`Membership`) tablosundan çözer.

## Karar

1. **`X-Tenant-Id` ve `X-Actor-Role` Başlıklarının Kaldırılması**:
   `/api/admin/*` handler'ları artık istemciden `X-Tenant-Id` veya `X-Actor-Role` başlığı kabul etmez.
2. **Oturum Çerezi (`tezgah_session`) ve Üyelik Çözümlemesi**:
   - `POST /api/auth/login`: E-posta ve şifreyi doğrular, sunucu belleğinde bir oturum (`SessionRecord`) oluşturur ve `Set-Cookie: tezgah_session=<token>; Path=/; SameSite=Lax` çerezini döner.
   - `GET /api/auth/session`: Çerezdeki oturumu okur; kullanıcının bilgilerini, aktif kiracısını (`activeTenant`), aktif üyelik rolünü (`role`) ve üyesi olduğu tüm kiracıların listesini (`memberships`) döner. Oturum yoksa veya geçersizse `401 Unauthorized` Problem Details döner.
   - `POST /api/auth/switch-tenant`: Yalnızca kullanıcının `memberships` tablosunda gerçekten üyesi olduğu bir `tenantId`'ye geçiş yapılmasına izin verir. Kullanıcı üyesi olmadığı bir kiracıya geçmeye çalışırsa `403 Forbidden` döner.
   - `POST /api/auth/logout`: Sunucu oturumunu siler ve çerezi sıfırlar.

## Değerlendirilen Alternatifler

- **İstemcinin `X-Tenant-Id` göndermeye devam etmesi ve sunucunun üyeliği kontrol etmesi**: İstemciyi gereksiz yere kiracı başlığı taşımaya zorladığı ve rol bilgisinin yine oturumdan okunmasını gerektirdiği için reddedildi.

## Sonuçlar

- İstemci hiçbir `/api/admin/*` isteğinde `X-Tenant-Id` göndermez; tüm yetki ve kiracı izolasyonu oturumdaki aktif `Membership` kaydından türetilir.
- OpenAPI 3.1 şeması (`docs/api/openapi.json`) `cookieAuth` (`tezgah_session`) güvenlik şemasıyla güncellenmiştir.
