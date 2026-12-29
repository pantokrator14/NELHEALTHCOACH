// apps/landing/src/lib/siteUrl.ts
// Normaliza el origen canónico de la landing (https://www.nelhealthcoach.com)
// evitando discrepancias non-www/www, trailing slashes, ?query o #hash en
// etiquetas canonical, sitemap.xml, robots.txt y Open Graph.

const DEFAULT_SITE_URL = 'https://www.nelhealthcoach.com';

export function getCanonicalSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL)
    .trim()
    .replace(/\/+$/, '');
  // En producción nelhealthcoach.com redirige a www.nelhealthcoach.com:
  // normalizamos al host canónico www para evitar cadenas de redirección en GSC.
  if (raw === 'https://nelhealthcoach.com' || raw === 'http://nelhealthcoach.com') {
    return DEFAULT_SITE_URL;
  }
  return raw;
}

export const SITE_URL = getCanonicalSiteUrl();

export function buildCanonicalUrl(asPath?: string): string {
  const cleanPath = (asPath || '/').split('#')[0].split('?')[0];
  if (!cleanPath || cleanPath === '/') {
    return `${SITE_URL}/`;
  }
  const withoutTrailing = cleanPath.replace(/\/+$/, '');
  return `${SITE_URL}${withoutTrailing.startsWith('/') ? withoutTrailing : `/${withoutTrailing}`}`;
}
