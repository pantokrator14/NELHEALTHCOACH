// apps/blog/src/lib/links.ts
// Enlaces del blog hacia la landing (app externa del monorepo).
// En producción el host canónico de la landing es https://www.nelhealthcoach.com
// (nelhealthcoach.com redirige a www). Se puede sobreescribir con NEXT_PUBLIC_LANDING_URL.

const RAW_LANDING_URL = (
  process.env.NEXT_PUBLIC_LANDING_URL || 'https://www.nelhealthcoach.com'
)
  .trim()
  .replace(/\/+$/, '');

/** Base canónica de la landing, sin slash final. */
export const LANDING_URL =
  RAW_LANDING_URL === 'https://nelhealthcoach.com' ||
  RAW_LANDING_URL === 'http://nelhealthcoach.com'
    ? 'https://www.nelhealthcoach.com'
    : RAW_LANDING_URL;

/** URL principal de la landing preservando el idioma activo si difiere de 'es'. */
export function landingHomeUrl(base: string = LANDING_URL, lang: string = 'es'): string {
  const clean = base.replace(/\/+$/, '');
  return lang && lang !== 'es' ? `${clean}/?lang=${encodeURIComponent(lang)}` : clean;
}

/**
 * URL de la sesión gratuita: sección de contacto de la landing con el
 * formulario abierto automáticamente (?sesion=1) y scroll al ancla.
 */
export function landingContactUrl(base: string = LANDING_URL, lang: string = 'es'): string {
  const clean = base.replace(/\/+$/, '');
  const langParam = lang && lang !== 'es' ? `lang=${encodeURIComponent(lang)}&` : '';
  return `${clean}/?${langParam}sesion=1#contacto`;
}
