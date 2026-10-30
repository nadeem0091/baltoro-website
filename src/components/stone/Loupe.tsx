'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * The jeweler's loupe (spec 4.5 #2): on desktop the cursor becomes a round lens
 * that magnifies the stone. `zoomContent` can supply a sharper version.
 * Touch devices keep native pinch-zoom instead.
 */
export function Loupe({
  children,
  zoomContent,
  zoom = 3,
  size = 200,
}: {
  children: ReactNode
  zoomContent?: ReactNode
  zoom?: number
  size?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [fine, setFine] = useState(false)
  const [pos, setPos] = useState<{ x: number; y: number; w: number; h: number } | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setFine(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  return (
    <div
      ref={ref}
      className="relative h-full w-full"
      style={{ cursor: fine && pos ? 'none' : undefined }}
      onPointerMove={(e) => {
        if (!fine || !ref.current) return
        const r = ref.current.getBoundingClientRect()
        setPos({ x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height })
      }}
      onPointerLeave={() => setPos(null)}
    >
      {children}
      {fine && pos ? (
        <div
          aria-hidden
          className="pointer-events-none absolute z-10 overflow-hidden rounded-full bg-obsidian shadow-[0_20px_60px_rgba(0,0,0,0.6)] ring-1 ring-gold/60"
          style={{ width: size, height: size, left: pos.x - size / 2, top: pos.y - size / 2 }}
        >
          <div
            className="absolute"
            style={{
              width: pos.w,
              height: pos.h,
              transformOrigin: '0 0',
              transform: `translate(${size / 2 - pos.x * zoom}px, ${size / 2 - pos.y * zoom}px) scale(${zoom})`,
            }}
          >
            {zoomContent ?? children}
          </div>
          {/* Lens rim and a faint reticle, like a 10× triplet loupe */}
          <div className="absolute inset-0 rounded-full shadow-[inset_0_0_0_6px_rgba(10,10,12,0.55),inset_0_0_40px_rgba(0,0,0,0.5)]" />
        </div>
      ) : null}
    </div>
  )
}
