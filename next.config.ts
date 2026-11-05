import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)
import { redirects } from './redirects'

const NEXT_PUBLIC_SERVER_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.__NEXT_PRIVATE_ORIGIN || 'http://localhost:3000'

const isProd = process.env.NODE_ENV === 'production'
// Force HTTPS only when the site really runs on HTTPS (not on http://localhost)
const onHttps = isProd && (process.env.NEXT_PUBLIC_SERVER_URL || NEXT_PUBLIC_SERVER_URL).startsWith('https://')

/**
 * Content Security Policy (spec 13: secure headers). Only what the site uses:
 * Cloudinary (images, video, direct uploads), Cloudflare Turnstile, and the
 * private R2 bucket (signed links the admin opens). Next.js and the Payload
 * admin need inline scripts and styles; nonces would make every page dynamic.
 */
// Umami analytics, only when it is switched on (NEXT_PUBLIC_UMAMI_WEBSITE_ID)
const analytics = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
  ? ' ' + [new URL(process.env.NEXT_PUBLIC_UMAMI_SRC || 'https://cloud.umami.is/script.js').origin, 'https://api-gateway.umami.dev'].join(' ')
  : ''

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com" + analytics + (isProd ? '' : " 'unsafe-eval'"),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com https://*.r2.cloudflarestorage.com https://i.ytimg.com",
  "media-src 'self' blob: https://res.cloudinary.com",
  "font-src 'self' data:",
  "connect-src 'self' https://api.cloudinary.com https://res.cloudinary.com https://challenges.cloudflare.com" + analytics + (isProd ? '' : ' ws: wss:'),
  'frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com',
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(onHttps ? ['upgrade-insecure-requests'] : []),
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  // HTTPS only, for two years (only on the real HTTPS site)
  ...(onHttps ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }] : []),
]

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  poweredByHeader: false,
  // Readable stack traces for browser errors (Update 02+03 A1). Only client code, which is public anyway
  productionBrowserSourceMaps: true,
  // Docker builds set NEXT_OUTPUT=standalone (see Dockerfile); Vercel and local builds don't need it
  ...(process.env.NEXT_OUTPUT === 'standalone' ? { output: 'standalone' as const } : {}),
  // Temporarily required on Windows until Next.js fixes Turbopack Sass resolution.
  // See: https://github.com/vercel/next.js/issues/86431
  sassOptions: {
    loadPaths: ['./node_modules/@payloadcms/ui/dist/scss/'],
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      // Brand pictures shipped with the site (e.g. the hero gem poster)
      { pathname: '/brand/**' },
    ],
    qualities: [80, 100],
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      ...[NEXT_PUBLIC_SERVER_URL /* 'https://example.com' */].map((item) => {
        const url = new URL(item)

        return {
          hostname: url.hostname,
          protocol: url.protocol.replace(':', '') as 'http' | 'https',
        }
      }),
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  reactStrictMode: true,
  // Payment proofs and ID documents are sent through server actions (limit checked again in each action)
  experimental: { serverActions: { bodySizeLimit: '12mb' } },
  // Fonts read from disk by the Gem Passport PDF and share images must ship with those routes
  outputFileTracingIncludes: {
    '/passport/[sku]': ['./src/assets/fonts/**'],
    '/trade/price-list.pdf': ['./src/assets/fonts/**'],
    '/gems/[gem]/[slug]/opengraph-image*': ['./src/assets/fonts/**'],
  },
  redirects,
  turbopack: {
    root: path.resolve(dirname),
  },
}

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

export default withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false })
