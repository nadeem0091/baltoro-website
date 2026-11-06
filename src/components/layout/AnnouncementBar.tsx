import Link from 'next/link'

import type { SiteSetting } from '@/payload-types'

/** Slim, editable line above the header (spec 6.1). Never a pop-up, never a countdown. */
export function AnnouncementBar({ announcement }: { announcement: SiteSetting['announcement'] }) {
  if (!announcement?.enabled || !announcement.text) return null
  // Phones get a shorter line instead of a cut-off one (Update 02+03 E8)
  const short = announcement.shortText?.trim() || announcement.text.split('·')[0].trim()
  const content = (
    <span className="truncate text-[0.6875rem] tracking-[0.2em] text-mist uppercase">
      <span className="sm:hidden">{short}</span>
      <span className="hidden sm:inline">{announcement.text}</span>
    </span>
  )
  return (
    <div className="fixed inset-x-0 top-0 z-30 flex h-[var(--announce-h)] items-center justify-center border-b border-hairline bg-obsidian px-4">
      {announcement.link ? (
        <Link href={announcement.link} className="min-w-0 hover:text-ivory">
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  )
}
