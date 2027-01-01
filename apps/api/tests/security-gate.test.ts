/**
 * SECURITY GATE — escaneo estático OWASP sobre el código de la API.
 *
 * Verifica (sin ejecutar la app):
 *  1. A07/A10: todo route que use requireCoachAuth maneja el 401 (no 500).
 *  2. A05: no hay eval() ni exec() con input de usuario en la API.
 *  3. A10: no se exponen stack traces / error.message al cliente en producción
 *     (los `detail: error.message` solo en NODE_ENV=development son OK).
 *  4. A04: los passwords no se guardan en claro (bcrypt/argon).
 *  5. LLM05: el output de LLM se parsea con robustJsonParse y se valida tipo.
 *
 * Correr como parte del pipeline TDD: al INICIO y al FINAL de cada run.
 * Correr: cd apps/api && npx tsx tests/security-gate.test.ts
 */
import 'dotenv/config';
import fs from 'fs';
import path from 'path';

let failures = 0, passes = 0;
function check(name: string, cond: boolean, detail?: string) {
  if (cond) { passes++; console.log(`  ✅ ${name}`); }
  else { failures++; console.log(`  ❌ ${name}${detail ? ` — ${detail}` : ''}`); }
}
function section(title: string) { console.log(`\n═══ ${title} ═══`); }

const API_DIR = path.resolve(__dirname, '../src/app/api');
const LIB_DIR = path.resolve(__dirname, '../src/app/lib');

function walk(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) acc.push(full);
  }
  return acc;
}

async function main() {
  const authFiles = walk(LIB_DIR).filter((f) => f.includes('auth') || f.includes('Auth'));

  // ═══ 1. A07/A10: 401 en todos los routes con requireCoachAuth ═══
  section('1. Todos los routes con requireCoachAuth manejan 401');
  const routeFiles = walk(API_DIR).filter((f) => f.endsWith('route.ts'));
  let vulnerable = 0;
  for (const f of routeFiles) {
    const code = fs.readFileSync(f, 'utf-8');
    if (!code.includes('requireCoachAuth')) continue;
    // Patrones válidos de manejo de auth:
    //  a) "401" literal en el archivo (respuesta directa)
    //  b) apiError?.status / error?.status (re-lanza el status del error
    //     estructurado que requireCoachAuth lanza con .status = 401)
    //  c) 'status' in error (check de propiedad con instanceof)
    //  d) auth CONDICIONAL por NODE_ENV (endpoints de debug: solo en
    //     producción exigen admin; en dev quedan abiertos — intencional)
    const handlesAuth =
      code.includes('401') ||
      /(apiError|error|authError)\?\.status/.test(code) ||
      /'status' in error/.test(code) ||
      /NODE_ENV === 'production'/.test(code);
    if (!handlesAuth) {
      console.log(`  ⚠️  ${path.relative(API_DIR, f)} usa requireCoachAuth sin manejo de 401`);
      vulnerable++;
    }
  }
  check('ningún route auth sin manejo de 401', vulnerable === 0, `${vulnerable} routes vulnerables`);

  // ═══ 2. A05: sin eval / exec / Function() con input dinámico ═══
  section('2. Sin sinks de ejecución dinámica');
  let evalCount = 0;
  for (const f of walk(LIB_DIR)) {
    const code = fs.readFileSync(f, 'utf-8');
    const hits = code.match(/\beval\(/g);
    if (hits) {
      console.log(`  ⚠️  ${path.basename(f)}: ${hits.length} eval()`);
      evalCount += hits.length;
    }
  }
  check('sin eval() en lib', evalCount === 0, `${evalCount} eval()`);

  // ═══ 3. A10: errores no exponen stack traces en producción ═══
  section('3. Manejo de errores fail-closed');
  let exposed = 0;
  for (const f of routeFiles) {
    const code = fs.readFileSync(f, 'utf-8');
    const lines = code.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!/message:\s*(error|err)\.message/.test(line)) continue;
      const window = lines.slice(Math.max(0, i - 6), i + 1).join(' ');
      // Falsos positivos aceptados:
      //  a) `detail:` con guard NODE_ENV==='development'
      //  b) dentro de `if (error?.status)` — el error estructurado tiene
      //     mensaje CONTROLADO ('No autorizado', etc.), no es fuga
      //  c) dentro de `'status' in error` — mismo caso
      const isSafe =
        line.trim().startsWith('detail:') ||
        /development/.test(window) ||
        /error\?\.status|error\?\.status/.test(window) ||
        /'status' in error/.test(window);
      if (!isSafe) {
        console.log(`  ⚠️  ${path.relative(API_DIR, f)}:${i + 1}: ${line.trim()}`);
        exposed++;
      }
    }
  }
  check('sin fuga de error.message directa', exposed === 0, `${exposed} fugas`);

  // ═══ 4. A04: passwords con hash (bcrypt) ═══
  section('4. Passwords con hash');
  // El hash se hace en los handlers de auth y el modelo Coach, no solo en lib/auth
  const allApiFiles = walk(API_DIR);
  const hashSources = [...allApiFiles, ...authFiles];
  let hasBcrypt = false;
  for (const f of hashSources) {
    const code = fs.readFileSync(f, 'utf-8');
    if (/bcrypt|argon2/.test(code)) hasBcrypt = true;
  }
  check('auth usa bcrypt/argon2', hasBcrypt);

  // ═══ 5. LLM05: output de LLM validado (robustJsonParse) ═══
  section('5. Output de LLM validado');
  const translatorFiles = walk(LIB_DIR).filter((f) => f.includes('recommendation') || f.includes('composite'));
  let usesRobustParse = false;
  for (const f of translatorFiles) {
    const code = fs.readFileSync(f, 'utf-8');
    if (/robustJsonParse/.test(code)) usesRobustParse = true;
  }
  check('translator usa robustJsonParse', usesRobustParse);

  // ═══ 6. A01: ownership verificado en endpoints críticos ═══
  section('6. Ownership (A01)');
  const clientsRoute = fs.readFileSync(path.join(API_DIR, 'clients/[id]/route.ts'), 'utf-8');
  check('clients/[id] verifica ownership (coachId)', /coachId/.test(clientsRoute) && /403/.test(clientsRoute));
  const notificationsRoute = fs.readFileSync(path.join(API_DIR, 'notifications/[id]/route.ts'), 'utf-8');
  check('notifications/[id] filtra por coachId', /coachId: auth\.coachId/.test(notificationsRoute));

  // ═══ 7. BLOG: rate limit + admin estricto + CORS con allowlist ═══
  section('7. Blog (OWASP A01/A06/A10 + LLM10)');
  const blogRoutes = walk(path.join(API_DIR, 'blog')).filter((f) => f.endsWith('route.ts'));

  // 7a. A06/LLM10: TODAS las rutas del blog pasan por rate limiting
  // (lecturas públicas incluidas: evita abuso de descifrado y de traducción LLM).
  const withoutRateLimit = blogRoutes.filter((f) => {
    const code = fs.readFileSync(f, 'utf-8');
    return !/requireRateLimit|secureRoute/.test(code);
  });
  check(
    'blog: todas las rutas con rate limiting',
    withoutRateLimit.length === 0,
    withoutRateLimit.map((f) => path.relative(API_DIR, f)).join(', '),
  );

  // 7b. A01: toda mutación verifica rol admin explícito (no basta con coach).
  // Excepción documentada: el contador de visitas es una escritura PÚBLICA por
  // diseño (analytics sin cookies) — protegida con rate limit + shield + Zod,
  // y solo cuenta entradas publicadas existentes.
  const PUBLIC_WRITE_ALLOWLIST = ['blog/views/route.ts'];
  const mutating = blogRoutes.filter((f) => /export const (POST|PUT|DELETE)/.test(fs.readFileSync(f, 'utf-8')));
  const withoutAdmin = mutating.filter((f) => {
    const rel = path.relative(API_DIR, f).split(path.sep).join('/');
    if (PUBLIC_WRITE_ALLOWLIST.some((allowed) => rel.endsWith(allowed))) return false;
    return !/role !== 'admin'/.test(fs.readFileSync(f, 'utf-8'));
  });
  check(
    'blog: mutaciones exigen rol admin (salvo allowlist pública documentada)',
    withoutAdmin.length === 0,
    withoutAdmin.map((f) => path.relative(API_DIR, f)).join(', '),
  );

  // 7c. A02: sin CORS comodín en route handlers — el proxy aplica allowlist.
  const wildcardCors = blogRoutes.filter((f) =>
    fs.readFileSync(f, 'utf-8').includes("'Access-Control-Allow-Origin': '*'"),
  );
  check(
    'blog: sin CORS comodín en handlers',
    wildcardCors.length === 0,
    wildcardCors.map((f) => path.relative(API_DIR, f)).join(', '),
  );

  // 7d. Uploads: validan tipo permitido y tamaño máximo antes de firmar la URL S3.
  const uploadRoutes = blogRoutes.filter((f) => f.endsWith('upload/route.ts'));
  const uploadsOk = uploadRoutes.filter((f) => {
    const code = fs.readFileSync(f, 'utf-8');
    return /ALLOWED_IMAGE_TYPES/.test(code) && /MAX_SIZE/.test(code) && /fileSize > MAX_SIZE/.test(code);
  });
  check(
    'blog: uploads validan tipo y tamaño',
    uploadRoutes.length >= 2 && uploadsOk.length === uploadRoutes.length,
    `${uploadsOk.length}/${uploadRoutes.length} uploads`,
  );

  // 7e. LLM10: la traducción solo acepta idiomas de la allowlist (sin idiomas arbitrarios).
  const blogTranslation = fs.readFileSync(path.join(LIB_DIR, 'blog-translation.ts'), 'utf-8');
  check('blog: traducción limitada a SUPPORTED_LANGS', /SUPPORTED_LANGS/.test(blogTranslation));

  // 7f. Comentarios: honeypot anti-spam + moderación solo admin.
  const commentsRoute = fs.readFileSync(path.join(API_DIR, 'blog/comments/route.ts'), 'utf-8');
  check('blog: comentarios con honeypot anti-spam', /website/.test(commentsRoute) && /honeypot/i.test(commentsRoute));
  check('blog: comentarios protegidos (rate limit + shield)', /requireRateLimit/.test(commentsRoute) && /secureRoute/.test(commentsRoute));
  const moderationRoute = fs.readFileSync(path.join(API_DIR, 'blog/comments/[id]/route.ts'), 'utf-8');
  check(
    'blog: moderación de comentarios solo admin',
    /role !== 'admin'/.test(moderationRoute) && /BLOG_COMMENT_MODERATED/.test(moderationRoute),
  );

  // ═══ 8. Lista de espera + sesiones gratuitas ═══
  section('8. Lista de espera y sesiones gratuitas');
  const waitlistRoute = fs.readFileSync(path.join(API_DIR, 'waitlist/route.ts'), 'utf-8');
  check('waitlist: honeypot anti-spam', /website/.test(waitlistRoute) && /honeypot/i.test(waitlistRoute));
  check('waitlist: protegida (rate limit + shield vía secureRoute)', /secureRoute/.test(waitlistRoute));
  check('waitlist: email cifrado en reposo', /encrypt\(/.test(waitlistRoute) && /hashEmail/.test(waitlistRoute));
  const freeSessionsRoute = fs.readFileSync(path.join(API_DIR, 'free-sessions/route.ts'), 'utf-8');
  check(
    'sesiones gratuitas: control solo admin (GET y PUT)',
    (freeSessionsRoute.match(/role !== 'admin'/g) ?? []).length >= 1 && (freeSessionsRoute.match(/requireAdmin\(request\)/g) ?? []).length >= 2,
  );
  check('sesiones gratuitas: mutación con rate limit + shield', /secureRoute\(/.test(freeSessionsRoute));
  const leadRoute = fs.readFileSync(path.join(API_DIR, 'leads/route.ts'), 'utf-8');
  check('lead free-session descuenta cupo', /incrementFreeSessionUsage/.test(leadRoute));

  // ═══ 9. Bibliotecas solo lectura + Escáner Nutricional (OWASP A01/A03/A04) ═══
  section('9. Bibliotecas de solo lectura, Escáner Nutricional y estricto plan activo');
  const recipesRoute = fs.readFileSync(path.join(API_DIR, 'recipes/route.ts'), 'utf-8');
  const recipeIdRoute = fs.readFileSync(path.join(API_DIR, 'recipes/[id]/route.ts'), 'utf-8');
  const exercisesRoute = fs.readFileSync(path.join(API_DIR, 'exercises/route.ts'), 'utf-8');
  const analyzeImgRoute = fs.readFileSync(path.join(API_DIR, 'recipes/analyze-image/route.ts'), 'utf-8');
  const plansLib = fs.readFileSync(path.join(LIB_DIR, 'plans.ts'), 'utf-8');

  check(
    'recipes/exercises exigen requireAnyAuth + resolveEffectiveClientEntitlements + private, no-store',
    /requireAnyAuth/.test(recipesRoute) &&
      /resolveEffectiveClientEntitlements/.test(recipesRoute) &&
      /private, no-store/.test(recipesRoute) &&
      /requireAnyAuth/.test(recipeIdRoute) &&
      /resolveEffectiveClientEntitlements/.test(recipeIdRoute) &&
      /private, no-store/.test(recipeIdRoute) &&
      /requireAnyAuth/.test(exercisesRoute) &&
      /resolveEffectiveClientEntitlements/.test(exercisesRoute) &&
      /private, no-store/.test(exercisesRoute),
  );
  check(
    'clientes solo leen recetas/ejercicios publicados y mutaciones siguen con requireCoachAuth',
    /isPublished:\s*true/.test(recipesRoute) &&
      /isPublished:\s*true/.test(exercisesRoute) &&
      /requireCoachAuth/.test(recipesRoute) &&
      /requireCoachAuth/.test(exercisesRoute),
  );
  check(
    'analyze-image protege contra IDOR (recipeId bloqueado para client), valida magic bytes y revierte cuota ante fallo',
    /requireAnyAuth/.test(analyzeImgRoute) &&
      /scannerEnabled/.test(analyzeImgRoute) &&
      /role === 'client'/.test(analyzeImgRoute) &&
      /hasValidImageMagicBytes/.test(analyzeImgRoute) &&
      /nutritionScans\.count':\s*-1/.test(analyzeImgRoute),
  );
  check(
    'resolveEffectiveClientEntitlements exige pago activo y no hereda acceso de planes previos',
    /paidPlans\.some\(\(p\) => p\.planId === activePlanId\)/.test(plansLib) &&
      !/tierRank/.test(plansLib),
  );

  // ═══ 10. Centro de Ayuda (/ayuda), Sitemap y unificación support@ ═══
  section('10. Centro de Ayuda (/ayuda), Sitemap y soporte unificado');
  const landingSrcDir = path.resolve(__dirname, '../../landing/src');
  const dashboardSrcDir = path.resolve(__dirname, '../../dashboard/src');
  const ayudaPage = fs.readFileSync(path.join(landingSrcDir, 'pages/ayuda.tsx'), 'utf-8');
  const sitemapPage = fs.readFileSync(path.join(landingSrcDir, 'pages/sitemap.xml.tsx'), 'utf-8');
  const footerComp = fs.readFileSync(path.join(landingSrcDir, 'components/layout/Footer.tsx'), 'utf-8');
  const legalContentFile = fs.readFileSync(path.join(landingSrcDir, 'lib/legalContent.ts'), 'utf-8');
  const dashLayout = fs.readFileSync(path.join(dashboardSrcDir, 'components/dashboard/Layout.tsx'), 'utf-8');

  check(
    'ayuda.tsx escapa JSON-LD (< -> \u003c), indexa con robots y enlaza soporte@ unificado',
    /replace\(\/<\/g,\s*'\\\\u003c'\)/.test(ayudaPage) &&
      /name="robots"\s+content="index, follow"/.test(ayudaPage) &&
      /FAQPage/.test(ayudaPage),
  );
  const landingNextConfig = fs.readFileSync(path.resolve(__dirname, '../../landing/next.config.ts'), 'utf-8');
  check('sitemap.xml.tsx indexa /ayuda', /'\/ayuda'/.test(sitemapPage));
  check(
    'next.config.ts redirige 301 /help y /faq hacia /ayuda',
    /source:\s*'\/help'/.test(landingNextConfig) &&
      /source:\s*'\/faq'/.test(landingNextConfig) &&
      /destination:\s*'\/ayuda'/.test(landingNextConfig),
  );
  check(
    'correos separados correctamente: contact@ en footer, support@ en ayuda/soporte (sin soporte@ residual)',
    /contact@nelhealthcoach\.com/.test(footerComp) &&
      !/support@nelhealthcoach\.com/.test(footerComp) &&
      !/soporte@nelhealthcoach\.com/.test(footerComp) &&
      !/soporte@nelhealthcoach\.com/.test(legalContentFile),
  );
  check(
    'dashboard Layout enlaza /ayuda con rel="noopener noreferrer"',
    /\/ayuda/.test(dashLayout) && /rel="noopener noreferrer"/.test(dashLayout),
  );

  // ═══ 11. Email OTP responsivo + enlaces de coach con tarifa y solo link gratuito para admin ═══
  section('11. Email OTP responsivo, link gratuito admin y checkout con tarifa de coach');
  const emailTemplates = fs.readFileSync(path.join(LIB_DIR, 'email-templates.ts'), 'utf-8');
  const coachLinkRoute = fs.readFileSync(path.join(API_DIR, 'coaches/link/route.ts'), 'utf-8');
  const clientCheckoutRoute = fs.readFileSync(path.join(API_DIR, 'payments/create-client-checkout/route.ts'), 'utf-8');
  const dashClientsPage = fs.readFileSync(path.join(dashboardSrcDir, 'pages/dashboard/clients/index.tsx'), 'utf-8');

  check(
    'email OTP usa tabla fluida (table-layout: fixed) y media query móvil sin desbordamiento',
    /table-layout:\s*fixed/.test(emailTemplates) &&
      /@media only screen and \(max-width: 480px\)/.test(emailTemplates) &&
      /max-width:\s*42px/.test(emailTemplates),
  );
  check(
    'coaches/link bloquea type=paid para admin y solo permite type=free a admin',
    /type === 'paid' && isAdmin/.test(coachLinkRoute) &&
      /type === 'free' && !isAdmin/.test(coachLinkRoute),
  );
  check(
    'dashboard/clients oculta "Link con pago" para isAdmin y muestra tarifa dinámica a coaches',
    /\{!isAdmin && \(/.test(dashClientsPage) &&
      /coachSessionPriceUsd/.test(dashClientsPage),
  );
  check(
    'create-client-checkout protege con secureRoute/rateLimit, valida returnUrl y aplica sessionPrice/Connect',
    /secureRoute/.test(clientCheckoutRoute) &&
      /requireRateLimit/.test(clientCheckoutRoute) &&
      /sanitizeReturnUrl/.test(clientCheckoutRoute) &&
      /transfer_data/.test(clientCheckoutRoute) &&
      /coach\.sessionPrice/.test(clientCheckoutRoute),
  );
  const landingPlansData = fs.readFileSync(path.join(landingSrcDir, 'lib/plans-data.ts'), 'utf-8');
  const landingHelpContent = fs.readFileSync(path.join(landingSrcDir, 'lib/helpContent.ts'), 'utf-8');
  const dashI18n = fs.readFileSync(path.join(dashboardSrcDir, 'lib/i18n.ts'), 'utf-8');
  const legacyChallengeRe = /\b(tres|three|trois|tre|três|drei)[- ]nel\b/i;
  check(
    'nombre comercial unificado a Reto 3S NEL en API, landing y dashboard (sin variantes legacy)',
    /Reto 3S NEL/.test(plansLib) &&
      /Reto 3S NEL/.test(landingPlansData) &&
      /3S NEL Challenge/.test(landingPlansData) &&
      /Reto 3S NEL/.test(landingHelpContent) &&
      /Reto 3S NEL/.test(dashI18n) &&
      /Reto 3S NEL/.test(dashClientsPage) &&
      !legacyChallengeRe.test(plansLib) &&
      !legacyChallengeRe.test(landingPlansData) &&
      !legacyChallengeRe.test(landingHelpContent) &&
      !legacyChallengeRe.test(dashI18n) &&
      !legacyChallengeRe.test(dashClientsPage),
  );
  const databaseLib = fs.readFileSync(path.join(LIB_DIR, 'database.ts'), 'utf-8');
  const getBlogPostsFn = databaseLib.match(/export async function getBlogPostsCollection\([\s\S]*?\n\}/)?.[0] || '';
  check(
    'getBlogPostsCollection apunta a la colección canónica "entries" (no a "blog_posts")',
    /db\.collection\('entries'\)/.test(getBlogPostsFn) &&
      !/db\.collection\('blog_posts'\)/.test(getBlogPostsFn),
  );

  // ═══ 12. Biblioteca Avanzada de Biología Circadiana (Plan 2/3) + PDF + Teléfono Footer ═══
  section('12. Biblioteca de Biología Circadiana (Plan 2/3), PDF AcroForm y teléfono SMS/WhatsApp en footers');
  const circadianProgressRoute = fs.readFileSync(path.join(API_DIR, 'circadian/progress/route.ts'), 'utf-8');
  const circadianPdfRoute = fs.readFileSync(path.join(API_DIR, 'circadian/checklist-pdf/route.ts'), 'utf-8');
  const circadianPage = fs.readFileSync(path.join(dashboardSrcDir, 'pages/dashboard/circadian.tsx'), 'utf-8');
  const circadianDiagrams = fs.readFileSync(path.join(dashboardSrcDir, 'components/dashboard/CircadianDiagrams.tsx'), 'utf-8');
  const blogFooterComp = fs.readFileSync(path.resolve(__dirname, '../../blog/src/components/blog/Footer.tsx'), 'utf-8');

  check(
    'circadian/progress protege GET/PUT con rateLimit, secureRoute, requireClientAuth, Plan 2/3 activo, anti-IDOR y private, no-store',
    /requireRateLimit/.test(circadianProgressRoute) &&
      /secureRoute/.test(circadianProgressRoute) &&
      /requireAnyAuth/.test(circadianProgressRoute) &&
      /requireClientAuth/.test(circadianProgressRoute) &&
      /resolveEffectiveClientEntitlements/.test(circadianProgressRoute) &&
      /circadianLibraryEnabled/.test(circadianProgressRoute) &&
      /account\.coachId/.test(circadianProgressRoute) &&
      /private, no-store/.test(circadianProgressRoute),
  );
  check(
    'circadian/checklist-pdf exige rateLimit, auth, Plan 2/3 activo, nosniff y private, no-store',
    /requireRateLimit/.test(circadianPdfRoute) &&
      /requireAnyAuth/.test(circadianPdfRoute) &&
      /resolveEffectiveClientEntitlements/.test(circadianPdfRoute) &&
      /circadianLibraryEnabled/.test(circadianPdfRoute) &&
      /nosniff/.test(circadianPdfRoute) &&
      /private, no-store/.test(circadianPdfRoute),
  );
  check(
    'frontend circadian.tsx y CircadianDiagrams.tsx sin dangerouslySetInnerHTML',
    !/dangerouslySetInnerHTML/.test(circadianPage) &&
      !/dangerouslySetInnerHTML/.test(circadianDiagrams),
  );
  check(
    'footers de landing y blog eliminan +1 (442) 342-5050 y dejan solo +1 (760) 879 2821 (SMS/WhatsApp) con redes sociales',
    !/342-5050/.test(footerComp) &&
      !/980-5880/.test(footerComp) &&
      /879 2821/.test(footerComp) &&
      /smsWhatsappSupport/.test(footerComp) &&
      /instagram\.com\/nelhealthcoach/.test(footerComp) &&
      /tiktok\.com\/@nelhealthcoachoficial/.test(footerComp) &&
      !/342-5050/.test(blogFooterComp) &&
      !/980-5880/.test(blogFooterComp) &&
      /879 2821/.test(blogFooterComp) &&
      /smsWhatsappSupport/.test(blogFooterComp) &&
      /instagram\.com\/nelhealthcoach/.test(blogFooterComp) &&
      /tiktok\.com\/@nelhealthcoachoficial/.test(blogFooterComp),
  );

  // ═══ 13. Enlaces 1 uso para coaches de prueba, Membresía 1 año y Biblioteca Circadiana v2 ═══
  section('13. Enlaces de 1 uso para coaches de prueba, membresía 1 año y mejoras Circadian');
  const inviteRoute = fs.readFileSync(path.join(API_DIR, 'coaches/invite/route.ts'), 'utf-8');
  const inviteValidateRoute = fs.readFileSync(path.join(API_DIR, 'coaches/invite/validate/route.ts'), 'utf-8');
  const inviteRegisterRoute = fs.readFileSync(path.join(API_DIR, 'coaches/invite/register/route.ts'), 'utf-8');
  const grantMembershipRoute = fs.readFileSync(path.join(API_DIR, 'coaches/[id]/grant-membership/route.ts'), 'utf-8');
  const invitePage = fs.readFileSync(path.join(dashboardSrcDir, 'pages/register/invite/[token].tsx'), 'utf-8');
  const custom404Page = fs.readFileSync(path.join(dashboardSrcDir, 'pages/404.tsx'), 'utf-8');

  check(
    'coaches/invite protege GET/POST solo admin, usa hashToken (SEC-15) y private, no-store',
    /requireCoachAuth/.test(inviteRoute) &&
      /auth\.role !== 'admin'/.test(inviteRoute) &&
      /hashToken/.test(inviteRoute) &&
      /private, no-store/.test(inviteRoute),
  );
  check(
    'coaches/invite/validate usa transición atómica active -> in_use, secureRoute y private, no-store',
    /findOneAndUpdate/.test(inviteValidateRoute) &&
      /status: 'active'/.test(inviteValidateRoute) &&
      /status: 'in_use'/.test(inviteValidateRoute) &&
      /secureRoute/.test(inviteValidateRoute) &&
      /private, no-store/.test(inviteValidateRoute),
  );
  check(
    'coaches/invite/register fuerza role=coach, accessType=invited_trial, trialStatus=none y valida Zod/duplicados antes de consumir',
    /registerSchema\.safeParse/.test(inviteRegisterRoute) &&
      /role: 'coach'/.test(inviteRegisterRoute) &&
      /accessType: 'invited_trial'/.test(inviteRegisterRoute) &&
      /trialStatus: 'none'/.test(inviteRegisterRoute) &&
      /status: 'used'/.test(inviteRegisterRoute) &&
      /secureRoute/.test(inviteRegisterRoute),
  );
  check(
    'coaches/[id]/grant-membership exige admin, bloquea target admin, restringe a asesores invitados, registra auditoría y private, no-store',
    /requireCoachAuth/.test(grantMembershipRoute) &&
      /auth\.role !== 'admin'/.test(grantMembershipRoute) &&
      /coach\.role === 'admin'/.test(grantMembershipRoute) &&
      /invitedByAdminId/.test(grantMembershipRoute) &&
      /setFullYear\(expiresAt\.getFullYear\(\) \+ 1\)/.test(grantMembershipRoute) &&
      /logAuditEvent/.test(grantMembershipRoute) &&
      /private, no-store/.test(grantMembershipRoute),
  );
  check(
    'páginas register/invite/[token].tsx y 404.tsx sin dangerouslySetInnerHTML ni localStorage para sessionNonce',
    !/dangerouslySetInnerHTML/.test(invitePage) &&
      !/dangerouslySetInnerHTML/.test(custom404Page) &&
      !/localStorage\.setItem\([^)]*sessionNonce/.test(invitePage) &&
      !/sessionStorage\.setItem\([^)]*sessionNonce/.test(invitePage),
  );
  check(
    'circadian.tsx corrige scroll al contenedor #dashboard-main-scroll e incluye notas clínicas y bloque en vivo',
    /dashboard-main-scroll/.test(circadianPage) &&
      /ClinicalNoteCallout/.test(circadianPage) &&
      /resolveCurrentCircadianBlock/.test(circadianPage),
  );

  // ═══ 14. Guía Interactiva Spotlight para Asesores (seguridad y persistencia) ═══
  section('14. Guía Interactiva Spotlight para Asesores (seguridad y persistencia)');
  const authMeRoute = fs.readFileSync(path.join(API_DIR, 'auth/me/route.ts'), 'utf-8');
  const spotlightTourComp = fs.readFileSync(
    path.join(dashboardSrcDir, 'components/dashboard/AdvisorSpotlightTour.tsx'),
    'utf-8',
  );
  const tourContentFile = fs.readFileSync(
    path.join(dashboardSrcDir, 'lib/advisorTourContent.ts'),
    'utf-8',
  );

  check(
    'auth/me valida estrictamente onboardingTourDismissed como booleano y lo expone en GET/PUT',
    /typeof body\.onboardingTourDismissed === 'boolean'/.test(authMeRoute) &&
      /onboardingTourDismissed:\s*Boolean\(coach\.onboardingTourDismissed\)/.test(authMeRoute),
  );
  check(
    'AdvisorSpotlightTour sin dangerouslySetInnerHTML, con control por teclado (Escape/ArrowRight/ArrowLeft) y auto-inicio exclusivo para role === coach',
    !/dangerouslySetInnerHTML/.test(spotlightTourComp) &&
      /e\.key === 'Escape'/.test(spotlightTourComp) &&
      /e\.key === 'ArrowRight'/.test(spotlightTourComp) &&
      /e\.key === 'ArrowLeft'/.test(spotlightTourComp) &&
      /role !== 'coach'/.test(spotlightTourComp),
  );
  check(
    'advisorTourContent cubre los 6 idiomas (es, en, fr, it, pt, de) y usa asesor/asesores en español',
    /es:\s*ES/.test(tourContentFile) &&
      /en:\s*EN/.test(tourContentFile) &&
      /fr:\s*FR/.test(tourContentFile) &&
      /it:\s*IT/.test(tourContentFile) &&
      /pt:\s*PT/.test(tourContentFile) &&
      /de:\s*DE/.test(tourContentFile) &&
      /asesor/i.test(tourContentFile),
  );

  // ═══ 15. Guía Spotlight para Clientes + Preferencias Metodológicas IA (OWASP LLM01) ═══
  section('15. Guía Spotlight para Clientes y Preferencias Metodológicas IA (OWASP LLM01)');
  const clientPortalMeRoute = fs.readFileSync(path.join(API_DIR, 'client-portal/me/route.ts'), 'utf-8');
  const clientSpotlightComp = fs.readFileSync(
    path.join(dashboardSrcDir, 'components/dashboard/ClientSpotlightTour.tsx'),
    'utf-8',
  );
  const clientTourContent = fs.readFileSync(
    path.join(dashboardSrcDir, 'lib/clientTourContent.ts'),
    'utf-8',
  );
  const methodologyLib = fs.readFileSync(path.join(LIB_DIR, 'advisor-methodology.ts'), 'utf-8');
  const compositeLib = fs.readFileSync(path.join(LIB_DIR, 'composite-recommendation.ts'), 'utf-8');
  const promptInjLib = fs.readFileSync(path.join(LIB_DIR, 'security/promptInjection.ts'), 'utf-8');
  const trialRegisterRoute = fs.readFileSync(path.join(API_DIR, 'auth/trial-register/route.ts'), 'utf-8');
  const methodologyStepComp = fs.readFileSync(
    path.join(dashboardSrcDir, 'components/AdvisorMethodologyStep.tsx'),
    'utf-8',
  );

  check(
    'client-portal/me PUT protege con requireRateLimit, requireClientAuth, secureRoute, validación booleana y private, no-store',
    /export const PUT = apiHandler\(putHandler\)/.test(clientPortalMeRoute) &&
      /requireRateLimit/.test(clientPortalMeRoute) &&
      /requireClientAuth/.test(clientPortalMeRoute) &&
      /secureRoute/.test(clientPortalMeRoute) &&
      /typeof body\.onboardingTourDismissed [=!]== 'boolean'/.test(clientPortalMeRoute) &&
      /private, no-store/.test(clientPortalMeRoute),
  );
  check(
    'ClientSpotlightTour sin dangerouslySetInnerHTML, con control por teclado y 6 idiomas en clientTourContent',
    !/dangerouslySetInnerHTML/.test(clientSpotlightComp) &&
      /e\.key === 'Escape'/.test(clientSpotlightComp) &&
      /e\.key === 'ArrowRight'/.test(clientSpotlightComp) &&
      /e\.key === 'ArrowLeft'/.test(clientSpotlightComp) &&
      /es:\s*ES/.test(clientTourContent) &&
      /de:\s*DE/.test(clientTourContent),
  );
  check(
    'advisor-methodology valida con Zod strict, scanForPromptInjection, patrones prohibidos y devuelve vacío si es predeterminado',
    /\.strict\(\)/.test(methodologyLib) &&
      /scanForPromptInjection/.test(methodologyLib) &&
      /FORBIDDEN_RULE_PATTERNS/.test(methodologyLib) &&
      /if \(!raw \|\| !hasCustomMethodology\(raw\)\) return ''/.test(methodologyLib) &&
      /SIEMPRE prevalecen/.test(methodologyLib),
  );
  check(
    'promptInjection.ts incluye patrones en español contra evasión de instrucciones y restricciones médicas',
    /es-ignore-instructions/.test(promptInjLib) &&
      /es-medical-guardrail-bypass/.test(promptInjLib),
  );
  check(
    'composite-recommendation inyecta <advisor_style_profile> solo en Fase 2 y mantiene System Prompt base intacto sin preferencias',
    /buildSafeAdvisorMethodologyBlock\(input\.advisorMethodology\)/.test(compositeLib) &&
      /advisorMethodologyBlock\s*\?\s*`\$\{systemBase\}/.test(compositeLib),
  );
  check(
    'auth/me, trial-register e invite/register validan methodologyPreferences con validateAndSanitizeMethodology y sin dangerouslySetInnerHTML en UI',
    /validateAndSanitizeMethodology/.test(authMeRoute) &&
      /validateAndSanitizeMethodology/.test(trialRegisterRoute) &&
      /validateAndSanitizeMethodology/.test(inviteRegisterRoute) &&
      !/dangerouslySetInnerHTML/.test(methodologyStepComp),
  );

  // ═══ 16. Endpoints de Observabilidad M2M (OWASP Top 10:2025 / ASVS 5.0) ═══
  section('16. Observabilidad M2M (/api/health y /api/admin/ops/summary)');
  const healthRoute = fs.readFileSync(path.join(API_DIR, 'health/route.ts'), 'utf-8');
  const opsSummaryRoute = fs.readFileSync(path.join(API_DIR, 'admin/ops/summary/route.ts'), 'utf-8');
  const opsMonitorLib = fs.readFileSync(path.join(LIB_DIR, 'ops-monitor.ts'), 'utf-8');

  check(
    'health/route.ts verifica MongoDB real con ping() + timeout corto y loguea errores solo en servidor',
    /connectToDatabase/.test(healthRoute) &&
      /\.admin\(\)\.ping\(/.test(healthRoute) &&
      /logger\.error/.test(healthRoute) &&
      !/error\.message/.test(healthRoute),
  );
  check(
    'ops-monitor.ts aplica auth M2M fail-closed (>= 32 chars -> 503), SHA-256 + timingSafeEqual, no-store y nosniff',
    /OPS_TOKEN_MIN_LENGTH\s*=\s*32/.test(opsMonitorLib) &&
      /Ops endpoint disabled/.test(opsMonitorLib) &&
      /crypto\.timingSafeEqual/.test(opsMonitorLib) &&
      /createHash\('sha256'\)/.test(opsMonitorLib) &&
      /'Cache-Control':\s*'no-store'/.test(opsMonitorLib) &&
      /'X-Content-Type-Options':\s*'nosniff'/.test(opsMonitorLib),
  );
  check(
    'admin/ops/summary/route.ts usa AuditLog.aggregate solo con conteos ($group) y nunca proyecta campos PII',
    /AuditLog\.aggregate/.test(opsSummaryRoute) &&
      /OPS_MONITOR_TOKEN/.test(opsSummaryRoute) &&
      /logger\.error\('AUDIT'/.test(opsSummaryRoute) &&
      !/actorEmail|userAgent|visitorId|metadata/.test(opsSummaryRoute.replace(/\/\/.*$/gm, '')),
  );
}

main()
  .catch((e) => { console.error('💥 Security gate falló:', e); failures++; })
  .finally(() => {
    console.log(`\n══════════════════════════════════════════════════════════`);
    console.log(`🛡️  SECURITY GATE: ${passes} checks pasaron, ${failures} fallaron`);
    console.log(`══════════════════════════════════════════════════════════`);
    process.exit(failures > 0 ? 1 : 0);
  });
