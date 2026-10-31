import { renderToBuffer } from '@react-pdf/renderer'
import { createElement } from 'react'

import { PriceListPdf } from '@/pdf/PriceListPdf'
import { priceListFor } from '@/lib/trade/price-list'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** GET /trade/price-list.pdf: the signed-in trade buyer's own price list. Never cached. */
export async function GET(req: Request) {
  const list = await priceListFor(req)
  if (!list) return new Response('Trade buyers only', { status: 403 })
  const date = new Date().toISOString().slice(0, 10)
  const pdf = await renderToBuffer(
    createElement(PriceListPdf, { rows: list.rows, tier: list.tier, brand: list.brand, descriptor: list.descriptor, name: list.user.name, date }) as never,
  )
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${list.brand}-trade-price-list-${date}.pdf"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
