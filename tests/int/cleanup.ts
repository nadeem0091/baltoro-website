import type { Payload } from 'payload'

type Slug = Parameters<Payload['delete']>[0]['collection']

/**
 * Removes everything that belongs to a test's own accounts (emails like
 * test-trade-…@baltoro.test). Runs before a test file, to clear what an
 * interrupted earlier run left behind, and again after it. Never touches
 * anything else: every query is limited to these test users and their shops.
 */
export async function cleanupTestAccounts(payload: Payload, emailPrefix: string, extra: { tierSlugs?: string[]; stoneTitlePrefix?: string } = {}) {
  if (extra.stoneTitlePrefix && !/^Test [A-Z][a-z]+ $/.test(extra.stoneTitlePrefix)) throw new Error('Stone prefix must look like "Test Trade "')
  if (!/^test-[a-z]+-$/.test(emailPrefix)) throw new Error('Only test-…- prefixes may be cleaned up')
  const users = await payload.find({
    collection: 'users',
    where: { and: [{ email: { like: emailPrefix } }, { email: { like: '@baltoro.test' } }] },
    limit: 100,
    depth: 0,
    overrideAccess: true,
    select: { email: true },
  })
  const ids = users.docs.filter((u) => u.email.startsWith(emailPrefix) && u.email.endsWith('@baltoro.test')).map((u) => u.id)
  const q = ids.length ? ids : [-1] // "in" with an empty list is not allowed
  const del = (collection: Slug, where: object) => payload.delete({ collection, where: where as never, overrideAccess: true }).catch(() => null)

  // Test stones may sit under BALTORO's own shop: found by their test title, sample stones only
  const titled = extra.stoneTitlePrefix
    ? (await payload.find({ collection: 'stones', where: { and: [{ title: { like: extra.stoneTitlePrefix } }, { isSample: { equals: true } }] }, limit: 100, depth: 0, overrideAccess: true })).docs
        .filter((s) => s.title?.startsWith(extra.stoneTitlePrefix!))
        .map((s) => s.id)
    : []
  if (ids.length || titled.length) {
    const shops = (await payload.find({ collection: 'seller-profiles', where: { user: { in: q } }, limit: 50, depth: 0, overrideAccess: true })).docs.map((s) => s.id)
    const owned = ids.length
      ? (
          await payload.find({ collection: 'stones', where: { or: [{ sellerUser: { in: q } }, ...(shops.length ? [{ seller: { in: shops } }] : [])] }, limit: 500, depth: 0, overrideAccess: true })
        ).docs.map((s) => s.id)
      : []
    const stones = [...new Set([...owned, ...titled])]
    const orders = await payload.find({
      collection: 'orders',
      where: { or: [...(ids.length ? [{ buyer: { in: q } }] : []), ...(stones.length ? [{ 'items.stone': { in: stones } }] : [])] },
      limit: 200,
      depth: 0,
      overrideAccess: true,
    })
    // Records that point at deals go first (payouts, reviews, threads), then deals, then orders
    const dealIds = orders.docs.length
      ? (await payload.find({ collection: 'deals', where: { order: { in: orders.docs.map((o) => o.id) } }, limit: 500, depth: 0, overrideAccess: true })).docs.map((d) => d.id)
      : []
    const threads = (
      await payload.find({
        collection: 'threads',
        where: { or: [{ buyer: { in: q } }, { sellerUser: { in: q } }, ...(dealIds.length ? [{ deal: { in: dealIds } }] : [])] },
        limit: 200,
        depth: 0,
        overrideAccess: true,
      })
    ).docs.map((t) => t.id)
    if (threads.length) await del('messages', { thread: { in: threads } })
    if (threads.length) await del('threads', { id: { in: threads } })
    await del('payouts', { or: [{ sellerUser: { in: q } }, ...(dealIds.length ? [{ deal: { in: dealIds } }] : [])] })
    await del('reviews', { or: [{ author: { in: q } }, { buyer: { in: q } }, ...(dealIds.length ? [{ deal: { in: dealIds } }] : [])] })
    for (const o of orders.docs) {
      await del('deals', { order: { equals: o.id } })
      await del('payment-proofs', { order: { equals: o.id } })
      await payload.delete({ collection: 'orders', id: o.id, overrideAccess: true }).catch(() => null)
    }
    await del('offers', { or: [{ buyer: { in: q } }, { sellerUser: { in: q } }] })
    await del('quote-requests', { or: [{ buyer: { in: q } }, { sellerUser: { in: q } }] })
    await del('reports', { reporter: { in: q } })
    if (stones.length) await del('stones', { id: { in: stones } })
    await del('seller-applications', { user: { in: q } })
    await del('trade-applications', { user: { in: q } })
    if (shops.length) await del('seller-profiles', { id: { in: shops } })
    await del('id-documents', { uploadedBy: { in: q } })
    await del('payout-methods', { user: { in: q } })
    await del('media', { uploadedBy: { in: q } })
    await del('notifications', { user: { in: q } })
    for (const id of ids) await payload.delete({ collection: 'users', id, overrideAccess: true }).catch(() => null)
    // Bulk deletes skip failures quietly: make sure no test account survives
    const left = await payload.count({ collection: 'users', where: { id: { in: q } }, overrideAccess: true })
    if (left.totalDocs) throw new Error(`Test cleanup left ${left.totalDocs} account(s) starting with ${emailPrefix}`)
  }
  if (extra.tierSlugs?.length) await del('trade-tiers', { slug: { in: extra.tierSlugs } })
}
