import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { requireClientAuth } from '@/app/lib/auth';
import { connectMongoose, getHealthFormsCollection } from '@/app/lib/database';
import { decrypt, decryptFileObject } from '@/app/lib/encryption';
import ClientAccount from '@/app/models/ClientAccount';
import Coach from '@/app/models/Coach';
import {
  buildClientVideoSessionSchedule,
  calculateTotalAllowedMonths,
  evaluateProgramCompletionState,
  getPlanById,
  resolveEffectiveClientEntitlements,
} from '@/app/lib/plans';
import {
  CIRCADIAN_CHECKLIST_ITEM_IDS,
  CIRCADIAN_LESSON_IDS,
  computeCircadianProgressSummary,
  getLocalDateKey,
  type StoredCircadianProgress,
} from '@/app/lib/circadian-library';
import {
  resolveClientTimezone,
  resolveCoachTimezone,
} from '@/app/lib/timezone';
import { generateClientSessionLink } from '@/app/lib/video-service';
import { apiHandler } from '@/app/lib/apiHandler';
import { logger } from '@/app/lib/logger';
import { requireRateLimit, secureRoute } from '@/app/lib/security/routeGuard';

async function getHandler(request: NextRequest) {
  try {
    const auth = requireClientAuth(request);
    await connectMongoose();

    const account = await ClientAccount.findById(auth.clientAccountId).select(
      '-passwordHash -verificationCodeHash'
    );
    if (!account) {
      return NextResponse.json(
        { success: false, message: 'Cuenta de cliente no encontrada', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    const clientEmail = decrypt(account.email);
    const activePlan = account.activePlanId ? getPlanById(account.activePlanId) : null;
    const selectedPlan = account.selectedPlanId ? getPlanById(account.selectedPlanId) : null;

    const purchasedPlans = (account.purchasedPlans || []).map((p: Record<string, unknown>) => ({
      planId: typeof p.planId === 'string' ? p.planId : '',
      planName: typeof p.planName === 'string' ? p.planName : '',
      amountCents: Number(p.amountCents || 0),
      status: typeof p.status === 'string' ? p.status : '',
      purchasedAt: p.purchasedAt,
      livekitCreditsTotal: Number(p.livekitCreditsTotal || 0),
      livekitCreditsUsed: Number(p.livekitCreditsUsed || 0),
    }));

    const paidPlans = purchasedPlans.filter((p: { status: string }) => p.status === 'paid');

    const livekitCreditsTotal = paidPlans.reduce(
      (sum: number, p: { livekitCreditsTotal: number }) => sum + p.livekitCreditsTotal,
      0
    );
    const livekitCreditsUsed = paidPlans.reduce(
      (sum: number, p: { livekitCreditsUsed: number }) => sum + p.livekitCreditsUsed,
      0
    );

    // Resolver datos públicos y zona horaria de Manuel Martínez (o coach asignado)
    let assignedCoach: Record<string, unknown> | null = null;
    let coachTimezone = resolveCoachTimezone();
    try {
      const coachDoc = await Coach.findById(account.coachId).lean() as Record<string, unknown> | null;
      if (coachDoc) {
        let photoUrl: string | null = null;
        if (coachDoc.profilePhoto) {
          const decryptedPhoto = decryptFileObject(coachDoc.profilePhoto as Record<string, unknown>);
          photoUrl = decryptedPhoto?.url || null;
        }
        coachTimezone = resolveCoachTimezone(coachDoc.timezone as string | undefined);
        assignedCoach = {
          id: account.coachId,
          name: `${decrypt(String(coachDoc.firstName || ''))} ${decrypt(String(coachDoc.lastName || ''))}`.trim(),
          email: coachDoc.email ? decrypt(String(coachDoc.email)) : '',
          phone: coachDoc.phone ? decrypt(String(coachDoc.phone)) : '',
          profilePhotoUrl: photoUrl,
          timezone: coachTimezone,
        };
      }
    } catch {
      assignedCoach = null;
    }

    // Sesiones de videollamada, zona horaria del cliente y estado de recomendaciones
    let rawSessions: Array<Record<string, unknown>> = [];
    let hasApprovedRecommendations = false;
    let evaluationsCompleted = 0;
    let clientName = '';
    let clientExplicitTz: string | null = null;
    let clientAddress: string | null = null;

    if (account.healthFormId && ObjectId.isValid(account.healthFormId)) {
      const healthForms = await getHealthFormsCollection();
      const healthDoc = await healthForms.findOne(
        { _id: new ObjectId(account.healthFormId) },
        {
          projection: {
            'personalData.name': 1,
            'personalData.address': 1,
            'personalData.timezone': 1,
            videoSessions: 1,
            'aiProgress.sessions': 1,
          },
        }
      );
      if (healthDoc) {
        clientName = healthDoc.personalData?.name
          ? decrypt(String(healthDoc.personalData.name))
          : '';
        clientAddress = healthDoc.personalData?.address
          ? decrypt(String(healthDoc.personalData.address))
          : null;
        clientExplicitTz = healthDoc.personalData?.timezone
          ? decrypt(String(healthDoc.personalData.timezone))
          : null;
        rawSessions = (healthDoc.videoSessions as Array<Record<string, unknown>>) || [];

        const aiSessions = (healthDoc.aiProgress?.sessions as Array<{ status?: string }>) || [];
        const deliveredSessions = aiSessions.filter(
          (s) => s.status === 'approved' || s.status === 'sent' || s.status === 'completed'
        );
        evaluationsCompleted = deliveredSessions.length;
        hasApprovedRecommendations = evaluationsCompleted > 0;
      }
    }

    const clientTimezone = resolveClientTimezone({
      explicitTimezone: clientExplicitTz,
      address: clientAddress,
    });

    const scheduledSlots = buildClientVideoSessionSchedule({
      purchasedPlans,
      rawVideoSessions: rawSessions,
      defaultTimezone: clientTimezone,
    });

    const videoSessions = scheduledSlots.map((slot) => {
      let joinLink: string | null = null;
      if (slot.canJoin && account.healthFormId && !slot.isEstimated) {
        try {
          joinLink = generateClientSessionLink(
            account.healthFormId,
            slot.sessionId,
            clientEmail
          ).joinLink;
        } catch {
          joinLink = null;
        }
      }
      return {
        ...slot,
        joinLink,
      };
    });

    const completionState = evaluateProgramCompletionState({
      purchasedPlans,
      videoSessions: rawSessions.map((vs) => ({
        status: vs.status,
        scheduledAt: vs.scheduledAt,
      })),
    });
    const hasPaidProgramPlan = completionState.hasPaidProgramPlan;

    const effectiveMaxMonths = activePlan
      ? activePlan.maxMonths === 0 && !hasPaidProgramPlan
        ? 0
        : calculateTotalAllowedMonths(purchasedPlans, activePlan.id)
      : 0;

    const programCompleted = Boolean(
      activePlan && hasPaidProgramPlan && completionState.isCompleted
    );

    const entitlements = resolveEffectiveClientEntitlements(
      purchasedPlans,
      account.activePlanId || null
    );
    const currentMonthKey = new Date().toISOString().slice(0, 7);
    const scanState = account.nutritionScans as
      | { monthKey?: string; count?: number; lastScanAt?: Date | null }
      | undefined;
    const usedThisMonth =
      scanState?.monthKey === currentMonthKey ? Number(scanState.count || 0) : 0;
    const remainingThisMonth = Math.max(
      0,
      entitlements.scannerMonthlyLimit - usedThisMonth
    );

    const todayDateKey = getLocalDateKey(clientTimezone);
    const circadianSummary = entitlements.circadianLibraryEnabled
      ? computeCircadianProgressSummary(
          account.circadianProgress as StoredCircadianProgress | undefined,
          todayDateKey
        )
      : null;

    const res = NextResponse.json({
      success: true,
      data: {
        id: account._id.toString(),
        email: clientEmail,
        clientName,
        clientTimezone,
        coachTimezone,
        coachId: account.coachId,
        assignedCoach,
        emailVerified: account.emailVerified,
        selectedPlanId: account.selectedPlanId || null,
        activePlanId: account.activePlanId || null,
        selectedPlan,
        activePlan,
        planLimits: activePlan
          ? {
              totalWeeks: activePlan.totalWeeks,
              maxMonths: effectiveMaxMonths,
              whatsappTier: activePlan.whatsappTier,
              includesVideoCalls: activePlan.livekitSessionsIncluded > 0,
              includesBiomarkerComparison: effectiveMaxMonths > 1,
              libraryAccess: entitlements.libraryAccess,
              recipesLimit: entitlements.recipesLimit,
              exercisesLimit: entitlements.exercisesLimit,
              nutritionScanner: {
                enabled: entitlements.scannerEnabled,
                monthlyLimit: entitlements.scannerMonthlyLimit,
                usedThisMonth,
                remainingThisMonth,
                monthKey: currentMonthKey,
              },
              circadianLibrary: {
                enabled: entitlements.circadianLibraryEnabled,
                completedLessonsCount: circadianSummary?.completedLessonsCount ?? 0,
                totalLessonsCount: CIRCADIAN_LESSON_IDS.length,
                todayDateKey,
                todayCompletedCount: circadianSummary?.todayCompletedCount ?? 0,
                todayTotalCount: CIRCADIAN_CHECKLIST_ITEM_IDS.length,
                todayPct: circadianSummary?.todayPct ?? 0,
                streakDays: circadianSummary?.streakDays ?? 0,
                weeklyAdherencePct: circadianSummary?.weeklyAdherencePct ?? 0,
              },
            }
          : null,
        hasPaidPlan: paidPlans.length > 0,
        purchasedPlansCount: paidPlans.length,
        evaluationsCompleted,
        programCompleted,
        purchasedPlans,
        livekitCreditsRemaining: Math.max(0, livekitCreditsTotal - livekitCreditsUsed),
        livekitCreditsTotal,
        livekitCreditsUsed,
        healthFormId: account.healthFormId || null,
        onboardingTourDismissed: Boolean(account.onboardingTourDismissed),
        videoSessions,
        hasApprovedRecommendations,
      },
    });
    res.headers.set('Cache-Control', 'private, no-store');
    return res;
  } catch (error: unknown) {
    const structured = error as { status?: number; message?: string };
    if (structured?.status === 401 || structured?.status === 403) {
      return NextResponse.json(
        {
          success: false,
          message: structured.message || 'No autorizado',
          code: structured.status === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED',
        },
        { status: structured.status }
      );
    }
    logger.error('CLIENT_PORTAL', 'Error obteniendo portal de cliente', error as Error);
    return NextResponse.json(
      {
        success: false,
        message: 'Error interno del servidor',
        ...(process.env.NODE_ENV === 'development' && error instanceof Error && { detail: error.message }),
        code: 'INTERNAL',
      },
      { status: 500 }
    );
  }
}

export const GET = apiHandler(getHandler);

async function putHandler(request: NextRequest) {
  try {
    const rateLimitRes = await requireRateLimit(request);
    if (!rateLimitRes.passed) {
      return NextResponse.json(
        {
          success: false,
          message: rateLimitRes.message || 'Demasiadas solicitudes',
          code: 'RATE_LIMITED',
        },
        { status: rateLimitRes.statusCode || 429, headers: { 'Cache-Control': 'private, no-store' } }
      );
    }

    const auth = requireClientAuth(request);

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: 'Cuerpo JSON inválido', code: 'VALIDATION' },
        { status: 400, headers: { 'Cache-Control': 'private, no-store' } }
      );
    }

    const sec = await secureRoute(request, body);
    if (!sec.passed) {
      return NextResponse.json(
        { success: false, message: sec.message || 'Solicitud rechazada', code: 'FORBIDDEN' },
        { status: sec.statusCode || 400, headers: { 'Cache-Control': 'private, no-store' } }
      );
    }

    if (typeof body.onboardingTourDismissed !== 'boolean') {
      return NextResponse.json(
        { success: false, message: 'Valor de onboardingTourDismissed inválido', code: 'VALIDATION' },
        { status: 400, headers: { 'Cache-Control': 'private, no-store' } }
      );
    }

    await connectMongoose();
    const updated = await ClientAccount.findByIdAndUpdate(
      auth.clientAccountId,
      { $set: { onboardingTourDismissed: body.onboardingTourDismissed } },
      { new: true }
    ).select('onboardingTourDismissed');

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Cuenta de cliente no encontrada', code: 'NOT_FOUND' },
        { status: 404, headers: { 'Cache-Control': 'private, no-store' } }
      );
    }

    const res = NextResponse.json({
      success: true,
      data: {
        onboardingTourDismissed: Boolean(updated.onboardingTourDismissed),
      },
    });
    res.headers.set('Cache-Control', 'private, no-store');
    return res;
  } catch (error: unknown) {
    const structured = error as { status?: number; message?: string };
    if (structured?.status === 401 || structured?.status === 403) {
      return NextResponse.json(
        {
          success: false,
          message: structured.message || 'No autorizado',
          code: structured.status === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED',
        },
        { status: structured.status, headers: { 'Cache-Control': 'private, no-store' } }
      );
    }
    logger.error('CLIENT_PORTAL', 'Error actualizando estado de guía del cliente', error as Error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor', code: 'INTERNAL' },
      { status: 500, headers: { 'Cache-Control': 'private, no-store' } }
    );
  }
}

export const PUT = apiHandler(putHandler);
