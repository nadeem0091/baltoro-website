import { useId } from 'react'

import { gemArt, type GemArtForm, type GemArtShape } from './gem-art'

type Props = {
  form: GemArtForm
  shape?: GemArtShape | null
  color: string
  seed?: string
  className?: string
  /** Describes the stone for screen readers, e.g. "Oval aquamarine, illustration" */
  label: string
}

/** Elegant faceted placeholder, tinted in the gem's color. Never a broken image. */
export function GemArt({ form, shape, color, seed, className, label }: Props) {
  const id = useId()
  const art = gemArt({ form, shape, color, seed })

  return (
    <svg viewBox="0 0 400 500" className={className} role="img" aria-label={label}>
      <defs>
        {art.domes.map((d, i) => (
          <radialGradient key={i} id={`${id}d${i}`} cx="0.36" cy="0.3" r="0.78">
            <stop offset="0" stopColor={d.light} />
            <stop offset="0.38" stopColor={d.base} />
            <stop offset="1" stopColor={d.dark} />
          </radialGradient>
        ))}
        <radialGradient id={`${id}glow`} cx="0.5" cy="0.47" r="0.5">
          <stop offset="0" stopColor={color} stopOpacity="0.32" />
          <stop offset="0.55" stopColor={color} stopOpacity="0.07" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="400" height="500" fill={`url(#${id}glow)`} />

      {art.ellipses.map((e, i) => (
        <ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill={e.fill} opacity={e.opacity} />
      ))}

      <g stroke={art.edge} strokeOpacity="0.32" strokeWidth="0.7" strokeLinejoin="round">
        {art.polys.map((p, i) => (
          <polygon key={i} points={p.points} fill={p.fill} />
        ))}
      </g>

      {art.domes.map((d, i) => (
        <g key={i}>
          <ellipse cx={d.cx} cy={d.cy} rx={d.rx} ry={d.ry} fill={`url(#${id}d${i})`} />
          <ellipse
            cx={d.cx - d.rx * 0.32}
            cy={d.cy - d.ry * 0.42}
            rx={d.rx * 0.22}
            ry={d.ry * 0.1}
            fill="#fffaf0"
            opacity="0.5"
            transform={`rotate(-28 ${d.cx - d.rx * 0.32} ${d.cy - d.ry * 0.42})`}
          />
        </g>
      ))}

      {art.lines.map((l, i) => (
        <path
          key={i}
          d={l.d}
          fill="none"
          stroke={l.stroke}
          strokeWidth={l.width}
          strokeOpacity={l.opacity}
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}
