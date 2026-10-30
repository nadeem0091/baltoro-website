import type { CollectionConfig, Payload } from 'payload'

import { nobody, staffOnly } from '@/access'

/**
 * Sequential numbers that never repeat, even after deletions (order numbers,
 * stone SKUs). Incremented with compare-and-set, so two requests at the same
 * moment can never get the same number.
 */
export const Counters: CollectionConfig = {
  slug: 'counters',
  admin: { group: 'System', hidden: true },
  access: { read: staffOnly, create: nobody, update: nobody, delete: nobody },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, index: true },
    { name: 'value', type: 'number', required: true, defaultValue: 0 },
  ],
}

/** Returns the next value for `key`. `seed` gives the starting point the first time (e.g. the current maximum). */
export async function nextCounter(payload: Payload, key: string, seed: () => Promise<number>): Promise<number> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const found = await payload.find({ collection: 'counters', where: { key: { equals: key } }, limit: 1, depth: 0, overrideAccess: true })
    const doc = found.docs[0]
    if (!doc) {
      const start = (await seed()) + 1
      try {
        await payload.create({ collection: 'counters', data: { key, value: start }, overrideAccess: true })
        return start
      } catch {
        continue // someone else created it at the same moment: retry
      }
    }
    const next = doc.value + 1
    const res = await payload.update({
      collection: 'counters',
      where: { and: [{ key: { equals: key } }, { value: { equals: doc.value } }] },
      data: { value: next },
      overrideAccess: true,
    })
    if (res.docs.length === 1) return next
  }
  throw new Error(`Could not allocate the next number for ${key}`)
}

/** Highest number found at the end of existing identifiers, e.g. "BAL-2026-00012" → 12. */
export function maxSuffix(values: (string | null | undefined)[]): number {
  let max = 0
  for (const v of values) {
    const m = v?.match(/(\d+)$/)
    if (m) max = Math.max(max, Number(m[1]))
  }
  return max
}
