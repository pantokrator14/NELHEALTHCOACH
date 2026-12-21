import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import '../../lib/i18n';

// URL del blog (app independiente del monorepo)
const BLOG_URL = (process.env.NEXT_PUBLIC_BLOG_URL || 'http://localhost:3003').replace(/\/+$/, '');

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
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
  if (name === 'tiktok') {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.1z" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
};

/**
 * Pie de página con:
 * - Información de la empresa y datos fiscales
 * - Enlaces rápidos (Blog y Centro de Ayuda)
 * - Enlaces legales estructurados
 * - Información de contacto (contact@nelhealthcoach.com) y acceso a soporte (/ayuda)
 * - Redes sociales
 * - Descargo médico legal indeleble
 */
const Footer: React.FC = () => {
  const { t, i18n } = useTranslation();
  const activeLang = i18n.language?.split('-')[0]?.toLowerCase() || 'es';
  const blogHref = activeLang !== 'es' ? `${BLOG_URL}/?lang=${encodeURIComponent(activeLang)}` : BLOG_URL;
  return (
    <footer className="bg-gray-900 text-white pt-12 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-xl font-bold mb-4">NELHEALTHCOACH</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-3">
              {t('landing.footer.description')}
            </p>
            <p className="text-xs text-gray-500">
              NELHEALTHCOACH LLC · Cathedral City, CA 92234
            </p>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">{t('landing.footer.quickLinks')}</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={blogHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {t('landing.nav.blog')}
                </a>
              </li>
              <li>
                <Link href="/ayuda" className="text-gray-400 hover:text-white transition-colors">
                  {t('landing.footer.help', 'Centro de Ayuda')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">{t('landing.footer.legal')}</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/politica-privacidad" className="text-gray-400 hover:text-white transition-colors">
                  {t('landing.footer.privacy')}
                </Link>
              </li>
              <li>
                <Link href="/terminos-condiciones" className="text-gray-400 hover:text-white transition-colors">
                  {t('landing.footer.terms')}
                </Link>
              </li>
              <li>
                <Link href="/aviso-legal" className="text-gray-400 hover:text-white transition-colors">
                  {t('landing.footer.legalNotice')}
                </Link>
              </li>
              <li>
                <Link href="/reembolsos" className="text-gray-400 hover:text-white transition-colors">
                  {t('landing.footer.refunds')}
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="text-gray-400 hover:text-white transition-colors">
                  {t('landing.footer.cookies')}
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">{t('landing.footer.contact')}</h4>
            <address className="not-italic text-gray-400 text-sm space-y-2">
              <p>
                <a href="mailto:contact@nelhealthcoach.com" className="hover:text-white transition-colors">
                  contact@nelhealthcoach.com
                </a>
              </p>
              <p>
                <a
                  href="https://wa.me/17608792821"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  +1 (760) 879 2821
                </a>{' '}
                · {t('landing.footer.smsWhatsappSupport')}
              </p>
              <p className="text-xs text-gray-500 pt-1">
                33450 Shifting Sands Trail, Cathedral City, CA 92234 (USA)
              </p>
            </address>
          </div>
        </div>

        {/* Descargo Médico Legal Indeleble */}
        <div className="border-t border-gray-800 pt-6 pb-4">
          <p className="text-xs text-gray-400 text-center leading-relaxed max-w-4xl mx-auto">
            ⚖️ {t('landing.footer.medicalDisclaimer')}
          </p>
        </div>
        
        <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm mb-4 md:mb-0">
            {t('landing.footer.copyright')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded-full"
                aria-label={`${social.label}: ${social.handle}`}
              >
                <span className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors">
                  <SocialIcon name={social.name} />
                </span>
                {social.name !== 'facebook' && (
                  <span className="text-xs font-medium">{social.handle}</span>
                )}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
