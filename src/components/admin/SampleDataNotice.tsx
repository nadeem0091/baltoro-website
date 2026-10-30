'use client'

import { Button, useAuth } from '@payloadcms/ui'
import { useState } from 'react'

/** Dashboard notice with a one-click way to remove all sample data (Owner only). */
export function SampleDataNotice() {
  const { user } = useAuth<{ roles?: string[] }>()
  const [state, setState] = useState<'idle' | 'working' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')

  if (!user?.roles?.includes('owner')) return null

  const remove = async () => {
    if (!window.confirm('Delete ALL sample stones, sample sellers and sample accounts? Your own data is not touched.')) return
    setState('working')
    try {
      const res = await fetch('/api/samples', { method: 'DELETE', credentials: 'include' })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error ?? 'Failed')
      setMessage(`Deleted ${body.stones} stones, ${body['seller-profiles']} sellers and ${body.users} accounts.`)
      setState('done')
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Something went wrong.')
      setState('error')
    }
  }

  return (
    <div
      style={{
        border: '1px solid rgba(198,161,91,0.35)',
        padding: '1.25rem 1.5rem',
        marginBottom: '2rem',
        display: 'flex',
        gap: '1.5rem',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
      }}
    >
      <div>
        <strong>Sample data</strong>
        <p style={{ margin: '0.25rem 0 0', opacity: 0.8 }}>
          {state === 'done' || state === 'error'
            ? message
            : 'Stones and sellers marked "Sample" are for testing the design. Delete them before launch.'}
        </p>
      </div>
      {state !== 'done' ? (
        <Button buttonStyle="secondary" size="small" disabled={state === 'working'} onClick={remove}>
          {state === 'working' ? 'Deleting…' : 'Delete all sample data'}
        </Button>
      ) : null}
    </div>
  )
}
