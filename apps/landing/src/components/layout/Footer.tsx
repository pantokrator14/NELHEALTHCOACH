import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import '../../lib/i18n';

// URL del blog (app independiente del monorepo)
const BLOG_URL = (process.env.NEXT_PUBLIC_BLOG_URL || 'http://localhost:3003').replace(/\/+$/, '');

const SOCIAL_LINKS = [
  { name: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/nelhealthcoach', initial: 'I' },
  { name: 'tiktok', label: 'TikTok', href: 'https://www.tiktok.com/@nelhealthcoachoficial', initial: 'T' },
  { name: 'facebook', label: 'Facebook', href: 'https://facebook.com/NELHEALTHCOACH', initial: 'F' },
];

/**
 * Pie de página con:
 * - Información de la empresa y datos fiscales
 * - Enlaces rápidos (Blog y Centro de Ayuda)
 * - Enlaces legales estructurados
 * - Información de contacto y soporte (support@nelhealthcoach.com)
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
                <a href="mailto:support@nelhealthcoach.com" className="hover:text-white transition-colors">
                  support@nelhealthcoach.com
                </a>
              </p>
              <p>+1 (442) 342-5050 · {t('landing.footer.spanishSupport')}</p>
              <p>+1 (760) 879 2821 · {t('landing.footer.smsWhatsappSupport')}</p>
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
          <div className="flex space-x-4">
            {SOCIAL_LINKS.map((social) => (
              <a 
                key={social.name} 
                href={social.href} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 rounded-full"
                aria-label={`Síguenos en ${social.label}`}
              >
                <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center text-sm font-semibold hover:bg-gray-700">
                  {social.initial}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
