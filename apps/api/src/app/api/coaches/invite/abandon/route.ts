// apps/api/src/app/api/coaches/invite/abandon/route.ts
// Marca explícitamente un enlace en curso (in_use) como 'abandoned' cuando el usuario
// cancela el registro o cierra la pestaña (compatible con fetch JSON y navigator.sendBeacon).

import { NextRequest, NextResponse } from 'next/server';
import CoachInvite from '@/app/models/CoachInvite';
import { hashToken } from '@/app/lib/tokenHash';
import { connectMongoose } from '@/app/lib/database';
import { requireRateLimit } from '@/app/lib/security/routeGuard';
import { apiHandler } from '@/app/lib/apiHandler';
import { logger } from '@/app/lib/logger';

const NO_STORE_HEADERS = { 'Cache-Control': 'private, no-store' };
const HEX_64_REGEX = /^[a-f0-9]{64}$/i;

async function postHandler(request: NextRequest) {
  try {
    const rateResult = await requireRateLimit(request);
    if (!rateResult.passed) {
      return NextResponse.json(
        { success: false, message: rateResult.message || 'Demasiados intentos.', code: 'RATE_LIMITED' },
        { status: rateResult.statusCode || 429, headers: NO_STORE_HEADERS }
      );
    }

    let body: Record<string, unknown> = {};
    try {
      const rawText = await request.text();
      if (rawText.trim()) {
        body = JSON.parse(rawText) as Record<string, unknown>;
      }
    } catch {
      return NextResponse.json({ success: true }, { status: 200, headers: NO_STORE_HEADERS });
    }

    const rawToken = typeof body.token === 'string' ? body.token.trim() : '';
    const sessionNonce = typeof body.sessionNonce === 'string' ? body.sessionNonce.trim() : '';

    if (!HEX_64_REGEX.test(rawToken) || !HEX_64_REGEX.test(sessionNonce)) {
      return NextResponse.json({ success: true }, { status: 200, headers: NO_STORE_HEADERS });
    }

    await connectMongoose();
    const now = new Date();

    await CoachInvite.findOneAndUpdate(
      {
        tokenHash: hashToken(rawToken),
        sessionNonceHash: hashToken(sessionNonce),
        status: 'in_use',
      },
      {
        $set: {
          status: 'abandoned',
          revokedAt: now,
        },
      }
    );

    return NextResponse.json({ success: true }, { status: 200, headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    logger.error('AUTH', 'Error marcando invitación abandonada', error instanceof Error ? error : new Error(String(error)));
    return NextResponse.json({ success: true }, { status: 200, headers: NO_STORE_HEADERS });
  }
}

export const POST = apiHandler(postHandler);
