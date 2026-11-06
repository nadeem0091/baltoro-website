import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import sharp from 'sharp'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Videos } from './collections/Videos'
import { GemGuides } from './collections/GemGuides'
import { LoginCodes } from './collections/LoginCodes'
import { Users } from './collections/Users'
import { AuditLog } from './collections/AuditLog'
import { ColorFamilies, ColorShades, GemTypes, Labs, Origins, Shapes, Treatments } from './collections/catalog'
import { SellerProfiles } from './collections/SellerProfiles'
import { Stones } from './collections/Stones'
import { Deals } from './collections/commerce/Deals'
import { MARKETPLACE_COLLECTIONS } from './collections/marketplace'
import { TRADE_COLLECTIONS } from './collections/trade'
import { CONTENT_COLLECTIONS } from './collections/content'
import { Orders } from './collections/commerce/Orders'
import { Notifications, PaymentProofs, RateLimits, SavedSearches } from './collections/commerce/Private'
import { Subscribers } from './collections/Subscribers'
import { Testimonials } from './collections/Testimonials'
import { CurrencyRates } from './globals/CurrencyRates'
import { MarketplaceSettings } from './globals/MarketplaceSettings'
import { OurStory } from './globals/OurStory'
import { SiteSettings } from './globals/SiteSettings'
import { marketplaceAdminEndpoints } from './endpoints/marketplace-admin'
import { deleteSamplesEndpoint } from './endpoints/samples'
import { runScheduledChecks, savedSearchAlerts } from './lib/commerce/scheduled'
import { Counters } from './lib/counters'
import { tradeArrivalAlerts } from './lib/trade/quotes'
import { plugins } from './plugins'
import { isStaffUser } from './access'
import { defaultLexical } from '@/fields/defaultLexical'
import { getServerSideURL } from './utilities/getURL'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    components: {
      beforeLogin: ['@/components/BeforeLogin'],
      header: ['@/components/admin/LiveSiteWarnings#LiveSiteWarnings'],
      beforeDashboard: ['@/components/admin/LiveSiteWarnings#SampleDataPanel', '@/components/admin/Queues#Queues'],
      graphics: {
        Logo: '@/components/admin/Graphics#AdminLogo',
        Icon: '@/components/admin/Graphics#AdminIcon',
      },
    },
    meta: {
      titleSuffix: ' · BALTORO admin',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/favicon.svg' }],
    },
    theme: 'dark',
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  // Email: Resend when the key is set; otherwise messages are printed in the server log
  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,
        defaultFromAddress: process.env.EMAIL_FROM || 'onboarding@resend.dev',
        defaultFromName: 'BALTORO',
      })
    : undefined,
  db: postgresAdapter({
    // Schema changes go through migration files (src/migrations, each with up and down),
    // in development too, so every change is tested here before it runs on the live database
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
    pool: {
      connectionString: process.env.DATABASE_URL || '',
      // Unstable networks: keep connections alive and drop idle ones before Neon's pooler does
      keepAlive: true,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 30_000,
      max: 10,
    },
  }),
  collections: [
    Orders,
    Deals,
    PaymentProofs,
    Stones,
    SellerProfiles,
    Users,
    GemTypes,
    ColorFamilies,
    ColorShades,
    Origins,
    Treatments,
    Shapes,
    Labs,
    Media,
    Testimonials,
    Subscribers,
    SavedSearches,
    Notifications,
    RateLimits,
    Counters,
    ...MARKETPLACE_COLLECTIONS,
    ...TRADE_COLLECTIONS,
    ...CONTENT_COLLECTIONS,
    Pages,
    Posts,
    Videos,
    GemGuides,
    LoginCodes,
    Categories,
    AuditLog,
  ],
  serverURL: getServerSideURL(),
  cors: [getServerSideURL()].filter(Boolean),
  csrf: [getServerSideURL()].filter(Boolean),
  globals: [SiteSettings, MarketplaceSettings, OurStory, CurrencyRates],
  endpoints: [deleteSamplesEndpoint, ...marketplaceAdminEndpoints],
  plugins,
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // BALTORO staff may run jobs from the admin; no other signed-in user may
        if (isStaffUser(req.user)) return true

        // The scheduler (Vercel Cron or the server's own cron) sends the secret
        const secret = process.env.CRON_SECRET
        if (!secret || secret === 'change-me') return false
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [
      {
        // Reservations, shipping deadlines, inspection reminders, auto-accept, currency rates
        slug: 'tick',
        schedule: [{ cron: '*/5 * * * *', queue: 'default' }],
        handler: async ({ req }) => {
          const report = await runScheduledChecks(req.payload)
          return { output: report }
        },
      },
      {
        slug: 'savedSearchAlert',
        inputSchema: [{ name: 'stoneId', type: 'number', required: true }],
        handler: async ({ input, req }) => {
          const { stoneId } = input as { stoneId: number }
          const sent = await savedSearchAlerts(req.payload, stoneId)
          // Trade buyers' new-arrival emails by gem type (spec 10)
          const trade = await tradeArrivalAlerts(req.payload, stoneId)
          return { output: { sent: sent + trade } }
        },
      },
    ],
    // On a normal server the queue runs itself; on Vercel a cron calls /api/payload-jobs/run instead
    autoRun: process.env.VERCEL ? [] : [{ cron: '* * * * *', queue: 'default', limit: 20 }],
  },
})
