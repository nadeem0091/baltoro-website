import { Fragment, type ReactNode } from 'react'

import { cn } from '@/utilities/ui'

/**
 * Renders the plain text the Owner writes in the admin (policies, guides):
 * "## " heading, "- " bullet, blank line = new paragraph. {tokens} are
 * replaced from `values`; [OWNER: …] shows as a visible placeholder.
 * No HTML is ever interpreted, so admin text cannot inject markup.
 */

function inline(text: string, values: Record<string, string | number>, key: string): ReactNode[] {
  const withValues = text.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m))
  return withValues.split(/(\[OWNER:[^\]]*\])/g).map((part, i) =>
    part.startsWith('[OWNER:') ? (
      <span key={`${key}-${i}`} className="border border-dashed border-current px-1.5 py-0.5 text-[0.9em] opacity-70">
        {part.slice(1, -1).replace(/^OWNER:\s*/, 'To be added: ')}
      </span>
    ) : (
      <Fragment key={`${key}-${i}`}>{part}</Fragment>
    ),
  )
}

export function Prose({
  text,
  values = {},
  className,
  headingClass = 'mt-10 mb-3 font-display text-[1.625rem] leading-tight',
}: {
  text: string
  values?: Record<string, string | number>
  className?: string
  headingClass?: string
}) {
  const blocks = text.replace(/\r\n/g, '\n').split(/\n{2,}/)
  return (
    <div className={cn('text-[1.0625rem] leading-[1.7]', className)}>
      {blocks.map((block, bi) => {
        const lines = block.split('\n').filter((l) => l.trim())
        if (!lines.length) return null
        const out: ReactNode[] = []
        let bullets: string[] = []
        const flush = () => {
          if (!bullets.length) return
          out.push(
            <ul key={`ul-${bi}-${out.length}`} className="my-4 grid gap-2 ps-5">
              {bullets.map((b, i) => (
                <li key={i} className="list-[square] marker:text-[0.8em] marker:text-current/50">
                  {inline(b, values, `${bi}-b-${i}`)}
                </li>
              ))}
            </ul>,
          )
          bullets = []
        }
        const para: string[] = []
        for (const line of lines) {
          if (line.startsWith('## ')) {
            flush()
            if (para.length) out.push(<p key={`p-${bi}-${out.length}`} className="my-4">{inline(para.splice(0).join(' '), values, `${bi}-p`)}</p>)
            out.push(
              <h2 key={`h-${bi}-${out.length}`} className={headingClass}>
                {line.slice(3)}
              </h2>,
            )
          } else if (line.startsWith('- ')) {
            if (para.length) out.push(<p key={`p-${bi}-${out.length}`} className="my-4">{inline(para.splice(0).join(' '), values, `${bi}-p`)}</p>)
            bullets.push(line.slice(2))
          } else {
            flush()
            para.push(line)
          }
        }
        flush()
        if (para.length) out.push(<p key={`p-${bi}-end`} className="my-4">{inline(para.join(' '), values, `${bi}-pe`)}</p>)
        return <Fragment key={bi}>{out}</Fragment>
      })}
    </div>
  )
}
