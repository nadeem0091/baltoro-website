import { Monogram } from './Monogram'
import { SPRITE, SpriteIcon } from './Sprite'

/**
 * The three trust marks (spec 4.10). Used the same way everywhere, always with
 * an accessible name, never louder than the stone.
 */

type MarkProps = { className?: string; title?: string }

/** Verified Seller: a hexagonal crystal section with a tick, in glacier. */
export function VerifiedSellerMark({ className, title = 'Verified Seller' }: MarkProps) {
  return <SpriteIcon id={SPRITE.verifiedSeller} viewBox="0 0 20 20" className={className} label={title} />
}

/** BALTORO stone: the gold monogram, for stones BALTORO sells itself. */
export function BaltoroStoneMark({ className, title = 'BALTORO stone' }: MarkProps) {
  return (
    <span className={className} role="img" aria-label={title} title={title}>
      <Monogram variant="mono" className="block h-full w-full text-gold" />
    </span>
  )
}

/** BALTORO Verified: a gold seal. The stone was physically inspected by BALTORO. */
export function BaltoroVerifiedMark({ className, title = 'BALTORO Verified' }: MarkProps) {
  return <SpriteIcon id={SPRITE.baltoroVerified} viewBox="0 0 20 20" className={className} label={title} />
}
