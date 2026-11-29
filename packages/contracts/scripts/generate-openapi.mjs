import fs from 'node:fs';
import path from 'node:path';
import prettier from 'prettier';

const ROOT_DIR = path.resolve(import.meta.dirname, '../../..');
const CATALOG_PATH = path.resolve(import.meta.dirname, '../src/catalog.ts');
const OPENAPI_OUT_PATH = path.resolve(ROOT_DIR, 'docs/api/openapi.json');
const README_OUT_PATH = path.resolve(ROOT_DIR, 'docs/api/README.md');
const CHECK_MODE = process.argv.includes('--check');

async function loadOpenApiDocument() {
  const catalogSource = fs.readFileSync(CATALOG_PATH, 'utf8');
  const entryRegex =
    /(\w+):\s*\{\s*id:\s*'(\w+)',\s*group:\s*'(auth|admin|storefront)',\s*method:\s*'(GET|POST|PATCH|PUT|DELETE)',\s*path:\s*'([^']+)',\s*summary:\s*'([^']+)',\s*requiresIdempotencyKey:\s*(true|false),(?:\s*requiresSessionCookie:\s*(true|false),)?[\s\S]*?responseStatus:\s*(\d+),\s*errorStatuses:\s*\[([^\]]+)\]/g;

  const endpoints = [];
  let match;
  while ((match = entryRegex.exec(catalogSource)) !== null) {
    const [
      ,
      key,
      id,
      group,
      method,
      routePath,
      summary,
      requiresIdem,
      requiresSessionCookie,
      responseStatus,
      errorStatusesRaw,
    ] = match;
    endpoints.push({
      key,
      id,
      group,
      method,
      path: routePath,
      summary,
      requiresIdempotencyKey: requiresIdem === 'true',
      requiresSessionCookie: requiresSessionCookie === 'true',
      responseStatus: Number(responseStatus),
      errorStatuses: errorStatusesRaw
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => !Number.isNaN(n)),
    });
  }

  const paths = {};
  for (const ep of endpoints) {
    const openApiPath = ep.path.replace(/:([a-zA-Z0-9_]+)/g, '{$1}');
    if (!paths[openApiPath]) {
      paths[openApiPath] = {};
    }

    const parameters = [];
    for (const m of ep.path.matchAll(/:([a-zA-Z0-9_]+)/g)) {
      parameters.push({
        name: m[1],
        in: 'path',
        required: true,
        schema: { type: 'string' },
      });
    }
    if (ep.requiresIdempotencyKey) {
      parameters.push({
        name: 'Idempotency-Key',
        in: 'header',
        required: true,
        description: 'Unique client idempotency key to prevent duplicate write operations',
        schema: { type: 'string', minLength: 8, maxLength: 128 },
      });
    }

    const responses = {
      [String(ep.responseStatus)]: {
        description: ep.summary,
        content: {
          'application/json': {
            schema: { type: 'object' },
          },
        },
      },
    };

    for (const status of ep.errorStatuses) {
      responses[String(status)] = {
        description: `HTTP ${status} Problem Details (RFC 9457)`,
        content: {
          'application/problem+json': {
            schema: { $ref: '#/components/schemas/ProblemDetails' },
          },
        },
      };
    }

    const operation = {
      operationId: ep.id,
      tags: [ep.group],
      summary: ep.summary,
      parameters,
      responses,
      ...(ep.requiresSessionCookie ? { security: [{ cookieAuth: [] }] } : {}),
    };

    if (ep.method === 'POST' || ep.method === 'PATCH' || ep.method === 'PUT') {
      operation.requestBody = {
        required: true,
        content: {
          'application/json': {
            schema: { type: 'object' },
          },
        },
      };
    }

    paths[openApiPath][ep.method.toLowerCase()] = operation;
  }

  const doc = {
    openapi: '3.1.0',
    info: {
      title: 'Tezgah Multi-Tenant Commerce API',
      version: '0.3.0',
      description:
        'Single-source-of-truth OpenAPI 3.1 contract generated from @tezgah/contracts Zod catalog.',
    },
    servers: [{ url: 'https://api.tezgah.app', description: 'Production & MSW Contract Base' }],
    tags: [
      {
        name: 'auth',
        description: 'Session Cookie Authentication & Tenant Switching (/api/auth/...)',
      },
      { name: 'admin', description: 'Tenant Admin Operations API (/api/admin/...)' },
      { name: 'storefront', description: 'Customer Storefront API (/api/store/:tenantSlug/...)' },
    ],
    paths,
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'tezgah_session',
          description: 'Session token resolving active user and tenant membership on server',
        },
      },
      schemas: {
        Money: {
          type: 'object',
          required: ['amount', 'currency'],
          properties: {
            amount: {
              type: 'integer',
              description: 'Integer amount in minor units (kuruş / cents)',
            },
            currency: { type: 'string', enum: ['TRY', 'EUR', 'USD'] },
          },
        },
        ProblemDetails: {
          type: 'object',
          required: ['type', 'title', 'status', 'detail', 'instance'],
          properties: {
            type: { type: 'string' },
            title: { type: 'string' },
            status: { type: 'integer' },
            detail: { type: 'string' },
            instance: { type: 'string' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                required: ['field', 'message'],
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' },
                  code: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
  };

  return { doc, endpoints };
}

function buildApiReadme(endpoints) {
  const authEps = endpoints.filter((e) => e.group === 'auth');
  const adminEps = endpoints.filter((e) => e.group === 'admin');
  const storeEps = endpoints.filter((e) => e.group === 'storefront');

  const formatRow = (e) =>
    `| \`${e.id}\` | \`${e.method}\` | \`${e.path}\` | ${e.requiresSessionCookie ? '`tezgah_session` (Cookie)' : '—'} | ${e.requiresIdempotencyKey ? 'Zorunlu (`Idempotency-Key`)' : 'Hayır'} | \`${e.responseStatus}\` | ${e.errorStatuses.map((s) => `\`${s}\``).join(', ')} | ${e.summary} |`;

  return `# Tezgah API Sözleşmesi (OpenAPI 3.1)

Bu klasördeki \`openapi.json\` dosyası ve aşağıdaki uç nokta tabloları \`packages/contracts/src/catalog.ts\` içindeki tek kaynaklı (single source of truth) Zod API kataloğundan \`pnpm openapi:generate\` komutuyla otomatik üretilir. CI ve pre-push aşamalarında \`pnpm openapi:check\` ile belgenin güncel olduğu doğrulanır.

## 1. Kimlik Doğrulama ve Oturum Uç Noktaları (\`/api/auth/...\`)

| İşlem Kimliği (\`operationId\`) | Metot | Yol (\`path\`) | Oturum Çerezi | Idempotency-Key | Başarı | Hata Durumları (RFC 9457) | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${authEps.map(formatRow).join('\n')}

## 2. Admin Uç Noktaları (\`/api/admin/...\`)

| İşlem Kimliği (\`operationId\`) | Metot | Yol (\`path\`) | Oturum Çerezi | Idempotency-Key | Başarı | Hata Durumları (RFC 9457) | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${adminEps.map(formatRow).join('\n')}

## 3. Storefront Uç Noktaları (\`/api/store/:tenantSlug/...\`)

| İşlem Kimliği (\`operationId\`) | Metot | Yol (\`path\`) | Oturum Çerezi | Idempotency-Key | Başarı | Hata Durumları (RFC 9457) | Açıklama |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${storeEps.map(formatRow).join('\n')}

## 4. Ortak Sözleşme Kuralları

- **Para Birimi**: Tutarlar asla kayan noktalı (\`float\`) sayı olarak taşınmaz; \`{ amount: <tamsayı kuruş/cent>, currency: "TRY" | "EUR" | "USD" }\` biçimindedir.
- **Oturum Tabanlı Kiracı İzolasyonu (ADR 0006)**: İstemciden gelen \`X-Tenant-Id\` başlığına güvenilmez. Tüm \`/api/admin/*\` uç noktaları \`tezgah_session\` oturum çerezini okur ve aktif kiracı ile kullanıcı rolünü sunucu tarafındaki \`Membership\` kaydından çözer. Kiracı değiştirme yalnızca \`POST /api/auth/switch-tenant\` ile kullanıcının üyesi olduğu kiracılara yapılabilir.
- **İdempotensi (Idempotency)**: Sipariş oluşturma, durum geçişi, toplu durum geçişi, ödeme başlatma ve iade oluşturma uç noktalarında \`Idempotency-Key\` başlığı zorunludur.
- **Hata Biçimi**: Tüm \`4xx\` ve \`5xx\` yanıtları **RFC 9457 Problem Details** (\`application/problem+json\`) şemasına uyar.
`;
}

async function main() {
  const { doc, endpoints } = await loadOpenApiDocument();
  const prettierConfig = (await prettier.resolveConfig(ROOT_DIR)) ?? {};

  const formattedJson = await prettier.format(JSON.stringify(doc, null, 2), {
    ...prettierConfig,
    parser: 'json',
  });
  const formattedReadme = await prettier.format(buildApiReadme(endpoints), {
    ...prettierConfig,
    parser: 'markdown',
  });

  if (CHECK_MODE) {
    if (!fs.existsSync(OPENAPI_OUT_PATH) || !fs.existsSync(README_OUT_PATH)) {
      console.error('OpenAPI artifacts missing. Run "pnpm openapi:generate".');
      process.exit(1);
    }
    const currentJson = fs.readFileSync(OPENAPI_OUT_PATH, 'utf8');
    const currentReadme = fs.readFileSync(README_OUT_PATH, 'utf8');
    if (currentJson !== formattedJson || currentReadme !== formattedReadme) {
      console.error('OpenAPI artifacts are out of date with packages/contracts/src/catalog.ts.');
      process.exit(1);
    }
    console.log(
      `OpenAPI 3.1 check passed: ${endpoints.length} endpoints verified against docs/api/openapi.json.`,
    );
    return;
  }

  fs.mkdirSync(path.dirname(OPENAPI_OUT_PATH), { recursive: true });
  fs.writeFileSync(OPENAPI_OUT_PATH, formattedJson, 'utf8');
  fs.writeFileSync(README_OUT_PATH, formattedReadme, 'utf8');
  console.log(
    `Generated OpenAPI 3.1 specification (${endpoints.length} endpoints) at docs/api/openapi.json and docs/api/README.md.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
