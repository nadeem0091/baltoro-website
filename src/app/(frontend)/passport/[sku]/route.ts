import { renderToBuffer } from '@react-pdf/renderer'
import QRCode from 'qrcode'
import { createElement } from 'react'

import { getStoneBySku } from '@/lib/catalog/stone'
import { stoneHref } from '@/lib/links'
import { GemPassportPdf } from '@/pdf/GemPassportPdf'
import { getServerSideURL } from '@/utilities/getURL'

export const runtime = 'nodejs'

/** GET /passport/BAL-AQ-00012 → the Gem Passport as a PDF (public data only). */
export async function GET(_req: Request, { params }: { params: Promise<{ sku: string }> }) {
  const { sku } = await params
  const stone = await getStoneBySku(sku.toUpperCase())
  if (!stone) return new Response('Not found', { status: 404 })

  const url = getServerSideURL() + stoneHref(stone)
  const qr = await QRCode.toDataURL(url, { margin: 0, width: 300, color: { dark: '#17161A', light: '#F3EEE5' } })
  const issued = new Date().toISOString().slice(0, 10)
  const pdf = await renderToBuffer(createElement(GemPassportPdf, { stone, url, qr, issued }) as never)

  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="BALTORO-Gem-Passport-${stone.sku}.pdf"`,
      'Cache-Control': 'public, max-age=600',
    },
  })
}
