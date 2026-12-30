// apps/landing/src/pages/404.tsx
// Página 404 personalizada de la landing (SEO-friendly: HTTP 404 + noindex, follow).

import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';

type LangKey = 'es' | 'en' | 'fr' | 'it' | 'pt' | 'de';

const COPY: Record<
  LangKey,
  {
    pageTitle: string;
    badge: string;
    title: string;
    description: string;
    homeCta: string;
    helpCta: string;
    blogCta: string;
  }
> = {
  es: {
    pageTitle: '404 · Página no encontrada | NELHEALTHCOACH',
    badge: 'Error 404',
    title: 'Página no encontrada',
    description:
      'La página que buscas no existe, cambió de dirección o fue retirada. Puedes volver al inicio o explorar nuestra ayuda y blog.',
    homeCta: 'Volver al inicio',
    helpCta: 'Centro de Ayuda',
    blogCta: 'Ir al Blog',
  },
  en: {
    pageTitle: '404 · Page Not Found | NELHEALTHCOACH',
    badge: 'Error 404',
    title: 'Page not found',
    description:
      'The page you are looking for does not exist, moved, or is no longer available. Return home or visit our Help Center and Blog.',
    homeCta: 'Back to Home',
    helpCta: 'Help Center',
    blogCta: 'Visit the Blog',
  },
  fr: {
    pageTitle: '404 · Page introuvable | NELHEALTHCOACH',
    badge: 'Erreur 404',
    title: 'Page introuvable',
    description:
      'La page que vous recherchez n’existe pas ou a été déplacée. Revenez à l’accueil ou consultez notre Centre d’aide et notre Blog.',
    homeCta: 'Retour à l’accueil',
    helpCta: 'Centre d’aide',
    blogCta: 'Aller au Blog',
  },
  it: {
    pageTitle: '404 · Pagina non trovata | NELHEALTHCOACH',
    badge: 'Errore 404',
    title: 'Pagina non trovata',
    description:
      'La pagina che cerchi non esiste o è stata spostata. Torna alla home oppure visita il Centro Assistenza e il Blog.',
    homeCta: 'Torna alla home',
    helpCta: 'Centro Assistenza',
    blogCta: 'Vai al Blog',
  },
  pt: {
    pageTitle: '404 · Página não encontrada | NELHEALTHCOACH',
    badge: 'Erro 404',
    title: 'Página não encontrada',
    description:
      'A página que você procura não existe ou foi movida. Volte ao início ou acesse nossa Central de Ajuda e o Blog.',
    homeCta: 'Voltar ao início',
    helpCta: 'Central de Ajuda',
    blogCta: 'Ir para o Blog',
  },
  de: {
    pageTitle: '404 · Seite nicht gefunden | NELHEALTHCOACH',
    badge: 'Fehler 404',
    title: 'Seite nicht gefunden',
    description:
      'Die gesuchte Seite existiert nicht oder wurde verschoben. Kehre zur Startseite zurück oder besuche unser Hilfe-Center und den Blog.',
    homeCta: 'Zur Startseite',
    helpCta: 'Hilfe-Center',
    blogCta: 'Zum Blog',
  },
};

function resolveLang(raw?: string): LangKey {
  const base = (raw || 'es').toLowerCase().split('-')[0];
  if (base === 'en' || base === 'fr' || base === 'it' || base === 'pt' || base === 'de') {
    return base;
  }
  return 'es';
}

export default function Custom404() {
  const { i18n } = useTranslation();
  const lang = resolveLang(i18n.language);
  const copy = COPY[lang];
  const blogUrl = process.env.NEXT_PUBLIC_BLOG_URL || 'https://blog.nelhealthcoach.com';

  return (
    <>
      <Head>
        <title>{copy.pageTitle}</title>
        <meta name="robots" content="noindex, follow" />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-white/20 p-6 sm:p-8 text-center">
          <div className="flex justify-center mb-5">
            <div className="relative w-48 h-16">
              <Image
                src="/images/logo.png"
                alt="NELHEALTHCOACH"
                fill
                sizes="192px"
                className="object-contain"
                priority
              />
            </div>
          </div>

          <div className="mx-auto w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
            <span className="text-xl font-bold text-blue-600">404</span>
          </div>

          <div className="mb-3">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
              {copy.badge}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-blue-700 mb-2">{copy.title}</h1>
          <p className="text-sm text-gray-600 leading-relaxed mb-6">{copy.description}</p>

          <nav className="flex flex-col gap-3">
            <Link
              href={lang === 'es' ? '/' : `/?lang=${lang}`}
              className="w-full py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm transition text-center"
            >
              {copy.homeCta}
            </Link>
            <Link
              href={lang === 'es' ? '/ayuda' : `/ayuda?lang=${lang}`}
              className="w-full py-3 px-4 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium transition text-center"
            >
              {copy.helpCta}
            </Link>
            <a
              href={lang === 'es' ? blogUrl : `${blogUrl.replace(/\/+$/, '')}/?lang=${lang}`}
              className="w-full py-2.5 px-4 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-medium transition text-center"
            >
              {copy.blogCta}
            </a>
          </nav>
        </div>
      </main>
    </>
  );
}
