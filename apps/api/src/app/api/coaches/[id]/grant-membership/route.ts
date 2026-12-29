// apps/api/src/app/api/coaches/[id]/grant-membership/route.ts
// Concede manualmente una membresía gratuita de 1 año a un coach a partir del momento actual (solo Admin).

import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import Coach from '@/app/models/Coach';
import { requireCoachAuth } from '@/app/lib/auth';
import { decrypt } from '@/app/lib/encryption';
import { connectMongoose } from '@/app/lib/database';
import { requireRateLimit, requireServiceAvailable } from '@/app/lib/security/routeGuard';
import { apiHandler } from '@/app/lib/apiHandler';
import { logAuditEvent } from '@/app/lib/auditLogger';
import { logger } from '@/app/lib/logger';

const NO_STORE_HEADERS = { 'Cache-Control': 'private, no-store' };

async function postHandler(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    let auth;
    try {
      auth = requireCoachAuth(request);
    } catch {
      return NextResponse.json(
        { success: false, message: 'No autorizado', code: 'UNAUTHORIZED' },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Solo administradores pueden conceder membresías gratuitas', code: 'FORBIDDEN' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    const serviceCheck = await requireServiceAvailable();
    if (serviceCheck) return serviceCheck;

    const rateResult = await requireRateLimit(request);
    if (!rateResult.passed) {
      return NextResponse.json(
        { success: false, message: rateResult.message || 'Demasiados intentos.', code: 'RATE_LIMITED' },
        { status: rateResult.statusCode || 429, headers: NO_STORE_HEADERS }
      );
    }

    const { id } = await context.params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'ID de coach inválido', code: 'VALIDATION' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectMongoose();
    const coach = await Coach.findById(id);

    if (!coach) {
      return NextResponse.json(
        { success: false, message: 'Asesor no encontrado', code: 'NOT_FOUND' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (coach.role === 'admin') {
      return NextResponse.json(
        { success: false, message: 'No aplica a cuentas de administrador', code: 'FORBIDDEN' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    // Regla de negocio: la membresía gratuita de 1 año aplica únicamente a asesores
    // registrados mediante enlace de invitación de un solo uso.
    const isInvitedCoach =
      Boolean(coach.invitedByAdminId) || coach.accessType === 'invited_trial';
    if (!isInvitedCoach) {
      return NextResponse.json(
        {
          success: false,
          message:
            'La membresía gratuita de 1 año solo aplica a asesores registrados mediante enlace de invitación de un solo uso.',
          code: 'FORBIDDEN',
        },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);

    const nextTrialStatus =
      coach.trialStatus === 'active' || coach.trialStatus === 'expired'
        ? 'converted'
        : 'none';

    coach.accessType = 'complimentary';
    coach.subscriptionStatus = 'active';
    coach.trialStatus = nextTrialStatus;
    coach.isActive = true;
    coach.isSuspended = false;
    coach.emailVerified = true;
    coach.complimentaryMembershipGrantedAt = now;
    coach.complimentaryMembershipExpiresAt = expiresAt;
    coach.complimentaryMembershipGrantedBy = auth.coachId;
    await coach.save();

    const coachEmail = coach.email ? decrypt(coach.email) : 'desconocido';

    logAuditEvent({
      eventType: 'ADMIN_ACTION',
      severity: 'info',
      message: `Admin concedió membresía gratuita de 1 año al asesor ${coachEmail} (hasta ${expiresAt.toISOString()})`,
      coachId: auth.coachId,
      actorEmail: auth.email,
      actorRole: 'admin',
      ip: request.headers.get('x-forwarded-for') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
      requestId: request.headers.get('x-request-id') || undefined,
      path: `/api/coaches/${id}/grant-membership`,
      method: 'POST',
      statusCode: 200,
      metadata: {
        targetCoachId: id,
        targetCoachEmail: coachEmail,
        grantedAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Membresía gratuita de 1 año concedida exitosamente',
        data: {
          id: coach._id.toString(),
          accessType: coach.accessType,
          subscriptionStatus: coach.subscriptionStatus,
          trialStatus: coach.trialStatus,
          isActive: coach.isActive,
          isSuspended: coach.isSuspended,
          complimentaryMembershipGrantedAt: now.toISOString(),
          complimentaryMembershipExpiresAt: expiresAt.toISOString(),
        },
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    logger.error('COACHES', 'Error concediendo membresía gratuita de 1 año', error instanceof Error ? error : new Error(String(error)));
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor', code: 'INTERNAL' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export const POST = apiHandler(postHandler);
