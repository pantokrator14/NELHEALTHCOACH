// apps/landing/src/pages/robots.txt.tsx
// robots.txt de la landing.
import type { GetServerSideProps } from 'next';

import { SITE_URL } from '../lib/siteUrl';

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.write(robots);
  res.end();

  return { props: {} };
};

export default function RobotsPage() {
  return null;
}
