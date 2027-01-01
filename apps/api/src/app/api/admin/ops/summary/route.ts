// apps/api/src/app/api/admin/ops/summary/route.ts
// Endpoint de observabilidad M2M endurecido (OWASP Top 10:2025 / ASVS 5.0) para nhc-ops.
// - Autenticación Bearer fail-closed mediante OPS_MONITOR_TOKEN (>= 32 chars) + crypto.timingSafeEqual.
// - Devuelve únicamente conteos agregados (0 PII: nunca expone actorEmail, ip, userAgent, visitorId ni metadata).

import { NextRequest, NextResponse } from 'next/server';
import { apiHandler } from '@/app/lib/apiHandler';
import { connectMongoose, getHealthFormsCollection } from '@/app/lib/database';
import { logger } from '@/app/lib/logger';
import { executeOpsSummary, type OpsSummaryRawCounts } from '@/app/lib/ops-monitor';
import AuditLog from '@/app/models/AuditLog';
import EditProposal from '@/app/models/EditProposal';

interface AuditFacetResult {
  byType: Array<{ _id: unknown; count: unknown }>;
  bySeverity: Array<{ _id: unknown; count: unknown }>;
}

async function fetchOpsSummaryCounts(
  since: Date,
  thirtyDaysAgo: Date,
): Promise<OpsSummaryRawCounts> {
  const [, healthForms] = await Promise.all([
    connectMongoose(),
    getHealthFormsCollection(),
  ]);

  const [auditFacetRows, clientsTotal, clientsLast30d, pendingProposals] = await Promise.all([
    AuditLog.aggregate<AuditFacetResult>([
      { $match: { createdAt: { $gte: since } } },
      {
        $facet: {
          byType: [{ $group: { _id: '$eventType', count: { $sum: 1 } } }],
          bySeverity: [{ $group: { _id: '$severity', count: { $sum: 1 } } }],
        },
      },
    ]),
    healthForms.countDocuments({}),
    healthForms.countDocuments({ submissionDate: { $gte: thirtyDaysAgo } }),
    EditProposal.countDocuments({ status: 'pending' }),
  ]);

  const facet = auditFacetRows[0] ?? { byType: [], bySeverity: [] };

  return {
    byType: facet.byType ?? [],
    bySeverity: facet.bySeverity ?? [],
    clientsTotal,
    clientsLast30d,
    pendingProposals,
  };
}

async function getHandler(request: NextRequest): Promise<NextResponse> {
  return executeOpsSummary(request, {
    getConfiguredToken: () => process.env.OPS_MONITOR_TOKEN,
    fetchCounts: fetchOpsSummaryCounts,
    onError: (error) => {
      logger.error('AUDIT', 'Error generating ops summary', error);
    },
  });
}

export const GET = apiHandler(getHandler, { name: 'GET /api/admin/ops/summary' });
