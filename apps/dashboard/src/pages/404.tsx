// apps/dashboard/src/pages/404.tsx
// Página 404 personalizada con la misma estética y paleta de colores de /login.
// También se reutiliza para enlaces de invitación caducados, cancelados o ya utilizados.

import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';

interface Custom404Props {
  expiredInvite?: boolean;
}

export default function Custom404({ expiredInvite = false }: Custom404Props) {
  const router = useRouter();
  const { t } = useTranslation();

  const isExpiredInvite =
    expiredInvite || router.query.reason === 'expired-invite';

  return (
    <>
      <Head>
        <title>
          {isExpiredInvite
            ? t('notFound.expiredPageTitle')
            : t('notFound.pageTitle')}
        </title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-white/20 p-6 sm:p-8 text-center">
          {/* Logo oficial para fondo blanco */}
          <div className="flex justify-center mb-5">
            <div className="relative w-48 h-16">
              <Image
                src="/logo2.png"
                alt="NELHEALTHCOACH Logo"
                fill
                sizes="192px"
                style={{ objectFit: 'contain' }}
                priority
              />
            </div>
          </div>

          {/* Icono central */}
          <div className="mx-auto w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
            {isExpiredInvite ? (
              <svg
                className="w-8 h-8 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            ) : (
              <span className="text-xl font-bold text-blue-600">404</span>
            )}
          </div>

          {/* Etiqueta centrada sin desbordamiento */}
          <div className="mb-3">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
              {isExpiredInvite ? t('notFound.expiredBadge') : t('notFound.badge')}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-blue-700 mb-2">
            {isExpiredInvite ? t('notFound.expiredTitle') : t('notFound.title')}
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed mb-5">
            {isExpiredInvite
              ? t('notFound.expiredDescription')
              : t('notFound.description')}
          </p>

          {isExpiredInvite && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 text-xs text-amber-800 leading-relaxed mb-6 text-left">
              {t('notFound.expiredHint')}
            </div>
          )}

          {/* Botones apilados al 100% de ancho en móvil */}
          <div className="flex flex-col gap-3">
            <Link
              href="/login"
              className="w-full py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium shadow-sm transition text-center"
            >
              {t('notFound.goLogin')}
            </Link>
            <Link
              href="/dashboard"
              className="w-full py-3 px-4 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium transition text-center"
            >
              {t('notFound.backHome')}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
