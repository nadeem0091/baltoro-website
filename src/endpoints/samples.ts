import { revalidateTag } from 'next/cache'
import type { Endpoint } from 'payload'

import { isOwnerUser } from '@/access'
import { audit } from '@/lib/audit'
import { deleteSamples } from '@/seed/samples'

/** DELETE /api/samples: removes every document flagged as sample data (Owner only). */
export const deleteSamplesEndpoint: Endpoint = {
  path: '/samples',
  method: 'delete',
  handler: async (req) => {
    if (!isOwnerUser(req.user)) {
      return Response.json({ error: 'Only the Owner can delete sample data.' }, { status: 403 })
    }
    const counts = await deleteSamples(req.payload)
    // The deletes skip per-document refreshes: refresh the public pages once
    for (const tag of ['stones', 'seller-profiles', 'reviews']) revalidateTag(tag, 'max')
    await audit(req.payload, req, {
      summary: `Sample data deleted (${counts.stones} stones, ${counts['seller-profiles']} sellers, ${counts.users} users)`,
      collectionSlug: 'stones',
      documentId: 'samples',
      after: counts,
    })
    return Response.json(counts)
  },
}
