import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { describe, expect, it } from 'vitest'

import { Prose } from '@/components/reading/Prose'

const html = (text: string, values: Record<string, number> = {}) => renderToStaticMarkup(createElement(Prose, { text, values }))

describe('policy and guide text', () => {
  it('turns "## " into headings, "- " into bullets, and blank lines into paragraphs', () => {
    const out = html('Intro line.\n\n## Heading\n- one\n- two\n\nLast.')
    expect(out).toContain('<h2')
    expect(out).toContain('Heading</h2>')
    expect(out.match(/<li/g)?.length).toBe(2)
    expect(out.match(/<p/g)?.length).toBe(2)
  })

  it('fills {numbers} from settings and leaves unknown ones visible', () => {
    const out = html('You have {inspectionDays} days. {unknown} stays.', { inspectionDays: 7 })
    expect(out).toContain('You have 7 days.')
    expect(out).toContain('{unknown} stays.')
  })

  it('shows [OWNER: …] as a visible placeholder', () => {
    expect(html('[OWNER: legal name]')).toContain('To be added: legal name')
  })

  it('never interprets HTML written in the admin', () => {
    const out = html('<script>alert(1)</script> <b>bold</b>')
    expect(out).not.toContain('<script>')
    expect(out).toContain('&lt;script&gt;')
  })
})
