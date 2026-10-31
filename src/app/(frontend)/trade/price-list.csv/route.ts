import { priceListFor } from '@/lib/trade/price-list'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** GET /trade/price-list.csv: the signed-in trade buyer's own price list. Never cached. */
export async function GET(req: Request) {
  const list = await priceListFor(req)
  if (!list) return new Response('Trade buyers only', { status: 403 })
  // Quote every cell and neutralise spreadsheet formulas
  const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`
  const head = ['SKU', 'Stone', 'Weight', 'Size (mm)', 'Treatment', 'Origin', 'Seller', 'Listed price', `Trade price (${list.tier})`, 'Price per', 'MOQ', 'Trade only']
  const keys = ['sku', 'stone', 'weight', 'size', 'treatment', 'origin', 'seller', 'listed', 'trade', 'unit', 'moq', 'tradeOnly'] as const
  const body = '﻿' + [head.map(cell).join(','), ...list.rows.map((r) => keys.map((k) => cell(r[k])).join(','))].join('\r\n')
  return new Response(body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${list.brand}-trade-price-list-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
