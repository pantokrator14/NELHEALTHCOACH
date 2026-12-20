// apps/api/src/app/api/circadian/progress/route.ts
// Endpoint privado de progreso de lecciones y checklist diario circadiano.
// Acceso exclusivo:
//  - Clientes con Plan 2 (Transformación Celular) o Plan 3 (Maestría y Longevidad) pagado y activo.
//  - Coaches / Admin en modo solo lectura (vista previa o consulta de un paciente propio).

import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { requireAnyAuth, requireClientAuth } from '@/app/lib/auth';
import { connectMongoose, getHealthFormsCollection } from '@/app/lib/database';
import { decrypt } from '@/app/lib/encryption';
import ClientAccount from '@/app/models/ClientAccount';
import { resolveEffectiveClientEntitlements } from '@/app/lib/plans';
import {
  applyCircadianMutation,
  circadianMutationSchema,
  computeCircadianProgressSummary,
  getLocalDateKey,
  isDateKeyWithinWindow,
  type StoredCircadianProgress,
} from '@/app/lib/circadian-library';
import { resolveClientTimezone, resolveCoachTimezone } from '@/app/lib/timezone';
import {
  requireRateLimit,
  secureRoute,
  securityBlockResponse,
} from '@/app/lib/security/routeGuard';
import { apiHandler } from '@/app/lib/apiHandler';
import { logger } from '@/app/lib/logger';

async function resolveAccountTimezone(healthFormId?: string | null): Promise<string> {
  let explicitTimezone: string | null = null;
  let address: string | null = null;

  if (healthFormId && ObjectId.isValid(healthFormId)) {
    try {
      const healthForms = await getHealthFormsCollection();
      const doc = await healthForms.findOne(
        { _id: new ObjectId(healthFormId) },
        {
          projection: {
            'personalData.timezone': 1,
            'personalData.address': 1,
          },
        }
      );
      if (doc?.personalData) {
        explicitTimezone = doc.personalData.timezone
          ? decrypt(String(doc.personalData.timezone))
          : null;
        address = doc.personalData.address
          ? decrypt(String(doc.personalData.address))
          : null;
      }
    } catch {
      // Fallback seguro a DEFAULT_COACH_TIMEZONE
    }
  }

  return resolveClientTimezone({ explicitTimezone, address });
}

function jsonNoStore(payload: Record<string, unknown>, status = 200): NextResponse {
  const res = NextResponse.json(payload, { status });
  res.headers.set('Cache-Control', 'private, no-store');
  return res;
}

async function getHandler(request: NextRequest) {
  try {
    const rl = await requireRateLimit(request);
    if (!rl.passed) return securityBlockResponse(rl);

    const auth = requireAnyAuth(request);
    await connectMongoose();

    if (auth.role === 'client') {
      const account = await ClientAccount.findById(auth.clientAccountId).select(
        'activePlanId purchasedPlans healthFormId circadianProgress isActive'
      );
      if (!account || !account.isActive) {
        return jsonNoStore(
          { success: false, message: 'Cuenta de cliente no encontrada', code: 'NOT_FOUND' },
          404
        );
      }

      const entitlements = resolveEffectiveClientEntitlements(
        account.purchasedPlans,
        account.activePlanId || null
      );
      if (!entitlements.circadianLibraryEnabled) {
        return jsonNoStore(
          {
            success: false,
            message:
              'La Biblioteca Avanzada de Biología Circadiana es exclusiva de Plan 2 y Plan 3 activos.',
            code: 'PLAN_UPGRADE_REQUIRED',
          },
          403
        );
      }

      const clientTimezone = await resolveAccountTimezone(account.healthFormId);
      const todayDateKey = getLocalDateKey(clientTimezone);
      const summary = computeCircadianProgressSummary(
        account.circadianProgress as StoredCircadianProgress | undefined,
        todayDateKey
      );

      return jsonNoStore({
        success: true,
        data: {
          ...summary,
          clientTimezone,
          activePlanId: account.activePlanId,
          readOnly: false,
          isCoachPreview: false,
        },
      });
    }

    // Rol coach o admin: permite vista previa de la biblioteca o consulta de adherencia de un paciente propio
    const targetHealthFormId = request.nextUrl.searchParams.get('healthFormId')?.trim() || '';
    if (targetHealthFormId) {
      if (!ObjectId.isValid(targetHealthFormId)) {
        return jsonNoStore(
          { success: false, message: 'Identificador de cliente inválido', code: 'VALIDATION_ERROR' },
          400
        );
      }

      const account = await ClientAccount.findOne({ healthFormId: targetHealthFormId }).select(
        'coachId activePlanId purchasedPlans healthFormId circadianProgress'
      );
      if (!account) {
        return jsonNoStore(
          { success: false, message: 'Cuenta de cliente no encontrada', code: 'NOT_FOUND' },
          404
        );
      }

      // OWASP A01: Verificar propiedad estricta del paciente salvo rol admin
      if (auth.role !== 'admin' && String(account.coachId) !== String(auth.coachId)) {
        return jsonNoStore(
          { success: false, message: 'Acceso denegado a este cliente', code: 'FORBIDDEN' },
          403
        );
      }

      const entitlements = resolveEffectiveClientEntitlements(
        account.purchasedPlans,
        account.activePlanId || null
      );
      const clientTimezone = await resolveAccountTimezone(account.healthFormId);
      const todayDateKey = getLocalDateKey(clientTimezone);
      const summary = computeCircadianProgressSummary(
        account.circadianProgress as StoredCircadianProgress | undefined,
        todayDateKey
      );

      return jsonNoStore({
        success: true,
        data: {
          ...summary,
          clientTimezone,
          activePlanId: account.activePlanId,
          circadianEnabledForClient: entitlements.circadianLibraryEnabled,
          readOnly: true,
          isCoachPreview: false,
        },
      });
    }

    // Vista previa general para coach/admin cuando navegan directamente /dashboard/circadian
    const coachTz = resolveCoachTimezone();
    const todayDateKey = getLocalDateKey(coachTz);
    const emptySummary = computeCircadianProgressSummary(null, todayDateKey);

    return jsonNoStore({
      success: true,
      data: {
        ...emptySummary,
        clientTimezone: coachTz,
        activePlanId: null,
        readOnly: true,
        isCoachPreview: true,
      },
    });
  } catch (error: unknown) {
    const structured = error as { status?: number; message?: string };
    if (structured?.status === 401 || structured?.status === 403) {
      return jsonNoStore(
        {
          success: false,
          message: structured.message || 'No autorizado',
          code: structured.status === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED',
        },
        structured.status
      );
    }
    logger.error('CLIENT_PORTAL', 'Error obteniendo progreso circadiano', error as Error);
    return jsonNoStore(
      { success: false, message: 'Error interno del servidor', code: 'INTERNAL' },
      500
    );
  }
}

async function putHandler(request: NextRequest) {
  try {
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return jsonNoStore(
        { success: false, message: 'Cuerpo JSON inválido', code: 'INVALID_JSON' },
        400
      );
    }

    const sec = await secureRoute(request, rawBody, false);
    if (!sec.passed) return securityBlockResponse(sec);

    const auth = requireClientAuth(request);
    const parsed = circadianMutationSchema.safeParse(rawBody);
    if (!parsed.success) {
      return jsonNoStore(
        {
          success: false,
          message: 'Datos de actualización circadiana inválidos',
          code: 'VALIDATION_ERROR',
        },
        400
      );
    }

    await connectMongoose();
    const account = await ClientAccount.findById(auth.clientAccountId).select(
      'activePlanId purchasedPlans healthFormId circadianProgress isActive'
    );
    if (!account || !account.isActive) {
      return jsonNoStore(
        { success: false, message: 'Cuenta de cliente no encontrada', code: 'NOT_FOUND' },
        404
      );
    }

    const entitlements = resolveEffectiveClientEntitlements(
      account.purchasedPlans,
      account.activePlanId || null
    );
    if (!entitlements.circadianLibraryEnabled) {
      return jsonNoStore(
        {
          success: false,
          message:
            'La Biblioteca Avanzada de Biología Circadiana es exclusiva de Plan 2 y Plan 3 activos.',
          code: 'PLAN_UPGRADE_REQUIRED',
        },
        403
      );
    }

    const clientTimezone = await resolveAccountTimezone(account.healthFormId);
    const todayDateKey = getLocalDateKey(clientTimezone);
    const mutation = parsed.data;

    if (
      (mutation.action === 'toggle_item' || mutation.action === 'toggle_block') &&
      mutation.dateKey &&
      !isDateKeyWithinWindow(mutation.dateKey, todayDateKey, 14, 0)
    ) {
      return jsonNoStore(
        {
          success: false,
          message: 'La fecha indicada está fuera de la ventana permitida (últimos 14 días).',
          code: 'DATE_OUT_OF_RANGE',
        },
        400
      );
    }

    const updatedProgress = applyCircadianMutation(
      account.circadianProgress as StoredCircadianProgress | undefined,
      mutation,
      todayDateKey
    );

    await ClientAccount.updateOne(
      { _id: account._id },
      { $set: { circadianProgress: updatedProgress } }
    );

    const summary = computeCircadianProgressSummary(updatedProgress, todayDateKey);

    return jsonNoStore({
      success: true,
      data: {
        ...summary,
        clientTimezone,
        activePlanId: account.activePlanId,
        readOnly: false,
        isCoachPreview: false,
      },
    });
  } catch (error: unknown) {
    const structured = error as { status?: number; message?: string };
    if (structured?.status === 401 || structured?.status === 403) {
      return jsonNoStore(
        {
          success: false,
          message: structured.message || 'No autorizado',
          code: structured.status === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED',
        },
        structured.status
      );
    }
    logger.error('CLIENT_PORTAL', 'Error actualizando progreso circadiano', error as Error);
    return jsonNoStore(
      { success: false, message: 'Error interno del servidor', code: 'INTERNAL' },
      500
    );
  }
}

export const GET = apiHandler(getHandler);
export const PUT = apiHandler(putHandler);
