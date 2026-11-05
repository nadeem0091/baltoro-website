import { getTranslations } from 'next-intl/server'

import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { getMenuGemTypes } from '@/lib/queries'
import { getSiteSettings } from '@/lib/settings'

import { HeaderClient, type NavLabels } from './HeaderClient'

/** Gem colors for the "By color" strip, in spectrum order (spec 4.2). */
export const SPECTRUM = [
  { name: 'Red', slug: 'red', hex: '#9B1B30' },
  { name: 'Pink', slug: 'pink', hex: '#D9548A' },
  { name: 'Orange', slug: 'orange', hex: '#D98A3D' },
  { name: 'Yellow', slug: 'yellow', hex: '#E3A428' },
  { name: 'Green', slug: 'green', hex: '#0F7A4F' },
  { name: 'Yellow-green', slug: 'yellow-green', hex: '#9DBA3A' },
  { name: 'Blue-green', slug: 'blue-green', hex: '#7FCFD6' },
  { name: 'Blue', slug: 'blue', hex: '#1F4FA3' },
  { name: 'Purple', slug: 'purple', hex: '#6E3FA3' },
] as const

export async function Header() {
  const [settings, gemTypes, t, tc] = await Promise.all([
    getSiteSettings(),
    getMenuGemTypes(),
    getTranslations('nav'),
    getTranslations('common'),
  ])

  const labels: NavLabels = {
    collection: t('collection'),
    sellers: t('sellers'),
    trade: t('trade'),
    sell: t('sell'),
    story: t('story'),
    guide: t('guide'),
    byGem: t('byGem'),
    allGems: t('allGems'),
    findType: t('findType'),
    backToGems: t('backToGems'),
    allOf: t.raw('allOf') as string,
    noTypeMatch: t('noTypeMatch'),
    byColor: t('byColor'),
    byForm: t('byForm'),
    browseAll: t('browseAll'),
    browseAllNote: t('browseAllNote'),
    allStones: t('allStones'),
    privateViewing: t('privateViewing'),
    contact: t('contact'),
    menu: tc('menu'),
    close: tc('close'),
    search: tc('search'),
    account: tc('account'),
    wishlist: tc('wishlist'),
    cart: tc('cart'),
    currency: tc('currency', { code: settings.defaultCurrency ?? 'USD' }),
  }

  return (
    <HeaderClient
      brand={settings.brandName}
      currency={settings.defaultCurrency ?? 'USD'}
      gemTypes={gemTypes}
      spectrum={SPECTRUM.map((c) => ({ ...c }))}
      forms={STONE_FORMS.map((f) => ({ label: f.plural, slug: f.slug }))}
      whatsapp={settings.whatsapp ?? null}
      labels={labels}
    />
  )
}
