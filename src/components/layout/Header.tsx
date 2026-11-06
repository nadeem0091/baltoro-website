import { getTranslations } from 'next-intl/server'

import { STONE_FORMS } from '@/components/stone/gem-art-options'
import { getColorCounts, getColorTree } from '@/lib/catalog/color-tree'
import { getMenuGemTypes } from '@/lib/queries'
import { getSiteSettings } from '@/lib/settings'
import { getJournalPresence } from '@/lib/videos'

import { HeaderClient, type NavLabels } from './HeaderClient'

export async function Header() {
  const [settings, gemTypes, colorTree, colorCounts, t, tc, presence] = await Promise.all([
    getSiteSettings(),
    getMenuGemTypes(),
    getColorTree(),
    getColorCounts(),
    getTranslations('nav'),
    getTranslations('common'),
    getJournalPresence(),
  ])

  const labels: NavLabels = {
    collection: t('collection'),
    sellers: t('sellers'),
    trade: t('trade'),
    sell: t('sell'),
    story: t('story'),
    guide: t('guide'),
    origins: t('origins'),
    journal: t('journal'),
    byGem: t('byGem'),
    allColors: t('allColors'),
    backToColors: t('backToColors'),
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
      colors={colorTree.families.map((c) => ({ name: c.name, slug: c.slug, hex: c.hex, hex2: c.hex2, count: colorCounts.families[c.slug] ?? 0 }))}
      forms={STONE_FORMS.map((f) => ({ label: f.plural, slug: f.slug }))}
      whatsapp={settings.whatsapp ?? null}
      labels={labels}
      showJournal={presence.stories + presence.videos > 0}
    />
  )
}
