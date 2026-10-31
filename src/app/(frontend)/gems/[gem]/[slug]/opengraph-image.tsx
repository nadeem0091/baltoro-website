/* eslint-disable @next/next/no-img-element -- share images are rendered by Satori, which needs plain <img> */
import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

import { gemArtSvg } from '@/components/stone/gem-art-svg'
import { WORDMARK } from '@/components/brand/type-paths'
import { formatMoney } from '@/domain/money'
import { getStoneBySlug } from '@/lib/catalog/stone'
import { formatCarats, formatDimensions, formatGrams } from '@/lib/format'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'A gemstone from BALTORO'

/** Branded share image per stone (spec 13). Public data only: never trade prices. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const s = await getStoneBySlug(slug)
  const fonts = path.join(process.cwd(), 'src/assets/fonts')
  const [display, sans, mono] = await Promise.all([
    readFile(path.join(fonts, 'cormorant-garamond-latin-400-normal.woff')),
    readFile(path.join(fonts, 'jost-latin-400-normal.woff')),
    readFile(path.join(fonts, 'ibm-plex-mono-latin-400-normal.ttf')),
  ])

  const art = s
    ? s.media.find((m) => m.kind === 'image')?.url.replace('/upload/', '/upload/f_jpg,q_auto,c_fill,w_520,h_630/') ??
      `data:image/svg+xml;base64,${Buffer.from(gemArtSvg({ form: s.form, shape: s.art.shape, color: s.art.color, seed: s.sku }, { glow: false })).toString('base64')}`
    : null
  const wordmark = `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WORDMARK.width} ${WORDMARK.height}"><path fill="#F3EEE5" d="${WORDMARK.d}"/></svg>`,
  ).toString('base64')}`
  const specs = s
    ? [formatCarats(s.carats) ?? formatGrams(s.grams), formatDimensions(s.dimensions), s.shapeName].filter(Boolean).join(' · ')
    : ''

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: 'radial-gradient(ellipse 60% 70% at 26% 50%, #1b2a2c 0%, #0A0A0C 70%)',
          color: '#F3EEE5',
          fontFamily: 'Jost',
        }}
      >
        <div style={{ width: 520, height: 630, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {art ? <img src={art} width={420} height={525} style={{ objectFit: 'contain' }} alt="" /> : null}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 64px 56px 24px' }}>
          <img src={wordmark} width={220} height={Math.round((220 * WORDMARK.height) / WORDMARK.width)} alt="" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontFamily: 'Cormorant', fontSize: 66, lineHeight: 1.02 }}>{s?.title ?? 'BALTORO'}</div>
            {specs ? <div style={{ fontFamily: 'Plex', fontSize: 24, color: '#A9A9B4', marginTop: 22 }}>{specs}</div> : null}
            {s ? (
              <div style={{ fontSize: 22, color: '#A9A9B4', marginTop: 12 }}>
                {[s.treatment.isNone ? 'Untreated' : s.treatment.name, s.origin?.name ?? 'Origin unknown'].join(' · ')}
              </div>
            ) : null}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid rgba(198,161,91,0.35)', paddingTop: 22 }}>
            <div style={{ fontFamily: 'Plex', fontSize: 30 }}>
              {s?.status === 'sold' ? 'Sold' : s?.price ? formatMoney(s.price.minor, s.price.currency) : 'Price on request'}
            </div>
            <div style={{ fontSize: 16, letterSpacing: 3, color: '#C6A15B' }}>SECURE DEAL BUYER PROTECTION</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Cormorant', data: display, weight: 400 },
        { name: 'Jost', data: sans, weight: 400 },
        { name: 'Plex', data: mono, weight: 400 },
      ],
    },
  )
}
