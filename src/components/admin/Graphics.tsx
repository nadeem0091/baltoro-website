import { Monogram } from '@/components/brand/Monogram'
import { Wordmark } from '@/components/brand/Wordmark'

/** Admin login screen logo */
export function AdminLogo() {
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 18, color: '#F3EEE5' }}>
      <Monogram inline className="baltoro-admin-monogram" />
      <Wordmark inline className="baltoro-admin-wordmark" />
    </div>
  )
}

/** Admin navigation icon */
export function AdminIcon() {
  return <Monogram inline className="baltoro-admin-icon" />
}
