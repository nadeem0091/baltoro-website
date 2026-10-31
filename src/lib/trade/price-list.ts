import 'server-only'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { formatMoney } from '@/domain/money'
import { parseFilters } from '@/lib/catalog/filters'
import { formatCarats, formatDimensions, formatGrams } from '@/lib/format'
import { currentUser } from '@/lib/security'

import { tradeCatalog, tradeContext } from './catalog'

const UNIT: Record<string, string> = { stone: 'stone', carat: 'ct', gram: 'g', kg: 'kg', lot: 'lot' }

export type PriceListRow = Record<'sku' | 'stone' | 'weight' | 'size' | 'treatment' | 'origin' | 'seller' | 'listed' | 'trade' | 'unit' | 'moq' | 'tradeOnly', string>

/** The signed-in trade buyer's price list, with the catalog's filters. Null when not allowed. */
export async function priceListFor(req: Request) {
  const user = await currentUser()
  if (!user) return null
  const payload = await getPayload({ config: configPromise })
  const ctx = await tradeContext(payload, user)
  if (!ctx) return null
  const filters = { ...parseFilters(new URL(req.url).searchParams), availability: 'available' as const, page: 1 }
  const { rows } = await tradeCatalog(payload, user, ctx, filters, 2000)
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const list: PriceListRow[] = rows.map((s) => ({
    sku: s.sku,
    stone: s.title,
    weight: (s.carats ? formatCarats(s.carats) : s.grams ? formatGrams(s.grams) : '') ?? '',
    size: formatDimensions(s.dimensions) || '',
    treatment: s.treatment.isNone ? 'None' : s.treatment.name,
    origin: s.origin ?? 'Unknown',
    seller: s.seller.isHouse ? settings.brandName || 'BALTORO' : s.seller.name,
    listed: s.price ? formatMoney(s.price.minor, s.price.currency) : 'On request',
    trade: s.trade ? formatMoney(s.trade.minor, s.trade.currency) : 'By quote',
    unit: UNIT[(s.trade ?? s.price)?.unit ?? 'stone'] ?? '',
    moq: s.moq ? String(s.moq) : '',
    tradeOnly: s.tradeOnly ? 'yes' : '',
  }))
  return { rows: list, tier: ctx.tier.name, user, brand: settings.brandName || 'BALTORO', descriptor: settings.descriptor ?? '' }
}
