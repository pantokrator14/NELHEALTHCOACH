// apps/api/src/app/api/coaches/invite/route.ts
// Gestión de enlaces de invitación de un solo uso para coaches de prueba (solo Admin).

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import CoachInvite from '@/app/models/CoachInvite';
import { requireCoachAuth } from '@/app/lib/auth';
import { hashToken } from '@/app/lib/tokenHash';
import { connectMongoose } from '@/app/lib/database';
import { secureRoute, requireServiceAvailable } from '@/app/lib/security/routeGuard';
import { apiHandler } from '@/app/lib/apiHandler';
import { logAuditEvent } from '@/app/lib/auditLogger';
import { logger } from '@/app/lib/logger';

const NO_STORE_HEADERS = { 'Cache-Control': 'private, no-store' };
const DEFAULT_EXPIRY_DAYS = 7;
const MAX_EXPIRY_DAYS = 30;

function sanitizeLabel(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\r\n\t<>]/g, ' ').trim().slice(0, 80);
}

async function getHandler(request: NextRequest) {
  try {
    const auth = requireCoachAuth(request);
    if (auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Acceso denegado. Solo administradores.', code: 'FORBIDDEN' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    await connectMongoose();
    const now = new Date();

    // Marcar expirados los enlaces activos cuyo vencimiento ya pasó
    await CoachInvite.updateMany(
      { status: 'active', expiresAt: { $lte: now } },
      { $set: { status: 'expired' } }
    );

    const invites = await CoachInvite.find({})
      .select('-tokenHash -sessionNonceHash')
      .sort({ createdAt: -1 })
      .limit(25)
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: invites.map((inv) => ({
          id: String(inv._id),
          label: inv.label || '',
          status: inv.status,
          openedAt: inv.openedAt || null,
          usedAt: inv.usedAt || null,
          usedByCoachId: inv.usedByCoachId || null,
          revokedAt: inv.revokedAt || null,
          expiresAt: inv.expiresAt,
          createdAt: inv.createdAt,
        })),
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    const structured = error as { status?: number; message?: string };
    if (structured?.status === 401 || structured?.status === 403) {
      return NextResponse.json(
        {
          success: false,
          message: structured.message || 'No autorizado',
          code: structured.status === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED',
        },
        { status: structured.status, headers: NO_STORE_HEADERS }
      );
    }
    if ((error as Error)?.message?.includes('Token')) {
      return NextResponse.json(
        { success: false, message: 'No autorizado', code: 'UNAUTHORIZED' },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }
    logger.error('AUTH', 'Error listando invitaciones de coaches', error instanceof Error ? error : new Error(String(error)));
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor', code: 'INTERNAL' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

async function postHandler(request: NextRequest) {
  try {
    const auth = requireCoachAuth(request);
    if (auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Acceso denegado. Solo administradores.', code: 'FORBIDDEN' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    const serviceCheck = await requireServiceAvailable();
    if (serviceCheck) return serviceCheck;

    let body: Record<string, unknown> = {};
    try {
      const rawText = await request.text();
      if (rawText.trim()) {
        body = JSON.parse(rawText) as Record<string, unknown>;
      }
    } catch {
      return NextResponse.json(
        { success: false, message: 'Cuerpo JSON inválido', code: 'VALIDATION' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const rateResult = await secureRoute(request, body);
    if (!rateResult.passed) {
      return NextResponse.json(
        { success: false, message: rateResult.message || 'Demasiados intentos.', code: 'RATE_LIMITED' },
        { status: rateResult.statusCode || 429, headers: NO_STORE_HEADERS }
      );
    }

    const label = sanitizeLabel(body.label);
    const rawDays = Number(body.expiresInDays);
    const expiresInDays =
      Number.isInteger(rawDays) && rawDays >= 1 && rawDays <= MAX_EXPIRY_DAYS
        ? rawDays
        : DEFAULT_EXPIRY_DAYS;

    await connectMongoose();

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + expiresInDays * 24 * 60 * 60 * 1000);

    const invite = await CoachInvite.create({
      tokenHash,
      sessionNonceHash: null,
      createdByAdminId: auth.coachId,
      label,
      status: 'active',
      expiresAt,
    });

    const dashboardUrl = (process.env.DASHBOARD_URL || 'http://localhost:3000').replace(/\/+$/, '');
    const link = `${dashboardUrl}/register/invite/${rawToken}`;

    logAuditEvent({
      eventType: 'ADMIN_ACTION',
      severity: 'info',
      message: `Enlace de invitación de 1 uso generado para asesor de prueba${label ? ` (${label})` : ''}`,
      coachId: auth.coachId,
      actorEmail: auth.email,
      actorRole: auth.role,
      ip: request.headers.get('x-forwarded-for') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
      requestId: request.headers.get('x-request-id') || undefined,
      path: '/api/coaches/invite',
      method: 'POST',
      statusCode: 201,
      metadata: { inviteId: invite._id.toString(), expiresAt: expiresAt.toISOString() },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: invite._id.toString(),
          link,
          label: invite.label,
          status: invite.status,
          expiresAt: invite.expiresAt,
          createdAt: invite.createdAt,
        },
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    const structured = error as { status?: number; message?: string };
    if (structured?.status === 401 || structured?.status === 403) {
      return NextResponse.json(
        {
          success: false,
          message: structured.message || 'No autorizado',
          code: structured.status === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED',
        },
        { status: structured.status, headers: NO_STORE_HEADERS }
      );
    }
    if ((error as Error)?.message?.includes('Token')) {
      return NextResponse.json(
        { success: false, message: 'No autorizado', code: 'UNAUTHORIZED' },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }
    logger.error('AUTH', 'Error generando invitación de coach', error instanceof Error ? error : new Error(String(error)));
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor', code: 'INTERNAL' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export const GET = apiHandler(getHandler);
export const POST = apiHandler(postHandler);
