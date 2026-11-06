'use client'

import { Button, useDocumentInfo } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

type Option = { id: number; name: string; country?: string | null; kind?: string | null }

/** On an origin's page: merge this duplicate or misspelling into another place (Update 02+03 D). */
export function OriginMergeField() {
  const { id } = useDocumentInfo()
  const router = useRouter()
  const [options, setOptions] = useState<Option[]>([])
  const [into, setInto] = useState('')
  const [state, setState] = useState<'idle' | 'working' | 'error'>('idle')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!id) return
    fetch('/api/origins?limit=5000&depth=0&sort=name&where[status][not_equals]=pending&select[name]=true&select[country]=true&select[kind]=true', {
      credentials: 'include',
    })
      .then((r) => r.json())
      .then((d: { docs?: Option[] }) => setOptions((d.docs ?? []).filter((o) => o.id !== id)))
      .catch(() => {})
  }, [id])

  if (!id) return null

  const merge = async () => {
    const target = options.find((o) => String(o.id) === into)
    if (!target) return
    if (!window.confirm(`Merge this into "${target.name}"? Its stones, videos and places move there, its old address redirects, and this entry is deleted.`)) return
    setState('working')
    try {
      const res = await fetch('/api/origin-merge', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: id, into: Number(into) }),
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error ?? 'The merge did not complete.')
      router.push(`/admin/collections/origins/${into}`)
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The merge did not complete.')
      setState('error')
    }
  }

  return (
    <div style={{ border: '1px solid rgba(198,161,91,0.35)', padding: '1rem 1.25rem', margin: '0 0 1.5rem' }}>
      <strong>Merge a duplicate</strong>
      <p style={{ margin: '0.25rem 0 0.75rem', opacity: 0.8 }}>
        For a place added twice or spelled differently. Its name is kept as another spelling, and its old address redirects. To reject
        a place with no stones, delete it instead.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <select aria-label="Merge into" value={into} onChange={(e) => setInto(e.target.value)} style={{ minHeight: 40, minWidth: 240 }}>
          <option value="">Merge into…</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
              {o.kind !== 'country' && o.country ? ` (${o.country})` : ''}
            </option>
          ))}
        </select>
        <Button buttonStyle="secondary" size="small" disabled={!into || state === 'working'} onClick={merge}>
          {state === 'working' ? 'Merging…' : 'Merge'}
        </Button>
      </div>
      {state === 'error' ? <p role="alert">{message}</p> : null}
    </div>
  )
}
