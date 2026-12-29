// apps/api/src/app/api/coaches/invite/[id]/route.ts
// Revocación manual de un enlace de invitación de coach de prueba (solo Admin).

import { NextRequest, NextResponse } from 'next/server';
import { Types } from 'mongoose';
import CoachInvite from '@/app/models/CoachInvite';
import { requireCoachAuth } from '@/app/lib/auth';
import { connectMongoose } from '@/app/lib/database';
import { apiHandler } from '@/app/lib/apiHandler';
import { logAuditEvent } from '@/app/lib/auditLogger';
import { logger } from '@/app/lib/logger';

const NO_STORE_HEADERS = { 'Cache-Control': 'private, no-store' };

async function deleteHandler(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = requireCoachAuth(request);
    if (auth.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Acceso denegado. Solo administradores.', code: 'FORBIDDEN' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    const { id } = await context.params;
    if (!Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: 'ID de invitación inválido', code: 'VALIDATION' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await connectMongoose();
    const now = new Date();

    const updated = await CoachInvite.findOneAndUpdate(
      { _id: id, status: { $in: ['active', 'in_use'] } },
      { $set: { status: 'revoked', revokedAt: now } },
      { new: true }
    );

    if (!updated) {
      const existing = await CoachInvite.findById(id).select('status').lean();
      if (!existing) {
        return NextResponse.json(
          { success: false, message: 'Invitación no encontrada', code: 'NOT_FOUND' },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(
        { success: false, message: 'Esta invitación ya no está activa', code: 'CONFLICT' },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    logAuditEvent({
      eventType: 'ADMIN_ACTION',
      severity: 'info',
      message: `Invitación de coach de prueba revocada: ${id}`,
      coachId: auth.coachId,
      actorEmail: auth.email,
      actorRole: auth.role,
      ip: request.headers.get('x-forwarded-for') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
      requestId: request.headers.get('x-request-id') || undefined,
      path: `/api/coaches/invite/${id}`,
      method: 'DELETE',
      statusCode: 200,
    });

    return NextResponse.json(
      { success: true, message: 'Invitación revocada correctamente' },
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
    logger.error('AUTH', 'Error revocando invitación de coach', error instanceof Error ? error : new Error(String(error)));
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor', code: 'INTERNAL' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export const DELETE = apiHandler(deleteHandler);
