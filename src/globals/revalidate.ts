import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'

/** Saving a global refreshes the live site within seconds (spec 12). */
export const revalidateGlobal =
  (slug: string): GlobalAfterChangeHook =>
  ({ doc, req: { payload, context } }) => {
    if (!context.disableRevalidate) {
      payload.logger.info(`Revalidating global ${slug}`)
      revalidateTag(`global_${slug}`, 'max')
    }
    return doc
  }
