// apps/api/src/app/api/health/route.ts
// Healthcheck endurecido (OWASP Top 10:2025 / ASVS 5.0):
// - Verifica conectividad real a MongoDB (db.admin().ping) con timeout corto (<= 3000ms).
// - Mide dbLatencyMs sin filtrar stack traces, URIs ni detalles internos en la respuesta HTTP.

import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/app/lib/database';
import { logger } from '@/app/lib/logger';
import { executeHealthCheck, HEALTH_PING_TIMEOUT_MS } from '@/app/lib/ops-monitor';

async function pingMongoDb(timeoutMs: number): Promise<void> {
  const { db } = await connectToDatabase();
  await db.admin().ping({ maxTimeMS: timeoutMs });
}

export async function GET(_request?: NextRequest): Promise<NextResponse> {
  return executeHealthCheck({
    pingMongo: pingMongoDb,
    timeoutMs: HEALTH_PING_TIMEOUT_MS,
    onError: (error) => {
      logger.error('API', 'GET /api/health MongoDB ping failed', error);
    },
  });
}
