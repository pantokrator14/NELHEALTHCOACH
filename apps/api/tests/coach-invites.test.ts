/**
 * SUITE: ENLACES DE 1 SOLO USO PARA COACHES DE PRUEBA + MEMBRESÍA GRATUITA DE 1 AÑO
 *
 * Verifica:
 *  1. Control de acceso estricto (solo Admin) en POST/GET /api/coaches/invite y DELETE /api/coaches/invite/[id].
 *  2. Almacenamiento seguro: ni el rawToken ni el sessionNonce se guardan en texto plano en MongoDB (solo SHA-256).
 *  3. Autodestrucción al abrir/recargar/compartir:
 *     - Primer POST /validate pasa atómicamente active -> in_use y entrega sessionNonce.
 *     - Segundo POST /validate sobre el mismo enlace (recarga / segunda pestaña) responde 410 INVITE_EXPIRED.
 *  4. Autodestrucción al cancelar o cerrar pestaña:
 *     - POST /abandon (text/plain sendBeacon) pasa in_use -> abandoned.
 *     - Intento posterior de /register con ese token+nonce responde 410 INVITE_EXPIRED.
 *  5. Registro completo sin Stripe:
 *     - Errores de validación (contraseña débil) no destruyen prematuramente la sesión in_use abierta.
 *     - Registro válido crea coach activo, emailVerified=true, role='coach' (anti-mass-assignment aunque
 *       el payload envíe role='admin'), accessType='invited_trial', trialStatus='none' (inmune al cron
 *       de eliminación de trials) y devuelve JWT utilizable.
 *     - Reutilizar el enlace ya usado responde 410 INVITE_EXPIRED.
 *  6. Concesión manual de membresía gratuita de 1 año (POST /api/coaches/[id]/grant-membership):
 *     - Coach normal recibe 403; intento sobre admin recibe 403.
 *     - Admin concede 1 año gratis -> accessType='complimentary', subscriptionStatus='active',
 *       complimentaryMembershipExpiresAt = +1 año desde ahora, login exitoso (200).
 *     - Al vencer la fecha (simulada en pasado), login bloquea con 403 complimentaryExpired=true
 *       y desactiva la cuenta automáticamente.
 *  7. Limpieza total en finally: cero residuos en DB, cuentas reales intactas.
 *
 * Correr: cd apps/api && npx tsx tests/coach-invites.test.ts
 */
process.env.EMAIL_ENABLED = 'false';

import 'dotenv/config';
import crypto from 'crypto';
import { ObjectId } from 'mongodb';
import { NextRequest } from 'next/server';
import {
  connectDB,
  createDisposableCoach,
  registerCleanup,
  runCleanup,
  authedRequest,
  anonRequest,
  coachToken,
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

const emptyCtx = { params: Promise.resolve({}) };

async function main() {
  const { GET: listInvites, POST: createInvite } = await import(
    '../src/app/api/coaches/invite/route'
  );
  const { DELETE: revokeInvite } = await import(
    '../src/app/api/coaches/invite/[id]/route'
  );
  const { POST: validateInvite } = await import(
    '../src/app/api/coaches/invite/validate/route'
  );
  const { POST: abandonInvite } = await import(
    '../src/app/api/coaches/invite/abandon/route'
  );
  const { POST: registerWithInvite } = await import(
    '../src/app/api/coaches/invite/register/route'
  );
  const { POST: grantMembership } = await import(
    '../src/app/api/coaches/[id]/grant-membership/route'
  );
  const { POST: loginRoute } = await import('../src/app/api/auth/login/route');
  const { GET: meRoute } = await import('../src/app/api/auth/me/route');
  const { connectMongoose } = await import('../src/app/lib/database');
  const { hashToken } = await import('../src/app/lib/tokenHash');

  const { db, mongo } = await connectDB();
  await connectMongoose();

  const base = 'http://localhost:3001/api';

  try {
    const adminCoach = await createDisposableCoach(db);
    await db.collection('coaches').updateOne(
      { _id: adminCoach.id },
      { $set: { role: 'admin', emailHash: hashToken(`admin_${adminCoach.id.toString()}`) } }
    );
    const regularCoach = await createDisposableCoach(db);
    await db.collection('coaches').updateOne(
      { _id: regularCoach.id },
      { $set: { emailHash: hashToken(`regular_${regularCoach.id.toString()}`) } }
    );

    const adminJwt = coachToken(adminCoach.id.toString(), 'admin');
    const coachJwt = coachToken(regularCoach.id.toString(), 'coach');

    // ── 1. Control de acceso en /api/coaches/invite ──
    section('1. Control de acceso Admin-only en generación, listado y revocación de invitaciones');

    const unauthCreate = await createInvite(
      anonRequest(`${base}/coaches/invite`, 'POST', { label: 'Unauth' }),
      emptyCtx
    );
    check('POST /api/coaches/invite sin token → 401', unauthCreate.status === 401, `status=${unauthCreate.status}`);

    const coachCreate = await createInvite(
      authedRequest(`${base}/coaches/invite`, 'POST', coachJwt, { label: 'NoAdmin' }),
      emptyCtx
    );
    check('POST /api/coaches/invite como coach regular → 403', coachCreate.status === 403, `status=${coachCreate.status}`);

    const coachList = await listInvites(
      authedRequest(`${base}/coaches/invite`, 'GET', coachJwt),
      emptyCtx
    );
    check('GET /api/coaches/invite como coach regular → 403', coachList.status === 403, `status=${coachList.status}`);

    const createRes = await createInvite(
      authedRequest(`${base}/coaches/invite`, 'POST', adminJwt, { label: 'Test Coach Invite A' }),
      emptyCtx
    );
    const createJson = await createRes.json();
    check('POST /api/coaches/invite como admin → 201', createRes.status === 201 && createJson.success, `status=${createRes.status}`);
    check(
      'Cache-Control: private, no-store presente en respuesta',
      (createRes.headers.get('cache-control') || '').includes('no-store')
    );

    const inviteAId: string = createJson.data.id;
    const inviteALink: string = createJson.data.link;
    const tokenA = inviteALink.split('/register/invite/')[1] || '';
    registerCleanup('coachinvites', new ObjectId(inviteAId));

    check('Enlace generado tiene token hex de 64 caracteres', /^[a-f0-9]{64}$/i.test(tokenA), `len=${tokenA.length}`);

    const rawDocA = await db.collection('coachinvites').findOne({ _id: new ObjectId(inviteAId) });
    check(
      'SEC-15: tokenHash almacenado en DB y rawToken ausente en texto plano',
      Boolean(rawDocA) &&
        rawDocA?.tokenHash === hashToken(tokenA) &&
        !JSON.stringify(rawDocA).includes(tokenA)
    );

    const listRes = await listInvites(
      authedRequest(`${base}/coaches/invite`, 'GET', adminJwt),
      emptyCtx
    );
    const listJson = await listRes.json();
    check(
      'GET /api/coaches/invite (admin) → 200 y no expone tokenHash',
      listRes.status === 200 &&
        Array.isArray(listJson.data) &&
        !JSON.stringify(listJson).includes(rawDocA?.tokenHash || 'NOHASH')
    );

    // ── 2. Validación de un solo uso y rechazo en recarga/segunda pestaña ──
    section('2. Validación atómica (active → in_use) y bloqueo en segundo intento');

    const val1 = await validateInvite(
      anonRequest(`${base}/coaches/invite/validate`, 'POST', { token: tokenA }),
      emptyCtx
    );
    const val1Json = await val1.json();
    check(
      'Primera apertura /validate → 200 con sessionNonce',
      val1.status === 200 && /^[a-f0-9]{64}$/i.test(val1Json.data?.sessionNonce || '')
    );

    const nonceA: string = val1Json.data.sessionNonce;
    const docAfterOpen = await db.collection('coachinvites').findOne({ _id: new ObjectId(inviteAId) });
    check(
      'SEC-15: sessionNonceHash almacenado y sessionNonce plano ausente en DB',
      docAfterOpen?.status === 'in_use' &&
        docAfterOpen?.sessionNonceHash === hashToken(nonceA) &&
        !JSON.stringify(docAfterOpen).includes(nonceA)
    );

    const val2 = await validateInvite(
      anonRequest(`${base}/coaches/invite/validate`, 'POST', { token: tokenA }),
      emptyCtx
    );
    const val2Json = await val2.json();
    check(
      'Segunda apertura / recarga / compartir enlace → 410 INVITE_EXPIRED',
      val2.status === 410 && val2Json.code === 'INVITE_EXPIRED',
      `status=${val2.status} code=${val2Json.code}`
    );

    // ── 3. Cancelación / cierre de pestaña (sendBeacon text/plain) destruye enlace ──
    section('3. Abandono (cancelar o cerrar pestaña) destruye el enlace permanentemente');

    const abandonReq = new NextRequest(`${base}/coaches/invite/abandon`, {
      method: 'POST',
      headers: {
        'content-type': 'text/plain;charset=UTF-8',
        'x-forwarded-for': `test-abandon-${Date.now()}`,
      },
      body: JSON.stringify({ token: tokenA, sessionNonce: nonceA }),
    });
    const abandonRes = await abandonInvite(abandonReq, emptyCtx);
    check('POST /api/coaches/invite/abandon (text/plain beacon) → 200', abandonRes.status === 200);

    const docAfterAbandon = await db.collection('coachinvites').findOne({ _id: new ObjectId(inviteAId) });
    check('Estado en DB pasó a abandoned', docAfterAbandon?.status === 'abandoned', `status=${docAfterAbandon?.status}`);

    const regAbandoned = await registerWithInvite(
      anonRequest(`${base}/coaches/invite/register`, 'POST', {
        token: tokenA,
        sessionNonce: nonceA,
        firstName: 'Ghost',
        lastName: 'Coach',
        email: `ghost_${Date.now()}@test.local`,
        phone: '+15551234567',
        password: 'Password123',
      }),
      emptyCtx
    );
    check('Intentar registrarse tras abandonar → 410 INVITE_EXPIRED', regAbandoned.status === 410, `status=${regAbandoned.status}`);

    // ── 4. Registro completo sin Stripe + anti-mass-assignment + no reutilizable ──
    section('4. Registro completo de coach de prueba sin Stripe + protección de rol');

    const createResB = await createInvite(
      authedRequest(`${base}/coaches/invite`, 'POST', adminJwt, { label: 'Test Coach Invite B' }),
      emptyCtx
    );
    const createJsonB = await createResB.json();
    const inviteBId: string = createJsonB.data.id;
    const tokenB = (createJsonB.data.link as string).split('/register/invite/')[1] || '';
    registerCleanup('coachinvites', new ObjectId(inviteBId));

    const valB = await validateInvite(
      anonRequest(`${base}/coaches/invite/validate`, 'POST', { token: tokenB }),
      emptyCtx
    );
    const valBJson = await valB.json();
    const nonceB: string = valBJson.data.sessionNonce;

    const invitedEmail = `tdd_invited_coach_${Date.now()}_${crypto.randomBytes(3).toString('hex')}@test.local`;
    const invitedPassword = 'TrialPassword123!';

    // Error de validación NO debe destruir la sesión in_use de la pestaña abierta
    const badReg = await registerWithInvite(
      anonRequest(`${base}/coaches/invite/register`, 'POST', {
        token: tokenB,
        sessionNonce: nonceB,
        firstName: 'Ana',
        lastName: 'Prueba',
        email: invitedEmail,
        phone: '+15559876543',
        password: 'weak',
      }),
      emptyCtx
    );
    check('Error de formato (password débil) → 400 sin destruir sesión', badReg.status === 400, `status=${badReg.status}`);

    // Registro válido intentando inyectar role='admin' (debe ser ignorado)
    const goodReg = await registerWithInvite(
      anonRequest(`${base}/coaches/invite/register`, 'POST', {
        token: tokenB,
        sessionNonce: nonceB,
        firstName: 'Ana',
        lastName: 'Prueba',
        email: invitedEmail,
        phone: '+15559876543',
        password: invitedPassword,
        role: 'admin',
        contractAccepted: true,
        contractVersion: '1.0',
      }),
      emptyCtx
    );
    const goodRegJson = await goodReg.json();
    check(
      'Registro válido por invitación → 201 con JWT inmediato',
      goodReg.status === 201 && Boolean(goodRegJson.token),
      `status=${goodReg.status} msg=${goodRegJson.message}`
    );

    const newCoachId: string = goodRegJson.coach.id;
    registerCleanup('coaches', new ObjectId(newCoachId));

    const newCoachDoc = await db.collection('coaches').findOne({ _id: new ObjectId(newCoachId) });
    check(
      'Coach creado con role=coach, accessType=invited_trial, trialStatus=none, isActive=true, emailVerified=true',
      newCoachDoc?.role === 'coach' &&
        newCoachDoc?.accessType === 'invited_trial' &&
        newCoachDoc?.trialStatus === 'none' &&
        newCoachDoc?.isActive === true &&
        newCoachDoc?.emailVerified === true
    );

    // Reintentar usar el mismo enlace tras registro exitoso → 410
    const replayReg = await registerWithInvite(
      anonRequest(`${base}/coaches/invite/register`, 'POST', {
        token: tokenB,
        sessionNonce: nonceB,
        firstName: 'Otro',
        lastName: 'Intento',
        email: `other_${Date.now()}@test.local`,
        phone: '+15551112222',
        password: 'TrialPassword123',
      }),
      emptyCtx
    );
    check('Reutilizar enlace tras registro exitoso → 410 INVITE_EXPIRED', replayReg.status === 410, `status=${replayReg.status}`);

    // Verificar que /api/auth/me responde con accessType='invited_trial'
    const meBeforeGrant = await meRoute(
      authedRequest(`${base}/auth/me`, 'GET', goodRegJson.token),
      emptyCtx
    );
    const meBeforeJson = await meBeforeGrant.json();
    check(
      'GET /api/auth/me expone accessType=invited_trial para el nuevo coach',
      meBeforeGrant.status === 200 && meBeforeJson.data?.accessType === 'invited_trial'
    );

    // ── 5. Revocación manual por Admin ──
    section('5. Revocación manual de invitación activa por Admin');

    const createResC = await createInvite(
      authedRequest(`${base}/coaches/invite`, 'POST', adminJwt, { label: 'To Revoke' }),
      emptyCtx
    );
    const createJsonC = await createResC.json();
    const inviteCId: string = createJsonC.data.id;
    const tokenC = (createJsonC.data.link as string).split('/register/invite/')[1] || '';
    registerCleanup('coachinvites', new ObjectId(inviteCId));

    const revCoach = await revokeInvite(
      authedRequest(`${base}/coaches/invite/${inviteCId}`, 'DELETE', coachJwt),
      { params: Promise.resolve({ id: inviteCId }) }
    );
    check('DELETE /api/coaches/invite/[id] como coach regular → 403', revCoach.status === 403);

    const revAdmin = await revokeInvite(
      authedRequest(`${base}/coaches/invite/${inviteCId}`, 'DELETE', adminJwt),
      { params: Promise.resolve({ id: inviteCId }) }
    );
    check('DELETE /api/coaches/invite/[id] como admin → 200', revAdmin.status === 200);

    const valRevoked = await validateInvite(
      anonRequest(`${base}/coaches/invite/validate`, 'POST', { token: tokenC }),
      emptyCtx
    );
    check('Validar enlace revocado → 410 INVITE_EXPIRED', valRevoked.status === 410);

    // ── 6. Concesión manual de membresía gratuita por 1 año + vencimiento ──
    section('6. Concesión manual de membresía gratuita de 1 año y expiración en login');

    const grantByCoach = await grantMembership(
      authedRequest(`${base}/coaches/${newCoachId}/grant-membership`, 'POST', coachJwt),
      { params: Promise.resolve({ id: newCoachId }) }
    );
    check('POST /grant-membership por coach regular → 403', grantByCoach.status === 403);

    const grantOnAdmin = await grantMembership(
      authedRequest(`${base}/coaches/${adminCoach.id.toString()}/grant-membership`, 'POST', adminJwt),
      { params: Promise.resolve({ id: adminCoach.id.toString() }) }
    );
    check('POST /grant-membership sobre cuenta admin → 403', grantOnAdmin.status === 403);

    const grantOnStandardCoach = await grantMembership(
      authedRequest(`${base}/coaches/${regularCoach.id.toString()}/grant-membership`, 'POST', adminJwt),
      { params: Promise.resolve({ id: regularCoach.id.toString() }) }
    );
    check(
      'POST /grant-membership sobre asesor estándar (no invitado por enlace de 1 uso) → 403',
      grantOnStandardCoach.status === 403,
      `status=${grantOnStandardCoach.status}`
    );

    const beforeGrantTs = Date.now();
    const grantRes = await grantMembership(
      authedRequest(`${base}/coaches/${newCoachId}/grant-membership`, 'POST', adminJwt),
      { params: Promise.resolve({ id: newCoachId }) }
    );
    const grantJson = await grantRes.json();
    check('POST /grant-membership por admin → 200', grantRes.status === 200 && grantJson.success, `status=${grantRes.status}`);

    const expiresMs = new Date(grantJson.data?.complimentaryMembershipExpiresAt).getTime();
    const approxOneYearDays = (expiresMs - beforeGrantTs) / (1000 * 60 * 60 * 24);
    check(
      'Membresía activa con duración exacta de ~1 año (~365-366 días)',
      grantJson.data?.accessType === 'complimentary' &&
        grantJson.data?.subscriptionStatus === 'active' &&
        approxOneYearDays >= 364.5 &&
        approxOneYearDays <= 366.5,
      `days=${approxOneYearDays.toFixed(2)}`
    );

    // Login debe funcionar con la membresía gratuita activa
    const loginActive = await loginRoute(
      anonRequest(`${base}/auth/login`, 'POST', {
        email: invitedEmail,
        password: invitedPassword,
      }),
      emptyCtx
    );
    check('Login con membresía gratuita vigente → 200', loginActive.status === 200, `status=${loginActive.status}`);

    // Simular expiración de la membresía de 1 año en el pasado
    await db.collection('coaches').updateOne(
      { _id: new ObjectId(newCoachId) },
      { $set: { complimentaryMembershipExpiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000) } }
    );

    const loginExpired = await loginRoute(
      anonRequest(`${base}/auth/login`, 'POST', {
        email: invitedEmail,
        password: invitedPassword,
      }),
      emptyCtx
    );
    const loginExpiredJson = await loginExpired.json();
    check(
      'Login tras vencer membresía de 1 año → 403 complimentaryExpired=true',
      loginExpired.status === 403 && loginExpiredJson.complimentaryExpired === true,
      `status=${loginExpired.status}`
    );

    const expiredCoachDoc = await db.collection('coaches').findOne({ _id: new ObjectId(newCoachId) });
    check(
      'Coach vencido desactivado automáticamente (subscriptionStatus=canceled, isActive=false)',
      expiredCoachDoc?.subscriptionStatus === 'canceled' && expiredCoachDoc?.isActive === false
    );
  } finally {
    await runCleanup();
    await mongo.close();
  }
}

main()
  .catch((err) => {
    console.error('💥 Error fatal en coach-invites.test.ts:', err);
    failures++;
  })
  .finally(() => {
    console.log(`\n══════════════════════════════════════════════════════════`);
    console.log(`🎟️  COACH INVITES & 1-YEAR GRANT: ${passes} checks pasaron, ${failures} fallaron`);
    console.log(`══════════════════════════════════════════════════════════`);
    process.exit(failures > 0 ? 1 : 0);
  });
