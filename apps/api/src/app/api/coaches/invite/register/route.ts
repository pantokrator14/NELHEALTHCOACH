// apps/api/src/app/api/coaches/invite/register/route.ts
// Registro de coach de prueba mediante enlace de un solo uso (sin pasar por Stripe).
// Seguridad:
// - Requiere par válido (token + sessionNonce) de una invitación en estado 'in_use'.
// - Valida Zod, duplicados y protección anti-suplantación de admin ANTES de consumir el enlace.
// - Consumo atómico (in_use -> used) para prevenir doble registro concurrente.
// - Fuerza role: 'coach', accessType: 'invited_trial', trialStatus: 'none' (no borrado por cron de trial).

import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import Coach, { hashEmail, emailHashVariants } from '@/app/models/Coach';
import CoachInvite from '@/app/models/CoachInvite';
import { generateToken } from '@/app/lib/auth';
import { encrypt } from '@/app/lib/encryption';
import { hashToken } from '@/app/lib/tokenHash';
import { connectMongoose } from '@/app/lib/database';
import { registerSchema } from '@/app/lib/schemas/index';
import { requireServiceAvailable, secureRoute } from '@/app/lib/security/routeGuard';
import { uploadBufferToS3 } from '@/app/lib/s3';
import { apiHandler } from '@/app/lib/apiHandler';
import { logAuditEvent } from '@/app/lib/auditLogger';
import { logger } from '@/app/lib/logger';
import { validateAndSanitizeMethodology } from '@/app/lib/advisor-methodology';

const NO_STORE_HEADERS = { 'Cache-Control': 'private, no-store' };
const HEX_64_REGEX = /^[a-f0-9]{64}$/i;
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024;

async function postHandler(request: NextRequest) {
  try {
    const serviceCheck = await requireServiceAvailable();
    if (serviceCheck) return serviceCheck;

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: 'Cuerpo JSON inválido', code: 'VALIDATION' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const rateResult = await secureRoute(request, body);
    if (!rateResult.passed) {
      logAuditEvent({
        eventType: 'RATE_LIMIT_HIT',
        severity: 'warning',
        message: `Rate limit en registro por invitación para IP ${request.headers.get('x-forwarded-for') || 'unknown'}`,
        ip: request.headers.get('x-forwarded-for') || undefined,
        path: '/api/coaches/invite/register',
        method: 'POST',
        userAgent: request.headers.get('user-agent') || undefined,
        requestId: request.headers.get('x-request-id') || undefined,
      });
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
    const sessionNonce = typeof body.sessionNonce === 'string' ? body.sessionNonce.trim() : '';

    if (!HEX_64_REGEX.test(rawToken) || !HEX_64_REGEX.test(sessionNonce)) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVITE_EXPIRED',
          message: 'Este enlace de invitación ha caducado o ya no es válido.',
        },
        { status: 410, headers: NO_STORE_HEADERS }
      );
    }

    await connectMongoose();
    const tokenHash = hashToken(rawToken);
    const sessionNonceHash = hashToken(sessionNonce);
    const now = new Date();

    // 1. Verificar que la sesión de invitación siga activa en esta pestaña
    const activeInvite = await CoachInvite.findOne({
      tokenHash,
      sessionNonceHash,
      status: 'in_use',
      expiresAt: { $gt: now },
    });

    if (!activeInvite) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVITE_EXPIRED',
          message: 'Este enlace de invitación ha caducado o ya fue utilizado.',
        },
        { status: 410, headers: NO_STORE_HEADERS }
      );
    }

    const reqCtx = {
      ip: request.headers.get('x-forwarded-for') || undefined,
      userAgent: request.headers.get('user-agent') || undefined,
      requestId: request.headers.get('x-request-id') || undefined,
    };

    // 2. Validar formulario ANTES de consumir el enlace (para que un error de formato no destruya la sesión abierta)
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json(
        {
          success: false,
          message: firstError?.message ?? 'Datos de registro inválidos',
          code: 'VALIDATION',
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const {
      firstName: validFirstName,
      lastName: validLastName,
      email: validEmail,
      phone: validPhone,
      password: validPassword,
      professionalTitle: validProfessionalTitle,
      specialties: validSpecialties,
      yearsOfExperience: validYearsOfExperience,
      bio: validBio,
      timezone: validTimezone,
    } = parsed.data;

    // 2b. Validar preferencias metodológicas opcionales ANTES de consumir el enlace
    const methValidation = validateAndSanitizeMethodology(body.methodologyPreferences);
    if (!methValidation.ok) {
      if (methValidation.blockedBySecurity) {
        logAuditEvent({
          eventType: 'PROMPT_INJECTION_DETECTED',
          severity: 'warning',
          message: `Preferencias metodológicas bloqueadas en invite/register: ${validEmail}`,
          actorEmail: validEmail.toLowerCase().trim(),
          ...reqCtx,
          path: '/api/coaches/invite/register',
          method: 'POST',
          statusCode: 400,
        });
      }
      return NextResponse.json(
        { success: false, message: methValidation.message, code: 'VALIDATION' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const emailLower = validEmail.toLowerCase().trim();
    const emailHash = hashEmail(emailLower);

    // 3. Verificar duplicado de email
    const existingCoach = await Coach.findOne({ emailHash: { $in: emailHashVariants(emailLower) } });
    if (existingCoach) {
      logAuditEvent({
        eventType: 'REGISTER_FAILURE',
        severity: 'warning',
        message: `Registro por invitación duplicado: ${emailLower}`,
        actorEmail: emailLower,
        ...reqCtx,
        path: '/api/coaches/invite/register',
        method: 'POST',
        statusCode: 409,
        metadata: { reason: 'email_exists' },
      });
      return NextResponse.json(
        { success: false, message: 'Ya existe una cuenta con este email', code: 'CONFLICT' },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    // 4. Protección anti-suplantación del admin
    const adminEmailHash = process.env.ADMIN_EMAIL
      ? hashEmail(process.env.ADMIN_EMAIL.toLowerCase().trim())
      : null;

    if (adminEmailHash && emailHash === adminEmailHash) {
      logAuditEvent({
        eventType: 'REGISTER_FAILURE',
        severity: 'error',
        message: `Intento de suplantación del admin (invitación): ${emailLower}`,
        actorEmail: emailLower,
        ...reqCtx,
        path: '/api/coaches/invite/register',
        method: 'POST',
        statusCode: 403,
        metadata: { reason: 'admin_impersonation' },
      });
      return NextResponse.json(
        { success: false, message: 'No puedes registrarte con el email del administrador', code: 'FORBIDDEN' },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    // 5. Consumir atómicamente la invitación (in_use -> used)
    const consumedInvite = await CoachInvite.findOneAndUpdate(
      {
        _id: activeInvite._id,
        tokenHash,
        sessionNonceHash,
        status: 'in_use',
        expiresAt: { $gt: now },
      },
      {
        $set: {
          status: 'used',
          usedAt: now,
        },
      },
      { new: true }
    );

    if (!consumedInvite) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVITE_EXPIRED',
          message: 'Este enlace de invitación ha caducado o ya fue utilizado.',
        },
        { status: 410, headers: NO_STORE_HEADERS }
      );
    }

    const { profilePhoto, contractAccepted, contractVersion } = body as {
      profilePhoto?: string;
      contractAccepted?: boolean;
      contractVersion?: string;
    };

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(validPassword, salt);

    let coach;
    try {
      coach = await Coach.create({
        email: encrypt(emailLower),
        emailHash,
        passwordHash,
        firstName: encrypt(validFirstName.trim()),
        lastName: encrypt(validLastName.trim()),
        phone: validPhone ? encrypt(validPhone) : '',
        professionalTitle: validProfessionalTitle ? encrypt(validProfessionalTitle.trim()) : '',
        specialties: validSpecialties && validSpecialties.length > 0 ? validSpecialties : [],
        yearsOfExperience: validYearsOfExperience || 0,
        bio: validBio ? encrypt(validBio.trim()) : '',
        timezone: validTimezone || '',
        // Anti-mass-assignment: rol forzado siempre a 'coach'
        role: 'coach',
        emailVerified: true,
        verificationToken: null,
        isActive: true,
        isSuspended: false,
        // Sin canal de pago Stripe ni borrado automático por cron de trial
        subscriptionStatus: 'incomplete',
        trialStatus: 'none',
        accessType: 'invited_trial',
        invitedByAdminId: consumedInvite.createdByAdminId,
        ...(contractAccepted === true && {
          contractAccepted: true,
          contractVersion: typeof contractVersion === 'string' && contractVersion.trim()
            ? contractVersion.trim().slice(0, 20)
            : '1.0',
          contractAcceptedAt: now,
        }),
        ...(methValidation.isCustom && {
          methodologyPreferences: methValidation.value,
        }),
      });
    } catch (createErr) {
      // Revertir consumo solo si falló la creación inesperadamente
      await CoachInvite.updateOne(
        { _id: consumedInvite._id, status: 'used', usedByCoachId: null },
        { $set: { status: 'in_use', usedAt: null } }
      ).catch(() => {});
      throw createErr;
    }

    // Vincular coach creado a la invitación consumida
    await CoachInvite.updateOne(
      { _id: consumedInvite._id },
      { $set: { usedByCoachId: coach._id.toString() } }
    ).catch(() => {});

    // Subir foto de perfil opcional (MIME validado y límite de 5 MB)
    if (profilePhoto && typeof profilePhoto === 'string' && profilePhoto.startsWith('data:image/')) {
      try {
        const matches = profilePhoto.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
        if (matches && ALLOWED_IMAGE_MIME.has(matches[1].toLowerCase())) {
          const mimeType = matches[1].toLowerCase();
          const ext = mimeType === 'image/jpeg' || mimeType === 'image/jpg' ? 'jpg' : mimeType.split('/')[1] || 'jpg';
          const buffer = Buffer.from(matches[2], 'base64');
          if (buffer.length > 0 && buffer.length <= MAX_PROFILE_PHOTO_BYTES) {
            const { url, key } = await uploadBufferToS3(buffer, `profile.${ext}`, mimeType, 'profile');
            await Coach.findByIdAndUpdate(coach._id, {
              $set: {
                profilePhoto: {
                  url: encrypt(url),
                  key: encrypt(key),
                  name: encrypt(`profile.${ext}`),
                  type: encrypt(mimeType),
                  size: buffer.length,
                  uploadedAt: new Date().toISOString(),
                },
              },
            });
          }
        }
      } catch (uploadError) {
        logger.error('AUTH', 'Error subiendo foto de perfil en registro por invitación', uploadError as Error);
      }
    }

    const authToken = generateToken({
      coachId: coach._id.toString(),
      email: emailLower,
      role: 'coach',
    });

    logAuditEvent({
      eventType: 'REGISTER_SUCCESS',
      severity: 'info',
      message: `Nuevo asesor de prueba registrado vía invitación de 1 uso: ${emailLower}`,
      actorEmail: emailLower,
      coachId: coach._id.toString(),
      actorRole: 'coach',
      ...reqCtx,
      path: '/api/coaches/invite/register',
      method: 'POST',
      statusCode: 201,
      metadata: { inviteId: consumedInvite._id.toString(), accessType: 'invited_trial' },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Cuenta de asesor de prueba creada exitosamente.',
        token: authToken,
        coach: {
          id: coach._id.toString(),
          email: emailLower,
          firstName: validFirstName.trim(),
          lastName: validLastName.trim(),
          role: 'coach',
          accessType: 'invited_trial',
        },
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    logger.error('AUTH', 'Error en registro de coach por invitación', error instanceof Error ? error : new Error(String(error)));
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor', code: 'INTERNAL' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export const POST = apiHandler(postHandler);
