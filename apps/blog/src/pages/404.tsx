// apps/blog/src/pages/404.tsx
// Página 404 personalizada del blog (SEO-friendly: HTTP 404 + noindex, follow).

import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { LANDING_URL, landingHomeUrl } from '@/lib/links';
import { localizedPath } from '@/lib/seo';
import { normalizeLang } from '@/lib/utils';

type LangKey = 'es' | 'en' | 'fr' | 'it' | 'pt' | 'de';

const COPY: Record<
  LangKey,
  {
    pageTitle: string;
    badge: string;
    title: string;
    description: string;
    blogHomeCta: string;
    landingCta: string;
  }
> = {
  es: {
    pageTitle: '404 · Artículo no encontrado | Blog NELHEALTHCOACH',
    badge: 'Error 404',
    title: 'Página no encontrada',
    description:
      'El artículo o la página que buscas no existe o fue movida. Explora todos nuestros artículos publicados o vuelve a la web principal.',
    blogHomeCta: 'Ver artículos del Blog',
    landingCta: 'Ir a NELHEALTHCOACH',
  },
  en: {
    pageTitle: '404 · Post Not Found | NELHEALTHCOACH Blog',
    badge: 'Error 404',
    title: 'Page not found',
    description:
      'The article or page you are looking for does not exist or has been moved. Browse all published articles or return to the main website.',
    blogHomeCta: 'Browse Blog Articles',
    landingCta: 'Go to NELHEALTHCOACH',
  },
  fr: {
    pageTitle: '404 · Article introuvable | Blog NELHEALTHCOACH',
    badge: 'Erreur 404',
    title: 'Page introuvable',
    description:
      'L’article ou la page recherché n’existe pas ou a été déplacé. Découvrez tous nos articles publiés ou revenez au site principal.',
    blogHomeCta: 'Voir les articles du Blog',
    landingCta: 'Aller sur NELHEALTHCOACH',
  },
  it: {
    pageTitle: '404 · Articolo non trovato | Blog NELHEALTHCOACH',
    badge: 'Errore 404',
    title: 'Pagina non trovata',
    description:
      'L’articolo o la pagina che cerchi non esiste o è stato spostato. Sfoglia gli articoli pubblicati o torna al sito principale.',
    blogHomeCta: 'Vedi articoli del Blog',
    landingCta: 'Vai su NELHEALTHCOACH',
  },
  pt: {
    pageTitle: '404 · Artigo não encontrado | Blog NELHEALTHCOACH',
    badge: 'Erro 404',
    title: 'Página não encontrada',
    description:
      'O artigo ou página que você procura não existe ou foi movido. Explore todos os artigos publicados ou volte ao site principal.',
    blogHomeCta: 'Ver artigos do Blog',
    landingCta: 'Ir para NELHEALTHCOACH',
  },
  de: {
    pageTitle: '404 · Artikel nicht gefunden | NELHEALTHCOACH Blog',
    badge: 'Fehler 404',
    title: 'Seite nicht gefunden',
    description:
      'Der gesuchte Artikel oder die Seite existiert nicht oder wurde verschoben. Durchstöbere alle veröffentlichten Artikel oder kehre zur Hauptseite zurück.',
    blogHomeCta: 'Blog-Artikel ansehen',
    landingCta: 'Zu NELHEALTHCOACH',
  },
};

export default function Custom404() {
  const { i18n } = useTranslation();
  const lang = normalizeLang(i18n.language) as LangKey;
  const copy = COPY[lang] ?? COPY.es;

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
              href={localizedPath('/', lang)}
              className="w-full py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm transition text-center"
            >
              {copy.blogHomeCta}
            </Link>
            <a
              href={landingHomeUrl(LANDING_URL, lang)}
              className="w-full py-3 px-4 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium transition text-center"
            >
              {copy.landingCta}
            </a>
          </nav>
        </div>
      </main>
    </>
  );
}
