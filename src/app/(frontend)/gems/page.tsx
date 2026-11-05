import type { Metadata } from 'next'

import { Breadcrumbs } from '@/components/catalog/Breadcrumbs'
import { GemIndex, type GemIndexEntry } from '@/components/catalog/GemIndex'
import { getColorTree } from '@/lib/catalog/color-tree'
import { getGemCounts, getGemTree } from '@/lib/catalog/gem-tree'

export const metadata: Metadata = {
  title: 'All gems A–Z',
  description: 'Every gem family, gem and type on BALTORO, from agate to zircon, with the stones on sale in each.',
  alternates: { canonical: '/gems' },
}

export const revalidate = 600

export default async function GemsIndexPage() {
  const [tree, { families }] = await Promise.all([getGemTree(), getColorTree()])
  const counts = await getGemCounts(tree)
  const entries: GemIndexEntry[] = tree.nodes.map((n) => ({
    name: n.name,
    slug: n.slug,
    color: n.color,
    colors: n.colorFamilies,
    parent: n.parentId !== null ? (tree.byId.get(n.parentId)?.name ?? null) : null,
    aliases: n.aliases,
    foundInPakistan: n.foundInPakistan,
    count: counts.get(n.id) ?? 0,
  }))

  return (
    <div className="container-x pt-10 pb-24 lg:pt-16">
      <header className="pb-10">
        <Breadcrumbs
          crumbs={[
            { name: 'Collection', href: '/collection' },
            { name: 'All gems', href: '/gems' },
          ]}
          className="mb-5"
        />
        <h1 className="text-d1 text-ivory">All gems A–Z</h1>
      </header>
      <GemIndex entries={entries} colors={families.map((c) => ({ value: c.slug, label: c.name }))} />
    </div>
  )
}
