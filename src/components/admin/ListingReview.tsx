'use client'

import { Button, useDocumentInfo } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

type Info = {
  status: string
  house: boolean
  seller: { shopName: string; level: string; id: number } | null
  canDecide: boolean
  note: string | null
  reviewedAt: string | null
  flags: { code: string; detail: string }[]
}

const box: React.CSSProperties = {
  border: '1px solid rgba(198,161,91,0.45)',
  padding: '1.25rem 1.5rem',
  marginBottom: '1.5rem',
  display: 'grid',
  gap: '1rem',
}

const FLAG_LABEL: Record<string, string> = {
  duplicate_photo: 'Photo matches another seller',
  price_high: 'Price far above similar stones',
  price_low: 'Price far below similar stones',
  new_account_high_value: 'New account, high value',
}

/**
 * Review panel at the top of a seller's listing (spec 9.4): automatic checks
 * and Approve / Ask for changes / Reject. House stones skip this.
 */
export function ListingReview() {
  const { id } = useDocumentInfo()
  const [info, setInfo] = useState<Info | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    if (!id) return
    let alive = true
    fetch(`/api/stones/${id}/review`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Info | null) => alive && data && setInfo(data))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [id])

  if (!id || !info || info.house) return null

  const decide = async (decision: 'approve' | 'changes' | 'reject') => {
    if (decision === 'reject' && !window.confirm('Reject this listing? The seller will be told why.')) return
    setBusy(true)
    setMessage(null)
    const res = await fetch(`/api/stones/${id}/review`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, note }),
    })
    const body = await res.json().catch(() => ({}))
    setBusy(false)
    if (!res.ok) return setMessage({ ok: false, text: body.error ?? 'Something went wrong.' })
    setMessage({ ok: true, text: 'Saved. The seller has been notified.' })
    window.setTimeout(() => window.location.reload(), 900)
  }

  return (
    <div style={box}>
      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 12, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.7 }}>Listing review</div>
          <div style={{ fontSize: 20, marginTop: 4 }}>{info.status}</div>
        </div>
        {info.seller ? (
          <div>
            <div style={{ fontSize: 12, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.7 }}>Seller</div>
            <div style={{ marginTop: 6 }}>
              <a href={`/admin/collections/seller-profiles/${info.seller.id}`}>{info.seller.shopName}</a> ({info.seller.level})
            </div>
          </div>
        ) : null}
      </div>

      {info.flags.length ? (
        <div style={{ borderInlineStart: '3px solid #C2335A', paddingInlineStart: 12 }}>
          <strong>Automatic checks found {info.flags.length === 1 ? 'something' : `${info.flags.length} things`} to look at</strong>
          <ul style={{ margin: '0.5rem 0 0', paddingInlineStart: 18 }}>
            {info.flags.map((f, i) => (
              <li key={i}>
                {FLAG_LABEL[f.code] ?? f.code}: {f.detail}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p style={{ margin: 0, opacity: 0.75 }}>Automatic checks found nothing unusual.</p>
      )}

      {info.note ? (
        <p style={{ margin: 0, fontSize: 13, opacity: 0.8 }}>
          Last note to seller: {info.note}
          {info.reviewedAt ? ` (${new Date(info.reviewedAt).toLocaleDateString()})` : ''}
        </p>
      ) : null}

      {info.canDecide ? (
        <div style={{ display: 'grid', gap: 10, maxWidth: 560 }}>
          <label style={{ display: 'block', fontSize: 13 }}>
            Note for the seller (needed for changes or reject)
            <textarea rows={3} style={{ width: '100%', padding: '0.6rem 0.75rem', marginTop: 4 }} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button size="small" disabled={busy} onClick={() => decide('approve')}>
              Approve and publish
            </Button>
            <Button size="small" buttonStyle="secondary" disabled={busy} onClick={() => decide('changes')}>
              Ask for changes
            </Button>
            <Button size="small" buttonStyle="secondary" disabled={busy} onClick={() => decide('reject')}>
              Reject
            </Button>
          </div>
        </div>
      ) : null}
      {message ? <p style={{ margin: 0, color: message.ok ? '#9FD8DF' : '#ff8a8a' }}>{message.text}</p> : null}
    </div>
  )
}
