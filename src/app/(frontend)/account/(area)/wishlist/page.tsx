import type { Metadata } from 'next'

import { StoneCard } from '@/components/stone/StoneCard'
import { ButtonLink } from '@/components/ui/Button'
import { myWishlist } from '@/lib/account'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Wishlist', robots: { index: false } }

export default async function WishlistPage() {
  const user = (await currentUser())!
  const stones = await myWishlist(user)
  return (
    <>
      <h1 className="mb-8 text-d3 text-ivory">Wishlist</h1>
      {stones.length ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:gap-x-8">
          {stones.map((s) => (
            <li key={s.id} className="min-w-0">
              <StoneCard stone={s} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-start gap-5">
          <p className="text-mist">Choose “Save” on any stone to keep it here.</p>
          <ButtonLink href="/collection">Explore the Collection</ButtonLink>
        </div>
      )}
    </>
  )
}
