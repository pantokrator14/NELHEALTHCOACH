// apps/api/src/app/api/coaches/invite/validate/route.ts
// Valida y "reclama" atómicamente un enlace de invitación de un solo uso (active -> in_use).
// Si el invitado cierra la pestaña, recarga o comparte el enlace, el token ya no está 'active'
// y el servidor responde 410 GONE inmediatamente.

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import CoachInvite from '@/app/models/CoachInvite';
import { hashToken } from '@/app/lib/tokenHash';
import { connectMongoose } from '@/app/lib/database';
import { requireServiceAvailable, secureRoute } from '@/app/lib/security/routeGuard';
import { apiHandler } from '@/app/lib/apiHandler';
import { logger } from '@/app/lib/logger';

const NO_STORE_HEADERS = { 'Cache-Control': 'private, no-store' };
const HEX_64_REGEX = /^[a-f0-9]{64}$/i;

async function postHandler(request: NextRequest) {
  try {
    const serviceCheck = await requireServiceAvailable();
    if (serviceCheck) return serviceCheck;

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: 'Solicitud inválida', code: 'VALIDATION' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const rateResult = await secureRoute(request, body);
    if (!rateResult.passed) {
      return NextResponse.json(
        {
          success: false,
          message: rateResult.message || 'Demasiados intentos. Intenta más tarde.',
          code: rateResult.statusCode === 503 ? 'INTERNAL' : 'RATE_LIMITED',
        },
        { status: rateResult.statusCode || 429, headers: NO_STORE_HEADERS }
      );
    }

    const rawToken = typeof body.token === 'string' ? body.token.trim() : '';
    if (!HEX_64_REGEX.test(rawToken)) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVITE_EXPIRED',
          message: 'Este enlace de invitación ha caducado o no es válido.',
        },
        { status: 410, headers: NO_STORE_HEADERS }
      );
    }

    await connectMongoose();
    const tokenHash = hashToken(rawToken);
    const now = new Date();
    const sessionNonce = crypto.randomBytes(32).toString('hex');
    const sessionNonceHash = hashToken(sessionNonce);

    // Transición atómica: solo un único intento de apertura puede pasar active -> in_use
    const claimed = await CoachInvite.findOneAndUpdate(
      {
        tokenHash,
        status: 'active',
        expiresAt: { $gt: now },
      },
      {
        $set: {
          status: 'in_use',
          openedAt: now,
          sessionNonceHash,
        },
      },
      { new: true }
    );

    if (!claimed) {
      // Si existía como active pero ya venció, actualizar estado en segundo plano
      await CoachInvite.updateOne(
        { tokenHash, status: 'active', expiresAt: { $lte: now } },
        { $set: { status: 'expired' } }
      ).catch(() => {});

      return NextResponse.json(
        {
          success: false,
          code: 'INVITE_EXPIRED',
          message: 'Este enlace de invitación ha caducado o ya fue utilizado.',
        },
        { status: 410, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          sessionNonce,
          label: claimed.label || '',
          expiresAt: claimed.expiresAt,
        },
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    logger.error('AUTH', 'Error validando invitación de coach', error instanceof Error ? error : new Error(String(error)));
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor', code: 'INTERNAL' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export const POST = apiHandler(postHandler);
