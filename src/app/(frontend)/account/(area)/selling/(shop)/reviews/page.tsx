import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { getPayload } from 'payload'

import { ReviewList } from '@/components/marketplace/Reviews'
import { ReviewReply } from '@/components/selling/SellerForms'
import { mySellerProfile, sellerReviews } from '@/lib/marketplace/views'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Reviews', robots: { index: false } }

export default async function SellerReviewsPage() {
  const user = (await currentUser())!
  const payload = await getPayload({ config: configPromise })
  const profile = (await mySellerProfile(payload, user))!
  const [reviews, t] = await Promise.all([sellerReviews(payload, profile.id, 100), getTranslations('selling.reviews')])
  return (
    <div>
      <h1 className="mb-3 text-d3 text-ivory">{t('title')}</h1>
      <p className="mb-10 max-w-[60ch] text-mist">{t('intro')}</p>
      {reviews.length ? (
        <ReviewList reviews={reviews} renderAfter={(r) => (r.reply ? null : <ReviewReply reviewId={r.id} />)} />
      ) : (
        <p className="border border-hairline p-8 text-mist">{t('empty')}</p>
      )}
    </div>
  )
}
