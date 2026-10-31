'use client'

import { Button, useAuth, useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

const box: React.CSSProperties = {
  border: '1px solid rgba(198,161,91,0.45)',
  padding: '1.25rem 1.5rem',
  marginBottom: '1.5rem',
  display: 'grid',
  gap: '1rem',
}
const control: React.CSSProperties = { width: '100%', padding: '0.6rem 0.75rem', marginTop: 4 }

/** Owner's decision on a trade application: approve with a tier, ask for more, or reject. */
export function TradeApplicationActions() {
  const { id } = useDocumentInfo()
  const { user } = useAuth<{ roles?: string[] }>()
  const status = useFormFields(([fields]) => fields.status?.value as string | undefined)
  const [tiers, setTiers] = useState<{ id: number; name: string }[]>([])
  const [tierId, setTierId] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    fetch('/api/trade-tiers?limit=50&sort=rank&depth=0', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return
        setTiers(d.docs.map((t: { id: number; name: string }) => ({ id: t.id, name: t.name })))
        if (d.docs[0]) setTierId(String(d.docs[0].id))
      })
      .catch(() => {})
  }, [])

  if (!id) return null
  const owner = Boolean(user?.roles?.includes('owner'))
  const open = status === 'submitted' || status === 'more_info'

  const decide = async (decision: 'approve' | 'reject' | 'more_info') => {
    if (decision === 'reject' && !window.confirm('Reject this application? The applicant will see your note.')) return
    setBusy(true)
    setMessage(null)
    const res = await fetch(`/api/trade-applications/${id}/decide`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, note, tierId }),
    })
    const body = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) return setMessage({ ok: false, text: body.error ?? 'Something went wrong.' })
    setMessage({ ok: true, text: 'Saved. The applicant has been emailed.' })
    window.setTimeout(() => window.location.reload(), 900)
  }

  return (
    <div style={box}>
      <div>
        <div style={{ fontSize: 12, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.7 }}>Decision</div>
        <p style={{ margin: '0.4rem 0 0', opacity: 0.85 }}>
          {open ? 'Check the business is real (website or social page) before approving.' : 'This application has been decided.'}
        </p>
      </div>
      {open && owner ? (
        <div style={{ display: 'grid', gap: 10, maxWidth: 560 }}>
          {tiers.length ? (
            <label style={{ display: 'block', fontSize: 13 }}>
              Trade tier
              <select style={control} value={tierId} onChange={(e) => setTierId(e.target.value)}>
                {tiers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p style={{ margin: 0, color: '#ff8a8a' }}>Add a trade tier first (Trade → Trade tiers).</p>
          )}
          <label style={{ display: 'block', fontSize: 13 }}>
            Note for the applicant (needed for reject or more information)
            <textarea rows={3} style={control} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button size="small" disabled={busy || !tiers.length} onClick={() => decide('approve')}>
              Approve trade access
            </Button>
            <Button size="small" buttonStyle="secondary" disabled={busy} onClick={() => decide('more_info')}>
              Ask for more information
            </Button>
            <Button size="small" buttonStyle="secondary" disabled={busy} onClick={() => decide('reject')}>
              Reject
            </Button>
          </div>
        </div>
      ) : open ? (
        <p style={{ margin: 0, opacity: 0.75 }}>Only the Owner can decide trade applications.</p>
      ) : null}
      {message ? <p style={{ margin: 0, color: message.ok ? '#9FD8DF' : '#ff8a8a' }}>{message.text}</p> : null}
    </div>
  )
}
