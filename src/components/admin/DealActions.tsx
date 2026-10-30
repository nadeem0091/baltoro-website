'use client'

import { Button, useDocumentInfo } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

type ActionInfo = { action: string; label: string; needs?: 'fee' | 'tracking' | 'note' | 'reference'; danger?: boolean }
type Info = { status: string; statusLabel: string; actions: ActionInfo[]; deals?: { id: number; number: string; status: string }[] }

const box: React.CSSProperties = {
  border: '1px solid rgba(198,161,91,0.45)',
  padding: '1.25rem 1.5rem',
  marginBottom: '1.5rem',
  display: 'grid',
  gap: '1rem',
}
const input: React.CSSProperties = { width: '100%', padding: '0.6rem 0.75rem', marginTop: 4 }

/**
 * "What can I do now?" panel at the top of every order and deal (spec 12:
 * one-click actions). The server decides which steps are allowed.
 */
export function DealActions() {
  const { id, collectionSlug } = useDocumentInfo()
  const [info, setInfo] = useState<Info | null>(null)
  const [open, setOpen] = useState<ActionInfo | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    if (!id) return
    let alive = true
    fetch(`/api/${collectionSlug}/${id}/actions`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Info | null) => {
        if (alive && data) setInfo(data)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [id, collectionSlug])

  if (!id || !info) return null

  const run = async (a: ActionInfo) => {
    if (a.needs && open?.action !== a.action) {
      setOpen(a)
      setFields({})
      return
    }
    if (a.danger && !window.confirm(`${a.label}? This cannot be undone.`)) return
    setBusy(true)
    setMessage(null)
    const res = await fetch(`/api/${collectionSlug}/${id}/act`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: a.action, ...fields }),
    })
    const body = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) {
      setMessage({ ok: false, text: body.error ?? 'Something went wrong.' })
      return
    }
    setMessage({ ok: true, text: 'Done. Everyone involved has been notified.' })
    setOpen(null)
    window.setTimeout(() => window.location.reload(), 900)
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label style={{ display: 'block', fontSize: 13 }}>
      {label}
      <input style={input} value={fields[name] ?? ''} onChange={(e) => setFields({ ...fields, [name]: e.target.value })} {...props} />
    </label>
  )

  return (
    <div style={box}>
      <div>
        <div style={{ fontSize: 12, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.7 }}>Status</div>
        <div style={{ fontSize: 20, marginTop: 4 }}>{info.statusLabel[0].toUpperCase() + info.statusLabel.slice(1)}</div>
      </div>
      {info.actions.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {info.actions.map((a) => (
            <Button key={a.action} buttonStyle={a.danger ? 'secondary' : 'primary'} size="small" disabled={busy} onClick={() => run(a)}>
              {a.label}
            </Button>
          ))}
        </div>
      ) : (
        <p style={{ margin: 0, opacity: 0.75 }}>Nothing to do here right now.</p>
      )}
      {open ? (
        <div style={{ display: 'grid', gap: 10, maxWidth: 480 }}>
          {open.needs === 'fee' ? field('fee', 'Insured shipping cost (in the order currency, e.g. 45.00)', { inputMode: 'decimal' }) : null}
          {open.needs === 'tracking' ? (
            <>
              {field('carrier', 'Courier (e.g. DHL)')}
              {field('trackingNumber', 'Tracking number')}
              {field('trackingUrl', 'Tracking link (optional, https://…)')}
            </>
          ) : null}
          {open.needs === 'note' ? field('note', 'Short note (the buyer sees this)') : null}
          {open.needs === 'reference' ? field('reference', 'Payment reference') : null}
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="small" disabled={busy} onClick={() => run(open)}>
              {busy ? 'Working…' : `Confirm: ${open.label}`}
            </Button>
            <Button size="small" buttonStyle="secondary" onClick={() => setOpen(null)}>
              Back
            </Button>
          </div>
        </div>
      ) : null}
      {info.deals?.length ? (
        <div style={{ fontSize: 13, opacity: 0.8 }}>
          Deals:{' '}
          {info.deals.map((d, i) => (
            <span key={d.id}>
              {i ? ', ' : ''}
              <a href={`/admin/collections/deals/${d.id}`}>{d.number}</a> ({d.status})
            </span>
          ))}
        </div>
      ) : null}
      {message ? <p style={{ margin: 0, color: message.ok ? 'var(--theme-success-500)' : 'var(--theme-error-500)' }}>{message.text}</p> : null}
    </div>
  )
}
