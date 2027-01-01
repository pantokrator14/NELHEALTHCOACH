/**
 * SUITE UNITARIA — Endpoints de Observabilidad Endurecidos (OWASP Top 10:2025 / ASVS 5.0):
 *  - GET /api/admin/ops/summary (fail-closed 503, auth Bearer 401 con timingSafeEqual,
 *    contrato exacto NhcAuditSummary, clamping windowHours, 0 PII, 500 sin fugas)
 *  - GET /api/health (200 con latencyMs, 503 cuando falla ping o timeout sin exponer URI/errores)
 *  - proxy.ts (permite M2M nhc-ops en /api/admin/ops/summary y /api/health sin debilitar otras rutas)
 *
 * Correr: cd apps/api && npx tsx tests/ops-summary.test.ts
 */
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import {
  executeHealthCheck,
  executeOpsSummary,
  parseWindowHours,
  verifyOpsMonitorAuth,
  type OpsSummaryRawCounts,
} from '../src/app/lib/ops-monitor';
import { proxy } from '../src/proxy';

// Asegurar MONGODB_URI ficticio solo si el entorno no lo provee para poder importar route.ts
if (!process.env.MONGODB_URI) {
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/nel-healthcoach-test-noop';
}

const VALID_TOKEN = 'a'.repeat(32) + '9'.repeat(32); // 64 chars
const BASE_URL = 'http://localhost:3001';
const FORBIDDEN_PII_KEYS: readonly string[] = [
  'actorEmail',
  'ip',
  'userAgent',
  'visitorId',
  'metadata',
  'email',
  'stack',
];

let passes = 0;
let failures = 0;

async function test(name: string, fn: () => Promise<void> | void) {
  try {
    await fn();
    passes++;
    console.log(`  ✅ ${name}`);
  } catch (err) {
    failures++;
    console.error(`  ❌ ${name}:`, err);
  }
}

function collectAllKeys(obj: unknown, acc: Set<string> = new Set()): Set<string> {
  if (obj && typeof obj === 'object') {
    if (Array.isArray(obj)) {
      for (const item of obj) collectAllKeys(item, acc);
    } else {
      for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
        acc.add(k);
        collectAllKeys(v, acc);
      }
    }
  }
  return acc;
}

async function main() {
  const { GET: opsSummaryRouteGET } = await import('../src/app/api/admin/ops/summary/route');
  const routeContext = { params: Promise.resolve({}) };

  console.log('\n═══ 1. Fail-closed 503 cuando OPS_MONITOR_TOKEN falta o es corto ═══');

  await test('GET /api/admin/ops/summary devuelve 503 si OPS_MONITOR_TOKEN no está configurado', async () => {
    const prev = process.env.OPS_MONITOR_TOKEN;
    try {
      delete process.env.OPS_MONITOR_TOKEN;
      const req = new NextRequest(`${BASE_URL}/api/admin/ops/summary`, {
        method: 'GET',
        headers: { authorization: `Bearer ${VALID_TOKEN}` },
      });
      const res = await opsSummaryRouteGET(req, routeContext);
      const body = await res.json();

      assert.equal(res.status, 503);
      assert.deepEqual(body, { success: false, message: 'Ops endpoint disabled' });
      assert.equal(res.headers.get('cache-control'), 'no-store');
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    } finally {
      if (prev === undefined) delete process.env.OPS_MONITOR_TOKEN;
      else process.env.OPS_MONITOR_TOKEN = prev;
    }
  });

  await test('GET /api/admin/ops/summary devuelve 503 si OPS_MONITOR_TOKEN tiene < 32 caracteres', async () => {
    const prev = process.env.OPS_MONITOR_TOKEN;
    try {
      process.env.OPS_MONITOR_TOKEN = 'too-short-token-31-chars-123456'; // 31 chars
      assert.equal(process.env.OPS_MONITOR_TOKEN.length, 31);

      const req = new NextRequest(`${BASE_URL}/api/admin/ops/summary`, {
        method: 'GET',
        headers: { authorization: `Bearer ${process.env.OPS_MONITOR_TOKEN}` },
      });
      const res = await opsSummaryRouteGET(req, routeContext);
      const body = await res.json();

      assert.equal(res.status, 503);
      assert.deepEqual(body, { success: false, message: 'Ops endpoint disabled' });
      assert.equal(res.headers.get('cache-control'), 'no-store');
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    } finally {
      if (prev === undefined) delete process.env.OPS_MONITOR_TOKEN;
      else process.env.OPS_MONITOR_TOKEN = prev;
    }
  });

  await test('verifyOpsMonitorAuth rechaza token compuesto solo de espacios (fail-closed 503)', () => {
    const result = verifyOpsMonitorAuth(`Bearer ${' '.repeat(40)}`, ' '.repeat(40));
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.status, 503);
  });

  console.log('\n═══ 2. Auth Bearer 401 (header ausente, malformado o token incorrecto) ═══');

  await test('GET /api/admin/ops/summary devuelve 401 cuando falta Authorization', async () => {
    const prev = process.env.OPS_MONITOR_TOKEN;
    try {
      process.env.OPS_MONITOR_TOKEN = VALID_TOKEN;
      const req = new NextRequest(`${BASE_URL}/api/admin/ops/summary`, { method: 'GET' });
      const res = await opsSummaryRouteGET(req, routeContext);
      const body = await res.json();

      assert.equal(res.status, 401);
      assert.deepEqual(body, { success: false, message: 'Unauthorized' });
      assert.equal(res.headers.get('cache-control'), 'no-store');
      assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    } finally {
      if (prev === undefined) delete process.env.OPS_MONITOR_TOKEN;
      else process.env.OPS_MONITOR_TOKEN = prev;
    }
  });

  await test('GET /api/admin/ops/summary devuelve 401 con esquema inválido o token incorrecto', async () => {
    const prev = process.env.OPS_MONITOR_TOKEN;
    try {
      process.env.OPS_MONITOR_TOKEN = VALID_TOKEN;
      const badHeaders = [
        `Basic ${VALID_TOKEN}`,
        'Bearer ',
        `Bearer ${VALID_TOKEN} extra`,
        'Bearer wrong-short',
        `Bearer ${'a'.repeat(32)}${'9'.repeat(31)}8`, // misma longitud, 1 char distinto
      ];

      for (const authHeader of badHeaders) {
        const req = new NextRequest(`${BASE_URL}/api/admin/ops/summary`, {
          method: 'GET',
          headers: { authorization: authHeader },
        });
        const res = await opsSummaryRouteGET(req, routeContext);
        const body = await res.json();
        assert.equal(res.status, 401, `Debió devolver 401 para header "${authHeader}"`);
        assert.deepEqual(body, { success: false, message: 'Unauthorized' });
      }
    } finally {
      if (prev === undefined) delete process.env.OPS_MONITOR_TOKEN;
      else process.env.OPS_MONITOR_TOKEN = prev;
    }
  });

  console.log('\n═══ 3. Contrato JSON exacto 200, clamping windowHours y 0 PII ═══');

  await test('parseWindowHours acota correctamente entre 1 y 168 con default 24', () => {
    assert.equal(parseWindowHours(null), 24);
    assert.equal(parseWindowHours(''), 24);
    assert.equal(parseWindowHours('abc'), 24);
    assert.equal(parseWindowHours('24.5'), 24);
    assert.equal(parseWindowHours('0'), 1);
    assert.equal(parseWindowHours('-12'), 1);
    assert.equal(parseWindowHours('1'), 1);
    assert.equal(parseWindowHours('72'), 72);
    assert.equal(parseWindowHours('168'), 168);
    assert.equal(parseWindowHours('999'), 168);
  });

  await test('GET /api/admin/ops/summary devuelve 200 con contrato exacto NhcAuditSummary y 0 PII', async () => {
    const sampleCounts: OpsSummaryRawCounts = {
      byType: [
        { _id: 'RATE_LIMIT_HIT', count: 5 },
        { _id: 'SHIELD_BLOCK', count: 3 },
        { _id: 'BOT_DETECTED', count: 7 },
        { _id: 'PROMPT_INJECTION_DETECTED', count: 2 },
        { _id: 'LOGIN_FAILURE', count: 4 },
        { _id: 'PAYMENT_FAILED', count: 1 },
        { _id: 'LOGIN_SUCCESS', count: 20 },
        { _id: '__proto__', count: 999 }, // debe ignorarse (anti prototype pollution)
      ],
      bySeverity: [
        { _id: 'info', count: 20 },
        { _id: 'warning', count: 19 },
        { _id: 'error', count: 3 },
      ],
      clientsTotal: 142,
      clientsLast30d: 18,
      pendingProposals: 6,
    };

    let capturedWindowMs = 0;
    const req = new NextRequest(`${BASE_URL}/api/admin/ops/summary?windowHours=48`, {
      method: 'GET',
      headers: { authorization: `Bearer ${VALID_TOKEN}` },
    });

    const res = await executeOpsSummary(req, {
      getConfiguredToken: () => VALID_TOKEN,
      fetchCounts: async (since, thirtyDaysAgo) => {
        capturedWindowMs = Date.now() - since.getTime();
        assert.ok(thirtyDaysAgo.getTime() < Date.now() - 29 * 24 * 60 * 60 * 1000);
        return sampleCounts;
      },
    });

    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');

    const body = await res.json();
    assert.deepEqual(Object.keys(body).sort(), ['data', 'success']);
    assert.equal(body.success, true);

    const expectedDataKeys = [
      'audit_counts_by_severity',
      'audit_counts_by_type',
      'clients_last_30d',
      'clients_total',
      'failed_payments_24h',
      'generated_at',
      'login_failures_24h',
      'pending_proposals',
      'security_blocks_24h',
      'window_hours',
    ];
    assert.deepEqual(Object.keys(body.data).sort(), expectedDataKeys);

    // Validar valores agregados exactos
    assert.equal(body.data.window_hours, 48);
    assert.ok(!Number.isNaN(Date.parse(body.data.generated_at)));
    assert.ok(Math.abs(capturedWindowMs - 48 * 3600 * 1000) < 5000);
    assert.equal(body.data.clients_total, 142);
    assert.equal(body.data.clients_last_30d, 18);
    assert.equal(body.data.pending_proposals, 6);
    assert.equal(body.data.security_blocks_24h, 5 + 3 + 7 + 2);
    assert.equal(body.data.login_failures_24h, 4);
    assert.equal(body.data.failed_payments_24h, 1);
    assert.equal(Object.prototype.hasOwnProperty.call(body.data.audit_counts_by_type, '__proto__'), false);

    // Verificar ausencia total de campos PII
    const allKeys = collectAllKeys(body);
    for (const piiKey of FORBIDDEN_PII_KEYS) {
      assert.equal(allKeys.has(piiKey), false, `Campo PII prohibido encontrado: ${piiKey}`);
    }
    const serialized = JSON.stringify(body);
    assert.ok(!serialized.includes('actorEmail'));
    assert.ok(!serialized.includes('userAgent'));
    assert.ok(!serialized.includes('visitorId'));
    assert.ok(!serialized.includes('metadata'));
  });

  await test('GET /api/admin/ops/summary devuelve 500 genérico sin stack trace ni URI si falla la BD', async () => {
    let loggedError: unknown = null;
    const req = new NextRequest(`${BASE_URL}/api/admin/ops/summary`, {
      method: 'GET',
      headers: { authorization: `Bearer ${VALID_TOKEN}` },
    });
    const fakeScheme = 'mongodb+srv';
    const fakeSecret = 'synthetic_test_secret_token';
    const fakeErrorMsg = `MongoNetworkError: ${fakeScheme}://testuser:${fakeSecret}@example.invalid/testdb`;

    const res = await executeOpsSummary(req, {
      getConfiguredToken: () => VALID_TOKEN,
      fetchCounts: async () => {
        throw new Error(fakeErrorMsg);
      },
      onError: (err) => {
        loggedError = err;
      },
    });

    const text = await res.text();
    const body = JSON.parse(text);

    assert.equal(res.status, 500);
    assert.deepEqual(body, { success: false, message: 'Internal server error' });
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(loggedError instanceof Error);
    assert.ok(!text.includes(fakeScheme));
    assert.ok(!text.includes(fakeSecret));
    assert.ok(!text.includes('MongoNetworkError'));
  });

  console.log('\n═══ 4. GET /api/health (ping real, 200 ok, 503 degraded sin fugas) ═══');

  await test('GET /api/health devuelve 200 con checks.mongodb.ok=true, latencyMs y Cache-Control: no-store', async () => {
    const res = await executeHealthCheck({
      pingMongo: async () => {
        await new Promise((r) => setTimeout(r, 5));
      },
    });

    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
    assert.equal(body.message, 'API is working');
    assert.equal(body.checks?.mongodb?.ok, true);
    assert.equal(typeof body.checks?.mongodb?.latencyMs, 'number');
    assert.ok(body.checks.mongodb.latencyMs >= 0);
    assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
  });

  await test('GET /api/health devuelve 503 si falla el ping de MongoDB SIN exponer error interno ni URI', async () => {
    let loggedError: unknown = null;
    const fakeScheme = 'mongodb+srv';
    const fakeSecret = 'synthetic_health_secret_value';
    const fakeHost = 'example.invalid';
    const fakeErrorMsg = `ECONNREFUSED ${fakeScheme}://testuser:${fakeSecret}@${fakeHost}/testdb`;

    const res = await executeHealthCheck({
      pingMongo: async () => {
        throw new Error(fakeErrorMsg);
      },
      onError: (err) => {
        loggedError = err;
      },
    });

    const text = await res.text();
    const body = JSON.parse(text);

    assert.equal(res.status, 503);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(body.success, false);
    assert.equal(body.status, 'degraded');
    assert.equal(body.message, 'Service unavailable');
    assert.equal(body.checks?.mongodb?.ok, false);
    assert.equal(typeof body.checks?.mongodb?.latencyMs, 'number');
    assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
    assert.ok(loggedError instanceof Error);

    // Ningún secreto, URI, mensaje interno o stack trace en la respuesta HTTP
    assert.ok(!text.includes('ECONNREFUSED'));
    assert.ok(!text.includes(fakeScheme));
    assert.ok(!text.includes(fakeSecret));
    assert.ok(!text.includes(fakeHost));
    assert.ok(!text.includes('stack'));
  });

  await test('GET /api/health corta por timeout corto y devuelve 503 si MongoDB se cuelga', async () => {
    const started = Date.now();
    const res = await executeHealthCheck({
      timeoutMs: 120,
      pingMongo: () => new Promise<void>(() => {
        // Simula ping colgado
      }),
    });
    const elapsed = Date.now() - started;
    const body = await res.json();

    assert.equal(res.status, 503);
    assert.equal(body.success, false);
    assert.equal(body.status, 'degraded');
    assert.equal(body.checks?.mongodb?.ok, false);
    assert.ok(elapsed < 1000, `Timeout tardó demasiado: ${elapsed}ms`);
  });

  console.log('\n═══ 5. Proxy permite M2M en /api/admin/ops/summary y /api/health sin debilitar otras rutas ═══');

  await test('proxy.ts permite pasar monitor Rust (nhc-ops) a /api/admin/ops/summary y /api/health', async () => {
    const opsReq = new NextRequest(`${BASE_URL}/api/admin/ops/summary`, {
      method: 'GET',
      headers: {
        'user-agent': 'nhc-ops/0.1.0',
        authorization: `Bearer ${VALID_TOKEN}`,
      },
    });
    const opsRes = await proxy(opsReq);
    assert.notEqual(opsRes.status, 403);

    const healthReq = new NextRequest(`${BASE_URL}/api/health`, {
      method: 'GET',
      headers: { 'user-agent': 'nhc-ops/0.1.0' },
    });
    const healthRes = await proxy(healthReq);
    assert.notEqual(healthRes.status, 403);
  });

  await test('proxy.ts mantiene bloqueo de bots en otras rutas críticas (/api/clients)', async () => {
    const botReq = new NextRequest(`${BASE_URL}/api/clients`, {
      method: 'GET',
      headers: { 'user-agent': 'curl/8.5.0' },
    });
    const botRes = await proxy(botReq);
    assert.equal(botRes.status, 403);
  });

  console.log('\n══════════════════════════════════════════════════════════');
  console.log(`🛡️  OPS SUMMARY & HEALTH TESTS: ${passes} pasaron, ${failures} fallaron`);
  console.log('══════════════════════════════════════════════════════════');
  process.exit(failures > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error('💥 Ops summary test suite falló:', err);
  process.exit(1);
});
