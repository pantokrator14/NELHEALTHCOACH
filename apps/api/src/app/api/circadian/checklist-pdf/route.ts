// apps/api/src/app/api/circadian/checklist-pdf/route.ts
// Descarga del PDF Interactivo / Imprimible del Módulo 5: Checklist Diario de Ejecución Circadiana.
// Acceso exclusivo: Clientes con Plan 2 o Plan 3 activo + Coaches/Admin.

import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { requireAnyAuth } from '@/app/lib/auth';
import { connectMongoose, getHealthFormsCollection } from '@/app/lib/database';
import { decrypt } from '@/app/lib/encryption';
import ClientAccount from '@/app/models/ClientAccount';
import { getPlanById, resolveEffectiveClientEntitlements } from '@/app/lib/plans';
import {
  computeCircadianProgressSummary,
  getLocalDateKey,
  type StoredCircadianProgress,
} from '@/app/lib/circadian-library';
import {
  generateCircadianChecklistPDF,
  normalizeCircadianPdfLang,
} from '@/app/lib/circadian-checklist-pdf';
import { resolveClientTimezone, resolveCoachTimezone } from '@/app/lib/timezone';
import { requireRateLimit, securityBlockResponse } from '@/app/lib/security/routeGuard';
import { apiHandler } from '@/app/lib/apiHandler';
import { logger } from '@/app/lib/logger';

async function getHandler(request: NextRequest) {
  try {
    const rl = await requireRateLimit(request);
    if (!rl.passed) return securityBlockResponse(rl);

    const auth = requireAnyAuth(request);
    const lang = normalizeCircadianPdfLang(request.nextUrl.searchParams.get('lang'));

    let clientName = '';
    let activePlanName = '';
    let dateKey = '';
    let checkedItemIds: string[] = [];

    if (auth.role === 'client') {
      await connectMongoose();
      const account = await ClientAccount.findById(auth.clientAccountId).select(
        'activePlanId purchasedPlans healthFormId circadianProgress isActive'
      );
      if (!account || !account.isActive) {
        const res404 = NextResponse.json(
          { success: false, message: 'Cuenta de cliente no encontrada', code: 'NOT_FOUND' },
          { status: 404 }
        );
        res404.headers.set('Cache-Control', 'private, no-store');
        return res404;
      }

      const entitlements = resolveEffectiveClientEntitlements(
        account.purchasedPlans,
        account.activePlanId || null
      );
      if (!entitlements.circadianLibraryEnabled) {
        const res403 = NextResponse.json(
          {
            success: false,
            message:
              'El Checklist PDF de Biología Circadiana es exclusivo de Plan 2 y Plan 3 activos.',
            code: 'PLAN_UPGRADE_REQUIRED',
          },
          { status: 403 }
        );
        res403.headers.set('Cache-Control', 'private, no-store');
        return res403;
      }

      const activePlan = account.activePlanId ? getPlanById(account.activePlanId) : null;
      activePlanName = activePlan?.name || '';

      let explicitTimezone: string | null = null;
      let address: string | null = null;
      if (account.healthFormId && ObjectId.isValid(account.healthFormId)) {
        try {
          const healthForms = await getHealthFormsCollection();
          const healthDoc = await healthForms.findOne(
            { _id: new ObjectId(account.healthFormId) },
            {
              projection: {
                'personalData.name': 1,
                'personalData.timezone': 1,
                'personalData.address': 1,
              },
            }
          );
          if (healthDoc?.personalData) {
            clientName = healthDoc.personalData.name
              ? decrypt(String(healthDoc.personalData.name))
              : '';
            explicitTimezone = healthDoc.personalData.timezone
              ? decrypt(String(healthDoc.personalData.timezone))
              : null;
            address = healthDoc.personalData.address
              ? decrypt(String(healthDoc.personalData.address))
              : null;
          }
        } catch {
          // Continuar sin nombre en caso de fallo de lectura auxiliar
        }
      }

      const clientTimezone = resolveClientTimezone({ explicitTimezone, address });
      dateKey = getLocalDateKey(clientTimezone);
      const summary = computeCircadianProgressSummary(
        account.circadianProgress as StoredCircadianProgress | undefined,
        dateKey
      );
      checkedItemIds = summary.todayItems;
    } else {
      dateKey = getLocalDateKey(resolveCoachTimezone());
    }

    const pdfBuffer = await generateCircadianChecklistPDF({
      lang,
      clientName,
      activePlanName,
      dateKey,
      checkedItemIds,
    });

    const filename = `Checklist-Circadiano-NEL-${lang.toUpperCase()}.pdf`;
    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error: unknown) {
    const structured = error as { status?: number; message?: string };
    if (structured?.status === 401 || structured?.status === 403) {
      const resAuth = NextResponse.json(
        {
          success: false,
          message: structured.message || 'No autorizado',
          code: structured.status === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED',
        },
        { status: structured.status }
      );
      resAuth.headers.set('Cache-Control', 'private, no-store');
      return resAuth;
    }
    logger.error('PDF', 'Error generando PDF de checklist circadiano', error as Error);
    const resErr = NextResponse.json(
      { success: false, message: 'Error al generar el PDF del checklist', code: 'INTERNAL' },
      { status: 500 }
    );
    resErr.headers.set('Cache-Control', 'private, no-store');
    return resErr;
  }
}

export const GET = apiHandler(getHandler);
