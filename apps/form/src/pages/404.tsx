// apps/form/src/pages/404.tsx
// Página 404 personalizada del formulario de clientes (privada: noindex, nofollow).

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
    formCta: string;
    landingCta: string;
  }
> = {
  es: {
    pageTitle: '404 · Página no encontrada | NELHEALTHCOACH',
    badge: 'Error 404',
    title: 'Página no encontrada',
    description:
      'El enlace que intentaste abrir no existe o ya no está disponible. Puedes volver al formulario o ir a la web principal.',
    formCta: 'Ir al formulario',
    landingCta: 'Ir a NELHEALTHCOACH',
  },
  en: {
    pageTitle: '404 · Page Not Found | NELHEALTHCOACH',
    badge: 'Error 404',
    title: 'Page not found',
    description:
      'The link you tried to open does not exist or is no longer available. Return to the form or visit the main website.',
    formCta: 'Go to Form',
    landingCta: 'Go to NELHEALTHCOACH',
  },
  fr: {
    pageTitle: '404 · Page introuvable | NELHEALTHCOACH',
    badge: 'Erreur 404',
    title: 'Page introuvable',
    description:
      'Le lien ouvert n’existe pas ou n’est plus disponible. Revenez au formulaire ou consultez le site principal.',
    formCta: 'Aller au formulaire',
    landingCta: 'Aller sur NELHEALTHCOACH',
  },
  it: {
    pageTitle: '404 · Pagina non trovata | NELHEALTHCOACH',
    badge: 'Errore 404',
    title: 'Pagina non trovata',
    description:
      'Il link che hai provato ad aprire non esiste o non è più disponibile. Torna al modulo o vai al sito principale.',
    formCta: 'Vai al modulo',
    landingCta: 'Vai su NELHEALTHCOACH',
  },
  pt: {
    pageTitle: '404 · Página não encontrada | NELHEALTHCOACH',
    badge: 'Erro 404',
    title: 'Página não encontrada',
    description:
      'O link que você tentou abrir não existe ou não está mais disponível. Volte ao formulário ou acesse o site principal.',
    formCta: 'Ir para o formulário',
    landingCta: 'Ir para NELHEALTHCOACH',
  },
  de: {
    pageTitle: '404 · Seite nicht gefunden | NELHEALTHCOACH',
    badge: 'Fehler 404',
    title: 'Seite nicht gefunden',
    description:
      'Der aufgerufene Link existiert nicht oder ist nicht mehr verfügbar. Kehre zum Formular zurück oder besuche die Hauptseite.',
    formCta: 'Zum Formular',
    landingCta: 'Zu NELHEALTHCOACH',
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
  const landingUrl = process.env.NEXT_PUBLIC_WEBSITE_URL || 'https://www.nelhealthcoach.com';

  return (
    <>
      <Head>
        <title>{copy.pageTitle}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-white/20 p-6 sm:p-8 text-center">
          <div className="flex justify-center mb-5">
            <div className="relative w-48 h-16">
              <Image
                src="/logo.png"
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
              href="/"
              className="w-full py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm transition text-center"
            >
              {copy.formCta}
            </Link>
            <a
              href={landingUrl}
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
