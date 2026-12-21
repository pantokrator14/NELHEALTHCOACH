import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { landingHomeUrl, LANDING_URL } from '@/lib/links';
import { normalizeLang } from '@/lib/utils';
import '@/lib/i18n';

const SOCIAL_LINKS = [
  {
    name: 'instagram',
    label: 'Instagram',
    handle: '@nelhealthcoach',
    href: 'https://www.instagram.com/nelhealthcoach',
  },
  {
    name: 'tiktok',
    label: 'TikTok',
    handle: '@nelhealthcoachoficial',
    href: 'https://www.tiktok.com/@nelhealthcoachoficial',
  },
  {
    name: 'facebook',
    label: 'Facebook',
    handle: 'NELHEALTHCOACH',
    href: 'https://facebook.com/NELHEALTHCOACH',
  },
] as const;

const SocialIcon: React.FC<{ name: (typeof SOCIAL_LINKS)[number]['name'] }> = ({ name }) => {
  if (name === 'instagram') {
    return (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
  if (name === 'tiktok') {
    return (
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.1z" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
};

interface Props {
  lang?: string;
}

/**
 * Footer del blog — MISMOS ELEMENTOS que el footer de la landing:
 * marca + descripción, enlaces legales (apuntan a la landing), contacto
 * y redes sociales, más botón de retorno a la landing principal.
 */
const Footer: React.FC<Props> = ({ lang: propLang }) => {
  const { t, i18n } = useTranslation();
  const activeLang = normalizeLang(propLang ?? i18n.language);
  const landingHref = landingHomeUrl(LANDING_URL, activeLang);
  const langSuffix = activeLang !== 'es' ? `?lang=${encodeURIComponent(activeLang)}` : '';

  return (
    <footer className="bg-gray-900 text-white pt-12 pb-8 mt-auto">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-xl font-bold mb-4">NELHEALTHCOACH</h3>
            <p className="text-gray-400 mb-4">{t('footer.description')}</p>
            <a
              href={landingHref}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>{t('footer.backToLanding')}</span>
            </a>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">{t('footer.legal')}</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href={landingHref}
                  className="text-blue-400 hover:text-white font-medium transition-colors flex items-center gap-1.5"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  {t('footer.backToLanding')}
                </a>
              </li>
              <li>
                <a
                  href={`${LANDING_URL}/politica-privacidad${langSuffix}`}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {t('footer.privacy')}
                </a>
              </li>
              <li>
                <a
                  href={`${LANDING_URL}/terminos-condiciones${langSuffix}`}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {t('footer.terms')}
                </a>
              </li>
              <li>
                <a
                  href={`${LANDING_URL}/aviso-legal${langSuffix}`}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {t('footer.legalNotice')}
                </a>
              </li>
              <li>
                <Link href="/rss.xml" className="text-gray-400 hover:text-white transition-colors">
                  {t('footer.rss')} (XML)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">{t('footer.contact')}</h4>
            <address className="not-italic text-gray-400">
              <p className="mb-2">
                <a href="mailto:contact@nelhealthcoach.com" className="hover:text-white transition-colors">
                  contact@nelhealthcoach.com
                </a>
              </p>
              <p className="mb-2">
                <a
                  href="https://wa.me/17608792821"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  +1 (760) 879 2821
                </a>{' '}
                - {t('footer.smsWhatsappSupport')}
              </p>
              <p>33450 shifting Sands Trail, cathedral city, CA, 92234 (USA)</p>
            </address>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">{t('footer.social')}</h4>
            <div className="flex flex-col space-y-2.5">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-sm text-gray-400 hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
                  aria-label={`${social.label}: ${social.handle}`}
                >
                  <span className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center shrink-0">
                    <SocialIcon name={social.name} />
                  </span>
                  <span>
                    {social.name === 'facebook' ? social.label : social.handle}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6">
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} NELHEALTHCOACH. {t('footer.rights')}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
