// apps/api/src/app/lib/ops-monitor.ts
// Helpers endurecidos (OWASP Top 10:2025 / ASVS 5.0) para observabilidad M2M:
// - GET /api/health (ping real a MongoDB con timeout corto, fail-closed, sin fugas)
// - GET /api/admin/ops/summary (auth Bearer fail-closed + timingSafeEqual, solo conteos, 0 PII)

import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

// ─── Constantes de seguridad ───

export const OPS_TOKEN_MIN_LENGTH = 32;
export const HEALTH_PING_TIMEOUT_MS = 2500;
export const DEFAULT_WINDOW_HOURS = 24;
export const MIN_WINDOW_HOURS = 1;
export const MAX_WINDOW_HOURS = 168;

export const SECURITY_BLOCK_EVENT_TYPES = [
  'RATE_LIMIT_HIT',
  'SHIELD_BLOCK',
  'BOT_DETECTED',
  'PROMPT_INJECTION_DETECTED',
] as const;

const DISALLOWED_MAP_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const OPS_SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

// ─── Tipos de contrato JSON ───

export interface HealthCheckPayload {
  success: boolean;
  status: 'ok' | 'degraded';
  message: string;
  checks: {
    mongodb: {
      ok: boolean;
      latencyMs: number;
    };
  };
  timestamp: string;
}

export interface OpsSummaryData {
  generated_at: string;
  window_hours: number;
  audit_counts_by_type: Record<string, number>;
  audit_counts_by_severity: Record<string, number>;
  clients_total: number;
  clients_last_30d: number;
  pending_proposals: number;
  failed_payments_24h: number;
  security_blocks_24h: number;
  login_failures_24h: number;
}

export interface OpsSummaryRawCounts {
  byType: Array<{ _id: unknown; count: unknown }>;
  bySeverity: Array<{ _id: unknown; count: unknown }>;
  clientsTotal: number;
  clientsLast30d: number;
  pendingProposals: number;
}

export type OpsAuthResult =
  | { ok: true }
  | { ok: false; status: 401 | 503; message: string };

// ─── Helpers de autenticación M2M (fail-closed + constant-time) ───

function sha256Digest(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

/**
 * Valida autenticación Bearer machine-to-machine de forma fail-closed:
 * - Si OPS_MONITOR_TOKEN no existe o mide menos de 32 caracteres → 503 (disabled).
 * - Si falta el header Authorization: Bearer <token> o no coincide → 401.
 * - Usa SHA-256 + crypto.timingSafeEqual para evitar timing attacks incluso por longitud.
 */
export function verifyOpsMonitorAuth(
  authorizationHeader: string | null,
  configuredToken: string | undefined,
): OpsAuthResult {
  const expected = typeof configuredToken === 'string' ? configuredToken.trim() : '';
  if (expected.length < OPS_TOKEN_MIN_LENGTH) {
    return { ok: false, status: 503, message: 'Ops endpoint disabled' };
  }

  if (!authorizationHeader) {
    return { ok: false, status: 401, message: 'Unauthorized' };
  }

  const match = /^Bearer\s+(\S+)$/.exec(authorizationHeader.trim());
  if (!match) {
    return { ok: false, status: 401, message: 'Unauthorized' };
  }

  const provided = match[1];
  const expectedHash = sha256Digest(expected);
  const providedHash = sha256Digest(provided);

  if (!crypto.timingSafeEqual(expectedHash, providedHash)) {
    return { ok: false, status: 401, message: 'Unauthorized' };
  }

  return { ok: true };
}

// ─── Helpers de parsing y saneamiento de agregados ───

/**
 * Parsea `windowHours` como entero estricto acotado entre [1, 168], default 24.
 */
export function parseWindowHours(raw: string | null): number {
  if (raw === null) return DEFAULT_WINDOW_HOURS;
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) return DEFAULT_WINDOW_HOURS;

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed)) return DEFAULT_WINDOW_HOURS;

  return Math.min(MAX_WINDOW_HOURS, Math.max(MIN_WINDOW_HOURS, parsed));
}

function toSafeCount(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return 0;
  }
  return Math.trunc(value);
}

function toSafeCountMap(rows: Array<{ _id: unknown; count: unknown }>): Record<string, number> {
  const map: Record<string, number> = {};
  for (const row of rows) {
    if (typeof row._id !== 'string') continue;
    const key = row._id.trim();
    if (!key || DISALLOWED_MAP_KEYS.has(key)) continue;
    map[key] = toSafeCount(row.count);
  }
  return map;
}

/**
 * Construye el payload exacto compatible con `NhcAuditSummary` en Rust.
 * Garantiza que únicamente se emiten conteos numéricos y marcas de tiempo (0 PII).
 */
export function buildOpsSummaryData(
  windowHours: number,
  raw: OpsSummaryRawCounts,
  now: Date = new Date(),
): OpsSummaryData {
  const auditCountsByType = toSafeCountMap(raw.byType);
  const auditCountsBySeverity = toSafeCountMap(raw.bySeverity);

  let securityBlocks = 0;
  for (const eventType of SECURITY_BLOCK_EVENT_TYPES) {
    securityBlocks += auditCountsByType[eventType] ?? 0;
  }

  return {
    generated_at: now.toISOString(),
    window_hours: windowHours,
    audit_counts_by_type: auditCountsByType,
    audit_counts_by_severity: auditCountsBySeverity,
    clients_total: toSafeCount(raw.clientsTotal),
    clients_last_30d: toSafeCount(raw.clientsLast30d),
    pending_proposals: toSafeCount(raw.pendingProposals),
    failed_payments_24h: auditCountsByType.PAYMENT_FAILED ?? 0,
    security_blocks_24h: securityBlocks,
    login_failures_24h: auditCountsByType.LOGIN_FAILURE ?? 0,
  };
}

// ─── Helper genérico de timeout sin timers colgantes ───

export async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error('Operation timed out'));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

// ─── Ejecutor reutilizable y testeable para GET /api/health ───

export interface HealthHandlerDeps {
  pingMongo: (timeoutMs: number) => Promise<void>;
  timeoutMs?: number;
  onError?: (error: unknown) => void;
}

export async function executeHealthCheck(deps: HealthHandlerDeps): Promise<NextResponse> {
  const timeoutMs = Math.min(3000, Math.max(100, deps.timeoutMs ?? HEALTH_PING_TIMEOUT_MS));
  const startedAt = Date.now();

  try {
    await withTimeout(deps.pingMongo(timeoutMs), timeoutMs);
    const dbLatencyMs = Math.max(0, Date.now() - startedAt);

    const payload: HealthCheckPayload = {
      success: true,
      status: 'ok',
      message: 'API is working',
      checks: {
        mongodb: {
          ok: true,
          latencyMs: dbLatencyMs,
        },
      },
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(payload, {
      status: 200,
      headers: OPS_SECURITY_HEADERS,
    });
  } catch (error: unknown) {
    const dbLatencyMs = Math.max(0, Date.now() - startedAt);
    deps.onError?.(error);

    const payload: HealthCheckPayload = {
      success: false,
      status: 'degraded',
      message: 'Service unavailable',
      checks: {
        mongodb: {
          ok: false,
          latencyMs: dbLatencyMs,
        },
      },
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(payload, {
      status: 503,
      headers: OPS_SECURITY_HEADERS,
    });
  }
}

// ─── Ejecutor reutilizable y testeable para GET /api/admin/ops/summary ───

export interface OpsSummaryHandlerDeps {
  getConfiguredToken: () => string | undefined;
  fetchCounts: (since: Date, thirtyDaysAgo: Date) => Promise<OpsSummaryRawCounts>;
  onError?: (error: unknown) => void;
}

export async function executeOpsSummary(
  request: NextRequest,
  deps: OpsSummaryHandlerDeps,
): Promise<NextResponse> {
  const authResult = verifyOpsMonitorAuth(
    request.headers.get('authorization'),
    deps.getConfiguredToken(),
  );

  if (!authResult.ok) {
    return NextResponse.json(
      { success: false, message: authResult.message },
      { status: authResult.status, headers: OPS_SECURITY_HEADERS },
    );
  }

  try {
    const windowHours = parseWindowHours(request.nextUrl.searchParams.get('windowHours'));
    const now = new Date();
    const since = new Date(now.getTime() - windowHours * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const rawCounts = await deps.fetchCounts(since, thirtyDaysAgo);
    const data = buildOpsSummaryData(windowHours, rawCounts, now);

    return NextResponse.json(
      { success: true, data },
      { status: 200, headers: OPS_SECURITY_HEADERS },
    );
  } catch (error: unknown) {
    deps.onError?.(error);

    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500, headers: OPS_SECURITY_HEADERS },
    );
  }
}
