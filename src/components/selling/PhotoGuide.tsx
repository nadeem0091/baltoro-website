'use client'

import { useTranslations } from 'next-intl'

/** Small line drawings for each shot, in the facet style (no stock photos to license). */
const ICONS: Record<string, React.ReactNode> = {
  face: (
    <>
      <rect x="4" y="4" width="40" height="40" />
      <path d="M24 13l9 7-9 15-9-15z M15 20h18 M24 13v22" />
    </>
  ),
  light: (
    <>
      <rect x="6" y="6" width="22" height="30" />
      <path d="M17 6v30 M6 21h22 M34 30l8-4 M34 36h9 M34 42l8 4" />
    </>
  ),
  profile: <path d="M8 20h32 M12 20l4-6h16l4 6 M8 20l16 18 16-18" />,
  scale: (
    <>
      <path d="M20 14l7 6-7 11-7-11z" />
      <rect x="4" y="34" width="40" height="8" />
      <path d="M10 34v4 M16 34v3 M22 34v4 M28 34v3 M34 34v4 M40 34v3" />
    </>
  ),
  video: (
    <>
      <rect x="4" y="10" width="40" height="28" />
      <path d="M20 18l10 6-10 6z" />
      <path d="M10 44c8 3 20 3 28 0" />
    </>
  ),
  honest: (
    <>
      <circle cx="20" cy="20" r="11" />
      <path d="M28 28l12 12 M16 18h2 M21 23h2" />
    </>
  ),
}
const SHOTS = ['face', 'light', 'profile', 'scale', 'video', 'honest'] as const

/** "How to photograph a stone" inside the listing form (Update 02+03 E9). */
export function PhotoGuide() {
  const t = useTranslations('selling.wizard.photoGuide')
  return (
    <details className="group border border-hairline" open>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 text-[0.9375rem] text-ivory [&::-webkit-details-marker]:hidden">
        {t('title')}
        <span aria-hidden className="text-gold transition-transform duration-500 ease-gem group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="grid gap-5 border-t border-hairline px-5 py-5">
        <p className="text-[0.875rem] text-mist">{t('intro')}</p>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SHOTS.map((k) => (
            <li key={k} className="grid grid-cols-[48px_1fr] gap-4">
              <svg aria-hidden viewBox="0 0 48 48" className="size-12 text-gold" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
                {ICONS[k]}
              </svg>
              <div>
                <p className="text-[0.9375rem] text-ivory">{t(`shots.${k}.title`)}</p>
                <p className="mt-1 text-[0.8125rem] leading-relaxed text-mist">{t(`shots.${k}.text`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </details>
  )
}
