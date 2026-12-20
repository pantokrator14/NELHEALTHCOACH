/**
 * SUITE BIBLIOTECA AVANZADA DE BIOLOGÍA CIRCADIANA (OPCIÓN B) + PDF INTERACTIVO
 *
 * Verifica:
 *  1. Autenticación estricta (401 sin JWT) en /api/circadian/progress y /api/circadian/checklist-pdf.
 *  2. Control de acceso por plan activo pagado (OWASP A01):
 *     - Sin pago, consult_1on1, reto_tres_nel y plan_1_reinicio → 403 PLAN_UPGRADE_REQUIRED
 *       y planLimits.circadianLibrary.enabled === false en /api/client-portal/me.
 *     - plan_2_transformacion y plan_3_maestria activos pagados → 200 + Cache-Control: private, no-store.
 *  3. Progreso de lecciones y checklist diario interactivo:
 *     - toggle_lesson, toggle_item, toggle_block, cálculo de racha (>= 7 ítems) y adherencia semanal.
 *     - Sincronización en tiempo real con /api/client-portal/me.
 *  4. Validación Zod + OWASP Shield + ventana de fechas (14 días):
 *     - lessonId/itemId fuera de allowlist → 400.
 *     - dateKey antiguo o futuro → 400.
 *     - payload XSS/NoSQLi bloqueado por Shield (400/403).
 *  5. Prevención de IDOR entre coaches y solo lectura para coach/admin:
 *     - Coach propietario lee progreso de su paciente (readOnly: true).
 *     - Coach ajeno intentando leer healthFormId de otro coach → 403 FORBIDDEN.
 *     - Coach intentando PUT /api/circadian/progress → 403.
 *  6. Revocación inmediata en downgrade (Plan 3 → Plan 1 → 403) y preservación de historial
 *     al volver a subir a Plan 2 (200 con lecciones y checklist intactos).
 *  7. Generación de PDF interactivo / imprimible (AcroForm) en los 6 idiomas (es, en, fr, it, pt, de).
 *
 * PERFILES DESECHABLES: todo documento creado se registra con registerCleanup y se elimina en finally.
 * Correr: cd apps/api && npx tsx tests/circadian.test.ts
 */
process.env.EMAIL_ENABLED = 'false';

import 'dotenv/config';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import {
  connectDB,
  createDisposableCoach,
  createDisposableClient,
  registerCleanup,
  runCleanup,
  authedRequest,
  anonRequest,
  coachToken,
  JWT_SECRET,
} from './helpers';

let failures = 0;
let passes = 0;

function check(name: string, cond: boolean, detail?: string) {
  if (cond) {
    passes++;
    console.log(`  ✅ ${name}`);
  } else {
    failures++;
    console.log(`  ❌ ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function section(title: string) {
  console.log(`\n═══ ${title} ═══`);
}

function signClientToken(params: {
  clientAccountId: string;
  coachId: string;
  email: string;
  clientId?: string | null;
}): string {
  return jwt.sign(
    {
      clientAccountId: params.clientAccountId,
      clientId: params.clientId || null,
      coachId: params.coachId,
      email: params.email,
      role: 'client' as const,
    },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
}

async function main() {
  const {
    GET: getCircadianProgress,
    PUT: putCircadianProgress,
  } = await import('../src/app/api/circadian/progress/route');
  const { GET: getCircadianPdf } = await import(
    '../src/app/api/circadian/checklist-pdf/route'
  );
  const { GET: getClientPortalMe } = await import(
    '../src/app/api/client-portal/me/route'
  );
  const { encrypt } = await import('../src/app/lib/encryption');
  const { connectMongoose } = await import('../src/app/lib/database');
  const { default: ClientAccount } = await import(
    '../src/app/models/ClientAccount'
  );

  const { db, mongo } = await connectDB();
  await connectMongoose();

  try {
    const base = 'http://localhost:3001/api';

    // Coaches desechables para verificar aislamiento IDOR
    const ownerCoach = await createDisposableCoach(db);
    const otherCoachId = new ObjectId();
    const ownerCoachJwt = coachToken(ownerCoach.id.toString(), 'coach');
    const otherCoachJwt = coachToken(otherCoachId.toString(), 'coach');
    const adminJwt = coachToken(ownerCoach.id.toString(), 'admin');

    // HealthForm desechable asociado a ownerCoach
    const healthForm = await createDisposableClient(db, ownerCoach.id);

    // ClientAccount desechable
    const rawEmail = `tdd_circadian_${Date.now()}_${crypto.randomBytes(4).toString('hex')}@test.local`;
    const emailHash = crypto
      .createHash('sha256')
      .update(rawEmail.toLowerCase())
      .digest('hex');

    const account = await ClientAccount.create({
      email: encrypt(rawEmail),
      emailHash,
      passwordHash: 'dummy-bcrypt-hash',
      coachId: ownerCoach.id.toString(),
      emailVerified: true,
      selectedPlanId: 'plan_1_reinicio',
      activePlanId: null,
      purchasedPlans: [],
      healthFormId: healthForm._id.toString(),
      isActive: true,
    });
    registerCleanup('client_accounts', account._id.toString());

    const clientJwt = signClientToken({
      clientAccountId: account._id.toString(),
      coachId: ownerCoach.id.toString(),
      email: rawEmail,
      clientId: healthForm._id.toString(),
    });

    // ═══ 1. AUTENTICACIÓN ESTRICTA (401 SIN TOKEN) ═══
    section('1. Autenticación obligatoria (401 sin token)');
    {
      const r1 = await getCircadianProgress(
        anonRequest(`${base}/circadian/progress`, 'GET'),
        { params: Promise.resolve({}) }
      );
      check('GET /api/circadian/progress sin token → 401', r1.status === 401, `status=${r1.status}`);

      const r2 = await putCircadianProgress(
        anonRequest(`${base}/circadian/progress`, 'PUT', {
          action: 'toggle_lesson',
          lessonId: 'intro',
        }),
        { params: Promise.resolve({}) }
      );
      check('PUT /api/circadian/progress sin token → 401', r2.status === 401, `status=${r2.status}`);

      const r3 = await getCircadianPdf(
        anonRequest(`${base}/circadian/checklist-pdf?lang=es`, 'GET'),
        { params: Promise.resolve({}) }
      );
      check('GET /api/circadian/checklist-pdf sin token → 401', r3.status === 401, `status=${r3.status}`);
    }

    // ═══ 2. BLOQUEO EN PLANES INFERIORES / SIN PAGO ═══
    section('2. Bloqueo estricto para cuenta sin pago, Reto 3S NEL y Plan 1');
    for (const deniedPlan of [
      null,
      'consult_1on1',
      'reto_tres_nel',
      'plan_1_reinicio',
    ] as const) {
      account.activePlanId = deniedPlan;
      account.purchasedPlans = deniedPlan
        ? [
            {
              planId: deniedPlan,
              planName: deniedPlan,
              amountCents: 9700,
              stripeSessionId: `cs_test_${deniedPlan}_${Date.now()}`,
              status: 'paid',
              purchasedAt: new Date(),
              livekitCreditsTotal: 0,
              livekitCreditsUsed: 0,
            },
          ]
        : [];
      await account.save();

      const resGet = await getCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'GET', clientJwt),
        { params: Promise.resolve({}) }
      );
      const bodyGet = await resGet.json();
      check(
        `plan=${deniedPlan ?? 'unpaid'}: GET /api/circadian/progress → 403 PLAN_UPGRADE_REQUIRED`,
        resGet.status === 403 && bodyGet.code === 'PLAN_UPGRADE_REQUIRED',
        `status=${resGet.status}, code=${bodyGet.code}`
      );

      const resPut = await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', clientJwt, {
          action: 'toggle_lesson',
          lessonId: 'intro',
        }),
        { params: Promise.resolve({}) }
      );
      check(
        `plan=${deniedPlan ?? 'unpaid'}: PUT /api/circadian/progress → 403`,
        resPut.status === 403,
        `status=${resPut.status}`
      );

      const resPdf = await getCircadianPdf(
        authedRequest(`${base}/circadian/checklist-pdf?lang=es`, 'GET', clientJwt),
        { params: Promise.resolve({}) }
      );
      check(
        `plan=${deniedPlan ?? 'unpaid'}: GET /api/circadian/checklist-pdf → 403`,
        resPdf.status === 403,
        `status=${resPdf.status}`
      );

      const resPortal = await getClientPortalMe(
        authedRequest(`${base}/client-portal/me`, 'GET', clientJwt),
        { params: Promise.resolve({}) }
      );
      const portalJson = await resPortal.json();
      check(
        `plan=${deniedPlan ?? 'unpaid'}: client-portal/me no habilita circadianLibrary`,
        deniedPlan === null
          ? portalJson?.data?.planLimits === null
          : portalJson?.data?.planLimits?.circadianLibrary?.enabled === false
      );
    }

    // ═══ 3. ACCESO COMPLETO EN PLAN 2 Y PLAN 3 + PROGRESO INTERACTIVO ═══
    section('3. Plan 2 y Plan 3 activos: lectura, lecciones, checklist, racha y portal');
    {
      account.activePlanId = 'plan_2_transformacion';
      account.purchasedPlans = [
        {
          planId: 'plan_2_transformacion',
          planName: 'Plan 2: Transformación Celular',
          amountCents: 24700,
          stripeSessionId: `cs_test_p2_${Date.now()}`,
          status: 'paid',
          purchasedAt: new Date(),
          livekitCreditsTotal: 0,
          livekitCreditsUsed: 0,
        },
      ];
      await account.save();

      const resInit = await getCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'GET', clientJwt),
        { params: Promise.resolve({}) }
      );
      const initJson = await resInit.json();
      check(
        'Plan 2: GET /api/circadian/progress → 200 con Cache-Control private, no-store',
        resInit.status === 200 &&
          resInit.headers.get('cache-control') === 'private, no-store' &&
          initJson?.data?.totalLessonsCount === 6 &&
          initJson?.data?.todayTotalCount === 14 &&
          initJson?.data?.readOnly === false,
        `status=${resInit.status}`
      );

      // Completar 2 lecciones
      await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', clientJwt, {
          action: 'toggle_lesson',
          lessonId: 'intro',
          completed: true,
        }),
        { params: Promise.resolve({}) }
      );
      const resLesson2 = await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', clientJwt, {
          action: 'toggle_lesson',
          lessonId: 'mod1',
          completed: true,
        }),
        { params: Promise.resolve({}) }
      );
      const lesson2Json = await resLesson2.json();
      check(
        'toggle_lesson guarda intro + mod1 (completedLessonsCount === 2)',
        resLesson2.status === 200 &&
          lesson2Json?.data?.completedLessonsCount === 2 &&
          lesson2Json?.data?.completedLessons.includes('intro') &&
          lesson2Json?.data?.completedLessons.includes('mod1')
      );

      // Completar bloque mañana (4 ítems) + bloque noche (4 ítems) = 8 ítems >= umbral racha (7)
      await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', clientJwt, {
          action: 'toggle_block',
          blockId: 'morning',
          completed: true,
        }),
        { params: Promise.resolve({}) }
      );
      const resBlockNight = await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', clientJwt, {
          action: 'toggle_block',
          blockId: 'night',
          completed: true,
        }),
        { params: Promise.resolve({}) }
      );
      const blockNightJson = await resBlockNight.json();
      check(
        'toggle_block marca 8/14 acciones hoy y activa streakDays === 1',
        resBlockNight.status === 200 &&
          blockNightJson?.data?.todayCompletedCount === 8 &&
          blockNightJson?.data?.streakDays === 1 &&
          blockNightJson?.data?.todayCompletedBlocks.includes('morning') &&
          blockNightJson?.data?.todayCompletedBlocks.includes('night'),
        `count=${blockNightJson?.data?.todayCompletedCount}, streak=${blockNightJson?.data?.streakDays}`
      );

      // Toggle de ítem individual
      const resSingleItem = await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', clientJwt, {
          action: 'toggle_item',
          itemId: 'midday_sun',
          completed: true,
        }),
        { params: Promise.resolve({}) }
      );
      const singleJson = await resSingleItem.json();
      check(
        'toggle_item individual (midday_sun) incrementa a 9/14 acciones (64%)',
        resSingleItem.status === 200 &&
          singleJson?.data?.todayCompletedCount === 9 &&
          singleJson?.data?.todayPct === 64
      );

      // Verificar reflejo en /api/client-portal/me
      const resPortal = await getClientPortalMe(
        authedRequest(`${base}/client-portal/me`, 'GET', clientJwt),
        { params: Promise.resolve({}) }
      );
      const portalJson = await resPortal.json();
      const cl = portalJson?.data?.planLimits?.circadianLibrary;
      check(
        'client-portal/me refleja enabled=true, 2/6 lecciones, 9/14 hoy y racha=1',
        cl?.enabled === true &&
          cl?.completedLessonsCount === 2 &&
          cl?.totalLessonsCount === 6 &&
          cl?.todayCompletedCount === 9 &&
          cl?.todayTotalCount === 14 &&
          cl?.streakDays === 1
      );
    }

    // ═══ 4. VALIDACIÓN ZOD, VENTANA DE 14 DÍAS Y SHIELD OWASP ═══
    section('4. Validación estricta de allowlists, ventana temporal y OWASP Shield');
    {
      const badLesson = await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', clientJwt, {
          action: 'toggle_lesson',
          lessonId: 'mod999_hack',
        }),
        { params: Promise.resolve({}) }
      );
      check('lessonId fuera de allowlist → 400', badLesson.status === 400, `status=${badLesson.status}`);

      const badItem = await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', clientJwt, {
          action: 'toggle_item',
          itemId: 'arbitrary_item',
        }),
        { params: Promise.resolve({}) }
      );
      check('itemId fuera de allowlist → 400', badItem.status === 400, `status=${badItem.status}`);

      const oldDate = await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', clientJwt, {
          action: 'toggle_item',
          itemId: 'morning_sun',
          dateKey: '2020-01-01',
        }),
        { params: Promise.resolve({}) }
      );
      check('dateKey fuera de ventana de 14 días (pasado) → 400', oldDate.status === 400, `status=${oldDate.status}`);

      const futureDate = await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', clientJwt, {
          action: 'toggle_item',
          itemId: 'morning_sun',
          dateKey: '2099-12-31',
        }),
        { params: Promise.resolve({}) }
      );
      check('dateKey en el futuro → 400', futureDate.status === 400, `status=${futureDate.status}`);

      const xssPayload = await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', clientJwt, {
          action: 'toggle_lesson',
          lessonId: '<script>alert(1)</script>',
        }),
        { params: Promise.resolve({}) }
      );
      check(
        'payload XSS bloqueado por Shield/Zod (400 o 403)',
        xssPayload.status === 400 || xssPayload.status === 403,
        `status=${xssPayload.status}`
      );
    }

    // ═══ 5. AISLAMIENTO IDOR ENTRE COACHES Y SOLO LECTURA COACH/ADMIN ═══
    section('5. Aislamiento IDOR entre coaches y modo solo lectura para asesores');
    {
      // Vista previa general del coach (sin healthFormId)
      const coachPreview = await getCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'GET', ownerCoachJwt),
        { params: Promise.resolve({}) }
      );
      const previewJson = await coachPreview.json();
      check(
        'coach sin healthFormId recibe vista previa de solo lectura (isCoachPreview=true)',
        coachPreview.status === 200 &&
          previewJson?.data?.readOnly === true &&
          previewJson?.data?.isCoachPreview === true
      );

      // Coach propietario consulta a su propio paciente
      const ownerRead = await getCircadianProgress(
        authedRequest(
          `${base}/circadian/progress?healthFormId=${healthForm._id.toString()}`,
          'GET',
          ownerCoachJwt
        ),
        { params: Promise.resolve({}) }
      );
      const ownerJson = await ownerRead.json();
      check(
        'coach propietario puede consultar progreso circadiano de su paciente (9/14 hoy, readOnly=true)',
        ownerRead.status === 200 &&
          ownerJson?.data?.todayCompletedCount === 9 &&
          ownerJson?.data?.readOnly === true &&
          ownerJson?.data?.isCoachPreview === false
      );

      // Coach ajeno intenta consultar el paciente de ownerCoach → 403 IDOR bloqueado
      const idorAttempt = await getCircadianProgress(
        authedRequest(
          `${base}/circadian/progress?healthFormId=${healthForm._id.toString()}`,
          'GET',
          otherCoachJwt
        ),
        { params: Promise.resolve({}) }
      );
      check(
        'IDOR bloqueado: coach ajeno NO puede leer progreso de otro coach → 403',
        idorAttempt.status === 403,
        `status=${idorAttempt.status}`
      );

      // Admin sí puede auditar cualquier paciente en solo lectura
      const adminRead = await getCircadianProgress(
        authedRequest(
          `${base}/circadian/progress?healthFormId=${healthForm._id.toString()}`,
          'GET',
          adminJwt
        ),
        { params: Promise.resolve({}) }
      );
      check('admin puede consultar progreso de paciente en modo lectura → 200', adminRead.status === 200);

      // Coach NO puede mutar el progreso circadiano (PUT exclusivo de cliente)
      const coachMutate = await putCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'PUT', ownerCoachJwt, {
          action: 'toggle_lesson',
          lessonId: 'mod2',
        }),
        { params: Promise.resolve({}) }
      );
      check('coach intentando PUT /api/circadian/progress → 403', coachMutate.status === 403, `status=${coachMutate.status}`);
    }

    // ═══ 6. PDF INTERACTIVO (ACROFORM) EN LOS 6 IDIOMAS ═══
    section('6. Generación de PDF interactivo/imprimible en los 6 idiomas');
    for (const lang of ['es', 'en', 'fr', 'it', 'pt', 'de'] as const) {
      const pdfRes = await getCircadianPdf(
        authedRequest(`${base}/circadian/checklist-pdf?lang=${lang}`, 'GET', clientJwt),
        { params: Promise.resolve({}) }
      );
      const buf = Buffer.from(await pdfRes.arrayBuffer());
      const rawPdf = buf.toString('latin1');
      check(
        `PDF lang=${lang}: 200 + application/pdf + cabecera %PDF- + campos interactivos /AcroForm (${buf.length} bytes)`,
        pdfRes.status === 200 &&
          pdfRes.headers.get('content-type') === 'application/pdf' &&
          pdfRes.headers.get('cache-control') === 'private, no-store' &&
          rawPdf.startsWith('%PDF-') &&
          rawPdf.includes('/AcroForm') &&
          buf.length > 5000,
        `status=${pdfRes.status}, bytes=${buf.length}`
      );
    }

    // Coach también puede descargar el PDF de referencia
    {
      const coachPdf = await getCircadianPdf(
        authedRequest(`${base}/circadian/checklist-pdf?lang=es`, 'GET', ownerCoachJwt),
        { params: Promise.resolve({}) }
      );
      check('coach puede descargar PDF de referencia → 200', coachPdf.status === 200);
    }

    // ═══ 7. DOWNGRADE REVOCA ACCESO INMEDIATO Y RE-UPGRADE PRESERVA HISTORIAL ═══
    section('7. Revocación estricta al bajar a Plan 1 y preservación al subir a Plan 3');
    {
      // El cliente baja a Plan 1 (conservando Plan 2 en purchasedPlans histórico)
      account.activePlanId = 'plan_1_reinicio';
      account.purchasedPlans.push({
        planId: 'plan_1_reinicio',
        planName: 'Plan 1: Reinicio Metabólico',
        amountCents: 14700,
        stripeSessionId: `cs_test_downgrade_${Date.now()}`,
        status: 'paid',
        purchasedAt: new Date(),
        livekitCreditsTotal: 0,
        livekitCreditsUsed: 0,
      });
      await account.save();

      const afterDowngrade = await getCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'GET', clientJwt),
        { params: Promise.resolve({}) }
      );
      check(
        'downgrade a Plan 1 revoca acceso inmediatamente (no hereda de Plan 2 previo) → 403',
        afterDowngrade.status === 403,
        `status=${afterDowngrade.status}`
      );

      // Ahora sube a Plan 3: Maestría y Longevidad
      account.activePlanId = 'plan_3_maestria';
      account.purchasedPlans.push({
        planId: 'plan_3_maestria',
        planName: 'Plan 3: Maestría y Longevidad',
        amountCents: 59700,
        stripeSessionId: `cs_test_p3_${Date.now()}`,
        status: 'paid',
        purchasedAt: new Date(),
        livekitCreditsTotal: 3,
        livekitCreditsUsed: 0,
      });
      await account.save();

      const afterReUpgrade = await getCircadianProgress(
        authedRequest(`${base}/circadian/progress`, 'GET', clientJwt),
        { params: Promise.resolve({}) }
      );
      const reUpgradeJson = await afterReUpgrade.json();
      check(
        'upgrade a Plan 3 restaura acceso y preserva las 2 lecciones y 9 acciones guardadas',
        afterReUpgrade.status === 200 &&
          reUpgradeJson?.data?.completedLessonsCount === 2 &&
          reUpgradeJson?.data?.todayCompletedCount === 9
      );
    }
  } finally {
    await runCleanup();
    await mongo.close();
  }
}

main()
  .catch((err) => {
    console.error('💥 circadian.test.ts falló:', err);
    failures++;
  })
  .finally(() => {
    console.log(`\n══════════════════════════════════════════════════════════`);
    console.log(`☀️  CIRCADIAN SUITE: ${passes} checks pasaron, ${failures} fallaron`);
    console.log(`══════════════════════════════════════════════════════════`);
    process.exit(failures > 0 ? 1 : 0);
  });
