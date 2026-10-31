import Link from 'next/link'
import type { Payload } from 'payload'

import { countSamples } from '@/seed/samples'

import { SampleDataNotice } from './SampleDataNotice'

const CONTACTS = [
  ['whatsapp', 'WhatsApp'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['address', 'Address'],
] as const

const banner = (tone: 'red' | 'gold') => ({
  padding: '0.75rem 1.5rem',
  fontSize: '0.875rem',
  borderBottom: '1px solid',
  background: tone === 'red' ? '#5c1420' : 'rgba(198,161,91,0.14)',
  borderColor: tone === 'red' ? '#9B1B30' : 'rgba(198,161,91,0.35)',
  color: '#F3EEE5',
})

/**
 * Shown above every admin page while the live site still has something to fix:
 * sample data, or empty contact details (the public site hides those, so the Owner
 * would not otherwise notice). Update 02+03 A2 and A3.
 */
export async function LiveSiteWarnings({ payload }: { payload: Payload }) {
  const [samples, settings] = await Promise.all([
    countSamples(payload),
    payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true }),
  ])
  const missing = CONTACTS.filter(([field]) => !String(settings[field] ?? '').trim()).map(([, label]) => label)

  if (samples.total === 0 && missing.length === 0) return null
  return (
    <div role="status">
      {samples.total > 0 ? (
        <div style={banner('red')}>
          <strong>Sample data is still live.</strong> {samples.stones} sample stones, {samples.shops} sample shops and{' '}
          {samples.users} sample accounts are on the public site. Delete them on the{' '}
          <Link href="/admin" style={{ color: 'inherit', textDecoration: 'underline' }}>
            dashboard
          </Link>{' '}
          before launch.
        </div>
      ) : null}
      {missing.length > 0 ? (
        <div style={banner('gold')}>
          <strong>Your contact details are missing on the live site:</strong> {missing.join(', ')}. Add them in{' '}
          <Link href="/admin/globals/site-settings" style={{ color: 'inherit', textDecoration: 'underline' }}>
            Site Settings → Contact
          </Link>
          .
        </div>
      ) : null}
    </div>
  )
}

/** The dashboard's delete button, shown only while sample data exists. */
export async function SampleDataPanel({ payload }: { payload: Payload }) {
  const { total } = await countSamples(payload)
  if (total === 0) return null
  return <SampleDataNotice />
}
