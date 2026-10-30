import { Monogram } from '@/components/brand/Monogram'
import { Wordmark } from '@/components/brand/Wordmark'

/** Admin login screen logo */
export function AdminLogo() {
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 18, color: '#F3EEE5' }}>
      <Monogram className="baltoro-admin-monogram" />
      <Wordmark className="baltoro-admin-wordmark" />
    </div>
  )
}

/** Admin navigation icon */
export function AdminIcon() {
  return <Monogram className="baltoro-admin-icon" />
}
