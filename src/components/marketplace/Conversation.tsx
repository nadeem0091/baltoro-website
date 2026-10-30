'use client'

import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState, useTransition } from 'react'

import { pollMessages, sendMessageAction } from '@/app/(frontend)/actions/market'
import { DirectUpload, type UploadedMedia } from '@/components/upload/DirectUpload'
import { Button } from '@/components/ui/Button'
import type { MessageView } from '@/lib/marketplace/views'
import { cn } from '@/utilities/ui'

const POLL_MS = 8000
const time = (s: string) => new Date(s).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/**
 * One conversation. New messages are fetched every few seconds while the page
 * is visible (cheap on weak connections, no sockets needed).
 */
export function Conversation({ threadId, initial, counterpart }: { threadId: number; initial: MessageView[]; counterpart: string }) {
  const t = useTranslations('market.messages')
  const [messages, setMessages] = useState(initial)
  const [body, setBody] = useState('')
  const [files, setFiles] = useState<UploadedMedia[]>([])
  const [attach, setAttach] = useState(false)
  const [error, setError] = useState('')
  const [maskedNote, setMaskedNote] = useState(false)
  const [pending, start] = useTransition()
  const end = useRef<HTMLDivElement>(null)

  const refresh = useCallback(async () => {
    const next = await pollMessages(threadId)
    if (next) setMessages(next)
  }, [threadId])

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    const id = window.setInterval(tick, POLL_MS)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [refresh])

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])

  const send = () =>
    start(async () => {
      setError('')
      const r = await sendMessageAction(threadId, body, files.map((f) => f.id))
      if (!r.ok) return setError(r.error ?? t('error'))
      setBody('')
      setFiles([])
      setAttach(false)
      setMaskedNote(Boolean(r.masked))
      await refresh()
    })

  return (
    <div className="grid gap-6">
      <ol className="grid max-h-[60dvh] min-h-48 gap-4 overflow-y-auto border-y border-hairline py-6" data-lenis-prevent aria-label={t('listLabel')}>
        {messages.map((m) => (
          <li key={m.id} className={cn('grid max-w-[85%] gap-1 sm:max-w-[70%]', m.mine ? 'justify-self-end text-end' : 'justify-self-start')}>
            <span className="text-[0.75rem] text-mist-dim">
              {m.mine ? t('you') : m.role === 'staff' ? 'BALTORO' : counterpart} · {time(m.at)}
            </span>
            <div className={cn('px-4 py-3 text-start whitespace-pre-line', m.mine ? 'bg-graphite text-ivory' : 'border border-hairline text-ivory', m.role === 'staff' && 'border-gold/50')}>
              {m.body !== '(attachment)' ? m.body : null}
              {m.attachments.length ? (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {m.attachments.map((a) =>
                    a.kind === 'video' ? (
                      <video key={a.url} src={a.url} controls preload="none" className="w-full bg-obsidian" />
                    ) : (
                      <a key={a.url} href={a.url} target="_blank" rel="noopener noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={a.url.replace('/upload/', '/upload/c_limit,w_600,f_auto,q_auto/')} alt={t('photo')} className="w-full" loading="lazy" />
                      </a>
                    ),
                  )}
                </div>
              ) : null}
            </div>
            {m.masked && m.mine ? <span className="text-[0.75rem] text-gold">{t('maskedNote')}</span> : null}
          </li>
        ))}
        <div ref={end} />
      </ol>

      <div className="grid gap-3">
        <label className="grid gap-2 text-[0.875rem] text-mist">
          <span className="sr-only">{t('write')}</span>
          <textarea
            rows={3}
            maxLength={4000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t('placeholder')}
            className="w-full border border-graphite bg-obsidian px-4 py-3 text-[1rem] text-ivory placeholder:text-mist-dim focus:border-gold focus:outline-none"
          />
        </label>
        {attach ? <DirectUpload accept="both" purpose="message" label={t('attach')} onUploaded={(m) => setFiles((f) => [...f, m])} /> : null}
        {files.length ? <p className="text-[0.8125rem] text-mist">{t('attached', { count: files.length })}</p> : null}
        <div className="flex flex-wrap items-center gap-4">
          <Button type="button" disabled={pending || (!body.trim() && !files.length)} onClick={send}>
            {pending ? t('sending') : t('send')}
          </Button>
          {!attach ? (
            <button type="button" onClick={() => setAttach(true)} className="min-h-11 text-[0.875rem] text-glacier underline-offset-4 hover:underline">
              {t('addPhoto')}
            </button>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="text-error">
            {error}
          </p>
        ) : null}
        {maskedNote ? (
          <p role="status" className="text-[0.875rem] text-gold">
            {t('maskedSent')}
          </p>
        ) : null}
        <p className="text-[0.8125rem] text-mist-dim">{t('protection')}</p>
      </div>
    </div>
  )
}
