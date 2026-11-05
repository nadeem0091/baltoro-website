/**
 * YouTube links (mining videos, Journal). Accepts the usual shapes of a YouTube address and
 * returns the 11-character video id, or null. Pure, so the admin, server and pages share it.
 */
const ID = /^[A-Za-z0-9_-]{11}$/

export function youtubeId(input: string | null | undefined): string | null {
  if (!input) return null
  const text = input.trim()
  if (ID.test(text)) return text
  let url: URL
  try {
    url = new URL(text.startsWith('http') ? text : `https://${text}`)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^www\.|^m\./, '')
  let id: string | null = null
  if (host === 'youtu.be') id = url.pathname.slice(1).split('/')[0]
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
    if (url.pathname === '/watch') id = url.searchParams.get('v')
    else {
      const [, kind, value] = url.pathname.split('/')
      if (['embed', 'shorts', 'live', 'v'].includes(kind)) id = value
    }
  }
  return id && ID.test(id) ? id : null
}

/** Privacy-enhanced player: YouTube sets no cookies until the visitor presses play. */
export const youtubeEmbedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`
export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
export const youtubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`
