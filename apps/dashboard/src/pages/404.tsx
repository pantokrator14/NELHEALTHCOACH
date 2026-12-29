// apps/dashboard/src/pages/404.tsx
// Página 404 personalizada con estética NELHEALTHCOACH.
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
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-[#003B5C] to-[#005B8C] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-lg rounded-3xl bg-white/95 backdrop-blur-md shadow-2xl border border-white/40 overflow-hidden">
          {/* Franja superior de marca */}
          <div className="bg-gradient-to-r from-[#00426A] to-[#005B8C] px-6 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white p-1 flex items-center justify-center shadow-sm">
                <Image
                  src="/logo.png"
                  alt="NELHEALTHCOACH"
                  width={32}
                  height={32}
                  className="rounded-full object-contain"
                />
              </div>
              <span className="text-white font-extrabold tracking-tight text-sm sm:text-base">
                NELHEALTHCOACH
              </span>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-extrabold tracking-wider">
              {isExpiredInvite ? t('notFound.expiredBadge') : t('notFound.badge')}
            </span>
          </div>

          {/* Contenido central */}
          <div className="p-7 sm:p-9 text-center space-y-5">
            <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-100 border border-orange-200 flex items-center justify-center shadow-inner">
              {isExpiredInvite ? (
                <svg
                  className="w-10 h-10 text-orange-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              ) : (
                <span className="text-3xl font-black text-[#005B8C]">404</span>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-widest text-orange-600">
                Error 404
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                {isExpiredInvite
                  ? t('notFound.expiredTitle')
                  : t('notFound.title')}
              </h1>
              <p className="text-sm text-gray-600 leading-relaxed">
                {isExpiredInvite
                  ? t('notFound.expiredDescription')
                  : t('notFound.description')}
              </p>
            </div>

            {isExpiredInvite && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 leading-relaxed">
                {t('notFound.expiredHint')}
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/login"
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#005B8C] hover:bg-[#004870] text-white text-sm font-bold shadow-sm transition text-center"
              >
                {t('notFound.goLogin')}
              </Link>
              <Link
                href="/dashboard"
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-bold transition text-center"
              >
                {t('notFound.backHome')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
