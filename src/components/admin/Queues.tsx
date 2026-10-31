'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

type Queue = { key: string; label: string; count: number; href: string }

/** "What needs me today" on the admin dashboard (spec 12). Counts come from the server. */
export function Queues() {
  const [data, setData] = useState<{ queues: Queue[]; owner: boolean } | null>(null)

  useEffect(() => {
    let alive = true
    fetch('/api/admin-queues', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => alive && d && setData(d))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  if (!data) return null
  const busy = data.queues.filter((q) => q.count > 0)

  return (
    <div style={{ marginBottom: '2rem' }}>
      {/* The most common job, one tap from the dashboard (spec 12) */}
      <Link
        href="/admin/collections/stones/create"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 64,
          marginBottom: '1.5rem',
          background: '#C6A15B',
          color: '#0A0A0C',
          fontSize: 15,
          fontWeight: 600,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          textDecoration: 'none',
          clipPath: 'polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)',
        }}
      >
        + Add a stone
      </Link>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 400 }}>Needs attention</h2>
        {data.owner ? (
          <a href="/api/admin-reports/sales.csv" style={{ fontSize: 13 }}>
            Download sales and commission report (CSV)
          </a>
        ) : null}
      </div>
      {busy.length ? (
        <ul style={{ listStyle: 'none', padding: 0, margin: '1rem 0 0', display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          {busy.map((q) => (
            <li key={q.key}>
              <a
                href={q.href}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  padding: '0.9rem 1rem',
                  border: '1px solid rgba(198,161,91,0.35)',
                  textDecoration: 'none',
                }}
              >
                <span>{q.label}</span>
                <strong style={{ fontFamily: 'var(--font-mono, monospace)', fontSize: 18 }}>{q.count}</strong>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p style={{ margin: '0.75rem 0 0', opacity: 0.75 }}>Nothing is waiting. All queues are clear.</p>
      )}
    </div>
  )
}
