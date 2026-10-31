import { gemArtSvg, parseGemArtPath } from '@/components/stone/gem-art-svg'

/**
 * The faceted placeholder drawings as cacheable SVG files (Update 02+03 A1).
 * The output depends only on the address, so browsers and the CDN keep it for a year.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const input = parseGemArtPath((await params).key)
  if (!input) return new Response('Not found', { status: 404 })
  return new Response(gemArtSvg(input), {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=31536000, immutable',
      // Opened directly, the file may not run or load anything
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
    },
  })
}
