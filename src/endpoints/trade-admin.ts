import type { Endpoint } from 'payload'

import { MarketplaceError } from '@/lib/marketplace/sellers'
import { decideTradeApplication } from '@/lib/trade/applications'
import type { User } from '@/payload-types'

const json = (data: unknown, status = 200) => Response.json(data, { status })

/** Owner's decision on a trade application (spec 10). */
export const tradeApplicationEndpoints: Endpoint[] = [
  {
    path: '/:id/decide',
    method: 'post',
    handler: async (req) => {
      const user = req.user as User | null
      if (!user || req.user?.collection !== 'users' || !user.roles?.includes('owner'))
        return json({ error: 'Only the Owner can decide trade applications.' }, 403)
      const body = (await req.json?.()) ?? {}
      const decision = String(body.decision)
      if (!['approve', 'reject', 'more_info'].includes(decision)) return json({ error: 'Unknown decision' }, 400)
      try {
        await decideTradeApplication(req.payload, {
          applicationId: Number(req.routeParams?.id),
          decision: decision as 'approve' | 'reject' | 'more_info',
          owner: user,
          tierId: Number(body.tierId) || undefined,
          note: typeof body.note === 'string' ? body.note.slice(0, 2000) : undefined,
        })
        return json({ ok: true })
      } catch (e) {
        if (e instanceof MarketplaceError) return json({ error: e.message }, 409)
        throw e
      }
    },
  },
]
