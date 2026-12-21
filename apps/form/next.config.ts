import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async rewrites() {
    const apiUrl = process.env.API_URL || 'http://localhost:3001';
    
    return [
      {
        source: '/api/:path*',
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
  async headers() {
    const apiUrl = process.env.API_URL || 'http://localhost:3001';
    const connectSrc = `connect-src 'self' https://cloudflareinsights.com https://*.cloudflareinsights.com https://api.stripe.com https://*.nelhealthcoach.com https://nelhealthcoach-bucket.s3.us-west-1.amazonaws.com ${apiUrl} ws:`;

    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: process.env.CSP_HEADER
              || `default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com https://js.stripe.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://nelhealthcoach-bucket.s3.us-west-1.amazonaws.com; ${connectSrc}; frame-src 'self' https://js.stripe.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self' https:; font-src 'self' data:;`,
          },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
