import Image from 'next/image'

/** Small square photo, or a faceted placeholder in the gem's color. Never a broken image. */
export function Thumb({ src, color, size = 64, alt = '' }: { src: string | null; color: string; size?: number; alt?: string }) {
  return (
    <div className="relative aspect-square w-full overflow-hidden bg-basalt" style={{ maxWidth: size }}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <svg viewBox="0 0 40 40" aria-hidden className="h-full w-full">
          <path d="M20 6 32 16 20 34 8 16Z" fill={color} opacity="0.55" />
          <path d="M8 16h24M14 16l6-10 6 10-6 18-6-18Z" fill="none" stroke="#F3EEE5" strokeOpacity="0.35" strokeWidth="0.6" />
        </svg>
      )}
    </div>
  )
}
