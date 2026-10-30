'use client'

import { useMemo, useState } from 'react'

import { outlineFor, type GemArtShape } from './gem-art'

const CARD_MM = { w: 85.6, h: 53.98 } // ISO/IEC 7810 ID-1 bank card
const STORAGE_KEY = 'baltoro:px-per-mm'
const DEFAULT_PX_PER_MM = 96 / 25.4 // CSS reference pixel; not physical on most screens

type Props = {
  lengthMm: number
  widthMm: number
  shape: GemArtShape | null
  color: string
  title: string
}

/**
 * True-size viewer (spec 4.5 #3): the stone's outline to scale next to a
 * fingertip and a coin, plus an "actual size on my screen" mode after a
 * one-time calibration against a bank card (saved in this browser only).
 */
export function TrueSizeViewer({ lengthMm, widthMm, shape, color, title }: Props) {
  const [mode, setMode] = useState<'compare' | 'actual' | 'calibrate'>('compare')
  // Only rendered after the visitor opens "True size", so the browser is available here
  const [pxPerMm, setPxPerMm] = useState<number | null>(() => {
    try {
      const v = Number(window.localStorage.getItem(STORAGE_KEY))
      return v > 1 && v < 40 ? v : null
    } catch {
      return null // Storage blocked: calibration simply isn't remembered
    }
  })
  const [draft, setDraft] = useState(() => (pxPerMm ?? DEFAULT_PX_PER_MM) * CARD_MM.w)

  // Stone outline in mm, length vertical (as photographed)
  const stonePath = useMemo(() => {
    const pts = outlineFor(shape ?? 'oval')
    const xs = pts.map((p) => p[0])
    const ys = pts.map((p) => p[1])
    const sx = widthMm / (Math.max(...xs) - Math.min(...xs))
    const sy = lengthMm / (Math.max(...ys) - Math.min(...ys))
    const minX = Math.min(...xs)
    const minY = Math.min(...ys)
    return 'M' + pts.map(([x, y]) => `${((x - minX) * sx).toFixed(2)} ${((y - minY) * sy).toFixed(2)}`).join('L') + 'Z'
  }, [shape, lengthMm, widthMm])

  // Scene, in millimeters: stone, fingertip (~16 mm wide), US quarter (24.26 mm)
  const gap = 8
  const finger = { w: 16, h: 22 }
  const coin = 24.26
  const tallest = Math.max(lengthMm, finger.h, coin)
  const sceneW = widthMm + gap + finger.w + gap + coin
  const sceneH = tallest + 12
  const base = tallest
  const fingerX = widthMm + gap
  const coinX = fingerX + finger.w + gap

  const scene = (
    <svg
      viewBox={`-2 -2 ${sceneW + 4} ${sceneH + 4}`}
      role="img"
      aria-label={`${title}: ${lengthMm} × ${widthMm} mm, shown next to a fingertip and a US quarter`}
      style={
        mode === 'actual' && pxPerMm
          ? { width: (sceneW + 4) * pxPerMm, height: (sceneH + 4) * pxPerMm }
          : { width: '100%', height: 'auto' }
      }
    >
      <g transform={`translate(0 ${base - lengthMm})`}>
        <path d={stonePath} fill={color} fillOpacity="0.85" stroke="#F3EEE5" strokeWidth="0.25" />
      </g>
      <path
        d={`M${fingerX} ${base} V${base - finger.h + finger.w / 2} a${finger.w / 2} ${finger.w / 2} 0 0 1 ${finger.w} 0 V${base}`}
        fill="none"
        stroke="#A9A9B4"
        strokeWidth="0.35"
        strokeDasharray="1 0.8"
      />
      <circle cx={coinX + coin / 2} cy={base - coin / 2} r={coin / 2} fill="none" stroke="#C6A15B" strokeWidth="0.35" />
      {/* mm ruler */}
      <g stroke="#A9A9B4" strokeWidth="0.2">
        <line x1="0" y1={base + 3} x2={sceneW} y2={base + 3} />
        {Array.from({ length: Math.floor(sceneW) + 1 }, (_, i) => (
          <line key={i} x1={i} y1={base + 3} x2={i} y2={base + (i % 10 === 0 ? 5.5 : i % 5 === 0 ? 4.6 : 3.9)} />
        ))}
      </g>
      <g fill="#A9A9B4" fontSize="2.4" fontFamily="var(--font-plex-mono), monospace">
        {Array.from({ length: Math.floor(sceneW / 10) + 1 }, (_, i) => (
          <text key={i} x={i * 10} y={base + 8.5} textAnchor="middle">
            {i * 10}
          </text>
        ))}
      </g>
    </svg>
  )

  const tab = (m: typeof mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === m}
      onClick={() => setMode(m)}
      className={
        mode === m
          ? 'border-b border-gold pb-1 text-ivory'
          : 'border-b border-transparent pb-1 text-mist hover:text-ivory'
      }
    >
      {label}
    </button>
  )

  return (
    <div className="grid h-full content-center gap-6 p-6 sm:p-10">
      <div className="flex flex-wrap gap-6 text-[0.8125rem] tracking-[0.12em] uppercase">
        {tab('compare', 'Compare')}
        {tab('actual', 'Actual size')}
        {tab('calibrate', 'Calibrate')}
      </div>

      {mode === 'calibrate' || (mode === 'actual' && !pxPerMm) ? (
        <div className="grid gap-5">
          <p className="max-w-[46ch] text-[0.9375rem] text-mist">
            Hold any bank card flat against your screen. Move the slider until the outline matches the card exactly. We
            remember this on this device only.
          </p>
          <div className="overflow-hidden">
            <div
              className="border border-gold"
              style={{ width: draft, height: draft * (CARD_MM.h / CARD_MM.w), borderRadius: draft * 0.037 }}
            />
          </div>
          <label className="grid gap-2 text-[0.8125rem] text-mist">
            Card width on screen
            <input
              type="range"
              min={150}
              max={700}
              step={1}
              value={draft}
              onChange={(e) => setDraft(Number(e.target.value))}
              className="w-full max-w-md accent-[var(--gold)]"
            />
          </label>
          <div>
            <button
              type="button"
              onClick={() => {
                const v = draft / CARD_MM.w
                setPxPerMm(v)
                try {
                  window.localStorage.setItem(STORAGE_KEY, String(v))
                } catch {
                  // Not stored; still works for this visit
                }
                setMode('actual')
              }}
              className="facet-frame h-11 px-5 text-[0.75rem] font-medium tracking-[0.16em] text-obsidian uppercase [--facet-border:var(--gold)] [--facet-fill:var(--gold)] [--facet:8px]"
            >
              Save and show actual size
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          <div className={mode === 'actual' ? 'overflow-auto' : undefined}>{scene}</div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.8125rem] text-mist">
            <li className="data text-ivory">
              {lengthMm} × {widthMm} mm
            </li>
            <li>Dashed: fingertip, about 16 mm wide</li>
            <li>Gold circle: US quarter, 24.26 mm</li>
          </ul>
          {mode === 'compare' ? (
            <p className="text-[0.8125rem] text-mist-dim">Drawn to scale against each other, not to your screen.</p>
          ) : null}
        </div>
      )}
    </div>
  )
}
