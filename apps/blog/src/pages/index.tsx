import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/router';
import type { GetServerSideProps } from 'next';
import { useTranslation } from 'react-i18next';
import Navbar from '@/components/blog/Navbar';
import Footer from '@/components/blog/Footer';
import PostCard from '@/components/blog/PostCard';
import { apiClient, type BlogPost, type BlogCategory } from '@/lib/api';
import { langFromCookie, langFromQuery } from '@/lib/utils';
import {
  absoluteUrl,
  buildAlternates,
  buildBlogJsonLd,
  localizedPath,
  ogLocale,
  serializeJsonLd,
} from '@/lib/seo';
import '@/lib/i18n';

interface Props {
  posts: BlogPost[];
  categories: BlogCategory[];
  lang: string;
  activeCategory: string | null;
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ req, query }) => {
  // Idioma: ?lang=XX (SEO/URL) → cookie de preferencia → español por defecto ('es').
  // Evitamos derivar del header Accept-Language en SSR para que crawlers como Googlebot
  // (Accept-Language: en-US) no reciban contenido/canonical ?lang=en en la URL canónica /.
  const lang =
    langFromQuery(query.lang) ??
    langFromCookie(req.headers.cookie) ??
    'es';
  const category = typeof query.categoria === 'string' && query.categoria !== '' ? query.categoria : null;

  const [posts, categories] = await Promise.all([
    apiClient.getPosts(lang, category ?? undefined).catch(() => [] as BlogPost[]),
    apiClient.getCategories(lang).catch(() => [] as BlogCategory[]),
  ]);

  return { props: { posts, categories, lang, activeCategory: category } };
};

const BlogPostCardSkeleton = () => (
  <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 animate-pulse">
    <div className="h-48 bg-gray-200 w-full" />
    <div className="p-6 space-y-4">
      <div className="w-24 h-6 bg-gray-200 rounded-full" />
      <div className="h-6 bg-gray-200 rounded w-3/4" />
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded w-full" />
        <div className="h-4 bg-gray-200 rounded w-5/6" />
      </div>
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="h-4 bg-gray-200 rounded w-28" />
        <div className="h-4 bg-gray-200 rounded w-16" />
      </div>
    </div>
  </div>
);

const HomePage: React.FC<Props> = ({ posts, categories, lang, activeCategory }) => {
  const router = useRouter();
  const { t } = useTranslation();
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    const handleStart = (url: string) => {
      if (url !== router.asPath) setIsNavigating(true);
    };
    const handleComplete = () => setIsNavigating(false);

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleComplete);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleComplete);
    };
  }, [router]);

  // Los filtros por ?categoria= consolidan su canonical a la portada del idioma activo
  // para evitar duplicados en Google Search Console, manteniendo seguimiento de enlaces.
  const canonicalPath = localizedPath('/', lang);
  const canonical = absoluteUrl(canonicalPath);
  const description = t('hero.subtitle');
  const alternates = buildAlternates('/');

  const jsonLd = buildBlogJsonLd({
    lang,
    // Nombre constante en los 6 idiomas → sin desajuste de hidratación
    authorName: 'Manuel Martínez',
  });

  const activeNormalized = activeCategory?.trim().toLowerCase() ?? null;

  return (
    <>
      <Head>
        <title>{`${t('common.allPosts')} | NelHealthCoach`}</title>
        <meta name="application-name" content="NelHealthCoach" />
        <meta name="description" content={description} />
        <meta name="robots" content={activeCategory ? 'noindex, follow' : 'index, follow'} />
        <link rel="canonical" href={canonical} />

        {/* hreflang: una URL por idioma + x-default */}
        {alternates.map((alternate) => (
          <link
            key={alternate.hreflang}
            rel="alternate"
            hrefLang={alternate.hreflang}
            href={alternate.href}
          />
        ))}

        {/* RSS */}
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Blog NelHealthCoach"
          href="/rss.xml"
        />

        <meta property="og:site_name" content="NelHealthCoach" />
        <meta property="og:title" content={`${t('hero.title')} | NelHealthCoach`} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <meta property="og:locale" content={ogLocale(lang)} />
        <meta property="og:image" content={absoluteUrl('/images/logo.png')} />

        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={`${t('hero.title')} | NelHealthCoach`} />
        <meta name="twitter:description" content={description} />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      </Head>

      <div className="min-h-screen flex flex-col">
        <Navbar lang={lang} />

        {/* Hero con logo blanco (navbar lo detecta por id) */}
        <section id="blog-hero" className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 text-white pt-28 sm:pt-32 md:pt-40 pb-16 px-4">
          <div className="container mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">{t('hero.title')}</h1>
            <p className="text-blue-100 text-lg md:text-xl">{t('hero.subtitle')}</p>
          </div>
        </section>

        <main className="container mx-auto px-4 py-10 flex-1">
          {/* Filtro de categorías */}
          {categories.length > 0 && (
            <div id="categorias" className="flex flex-wrap justify-center gap-2 mb-8 scroll-mt-24">
              <Link
                href={localizedPath('/', lang)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                  activeCategory === null
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                }`}
              >
                {t('categories.all')}
              </Link>
              {categories.map((cat) => {
                const catKey = cat.key ?? cat.name;
                const isSelected =
                  activeNormalized !== null &&
                  (catKey.trim().toLowerCase() === activeNormalized ||
                    cat.name.trim().toLowerCase() === activeNormalized);
                return (
                  <Link
                    key={catKey}
                    href={localizedPath(`/?categoria=${encodeURIComponent(catKey)}`, lang)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                    }`}
                  >
                    {cat.name} ({cat.count})
                  </Link>
                );
              })}
            </div>
          )}

          {isNavigating || router.isFallback ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <BlogPostCardSkeleton key={i} />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">{t('common.empty')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post, index) => (
                <PostCard key={post.id} post={post} lang={lang} priority={index === 0} />
              ))}
            </div>
          )}
        </main>

        <Footer lang={lang} />
      </div>
    </>
  );
};

export default HomePage;
