import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { BaltoroStoneMark, BaltoroVerifiedMark, VerifiedSellerMark } from '@/components/brand/Marks'
import { Price } from '@/components/layout/SiteState'
import { CloudinaryImage } from '@/components/ui/CloudinaryImage'
import { Tag } from '@/components/ui/Tag'
import { keySpecs } from '@/lib/format'
import { stoneHref } from '@/lib/links'
import type { StoneCardView } from '@/lib/views/stone'
import { cn } from '@/utilities/ui'

import { GemArt } from './GemArt'

type Props = {
  stone: StoneCardView
  /** Above-the-fold cards load their image eagerly */
  priority?: boolean
  className?: string
}

/**
 * The one card every listing uses, whoever the seller (spec 4.10).
 * The stone leads; seller attribution stays quiet.
 */
export async function StoneCard({ stone, priority, className }: Props) {
  const t = await getTranslations('stone')
  const specs = keySpecs(stone)
  const unit = stone.price ? t(`perUnit.${stone.price.unit}` as 'perUnit.stone') : ''
  const href = stoneHref(stone)

  return (
    <article className={cn('group relative min-w-0', className)}>
      <Link href={href} className="block focus-visible:outline-none">
        <div
          data-sheen
          className="stone-media facet-frame card-frame"
          style={{ ['--glow' as string]: stone.art.color }}
        >
          <div className="spotlight absolute inset-[1px] -z-0" />
          <div className="card-zoom">
            {stone.image ? (
              <CloudinaryImage
                src={stone.image.url}
                alt={stone.image.alt}
                fill
                sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw"
                className="object-cover"
                priority={priority}
              />
            ) : (
              <GemArt
                form={stone.form}
                shape={stone.art.shape}
                color={stone.art.color}
                seed={stone.sku}
                label={`${stone.title}, illustration`}
                className="h-full w-full"
                priority={priority}
              />
            )}
          </div>
          {/* Unifying vignette over mixed phone photos (spec 4.7) */}
          <div className="card-vignette" />

          <div className="absolute start-3 top-3 flex gap-1.5">
            {stone.status === 'sold' ? <Tag tone="solid">{t('status.sold')}</Tag> : null}
            {stone.status === 'reserved' ? <Tag tone="gold">{t('status.reserved')}</Tag> : null}
            {stone.isSample ? <Tag tone="quiet">{t('sample')}</Tag> : null}
          </div>
        </div>

        <div className="card-body">
          <div className="flex items-start justify-between gap-3">
            <h3 className="card-title">
              {stone.title}
            </h3>
            {stone.baltoroVerified ? <BaltoroVerifiedMark className="mt-0.5 size-5 shrink-0" /> : null}
          </div>

          {specs ? <p className="data card-specs">{specs}</p> : null}

          <div className="card-tags">
            <Tag tone={stone.treatment.isNone ? 'glacier' : 'quiet'}>
              {stone.treatment.isNone ? t('untreated') : stone.treatment.name}
            </Tag>
            {stone.nature === 'lab-created' ? <Tag tone="gold">Lab-created</Tag> : null}
            <span className="truncate">{stone.origin ?? t('originUnknown')}</span>
          </div>

          <div className="card-foot">
            <p className="data shrink-0 text-[0.95rem] text-ivory">
              {stone.price ? (
                <Price minor={stone.price.minor} currency={stone.price.currency} unit={unit || undefined} />
              ) : (
                <span className="font-sans text-[0.8125rem] tracking-[0.08em] text-mist">
                  {t('priceOnRequest')}
                </span>
              )}
            </p>
            <p className="card-seller">
              {stone.seller.isHouse ? (
                <>
                  <BaltoroStoneMark className="block size-3.5 shrink-0" />
                  <span className="tracking-[0.18em]">{t('soldByHouse')}</span>
                </>
              ) : (
                <>
                  <span className="truncate">{t('soldBy', { shop: stone.seller.name })}</span>
                  {stone.seller.verified ? <VerifiedSellerMark className="size-3.5 shrink-0" /> : null}
                </>
              )}
            </p>
          </div>
        </div>
      </Link>
    </article>
  )
}
