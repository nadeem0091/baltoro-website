import type { Metadata } from 'next'

import { Breadcrumbs } from '@/components/catalog/Breadcrumbs'
import { ColorExplorer } from '@/components/catalog/ColorExplorer'
import { getColorCounts, getColorTree } from '@/lib/catalog/color-tree'

export const metadata: Metadata = {
  title: 'Gemstones by color',
  description: 'Every gem color, from the spectrum to the shades the trade uses for them, and the stones on sale in each.',
  alternates: { canonical: '/colors' },
}

export const revalidate = 600

export default async function ColorsPage() {
  const [{ families, shades }, counts] = await Promise.all([getColorTree(), getColorCounts()])
  return (
    <div className="container-x pt-10 pb-24 lg:pt-16">
      <header className="pb-10">
        <Breadcrumbs
          crumbs={[
            { name: 'Collection', href: '/collection' },
            { name: 'All colors', href: '/colors' },
          ]}
          className="mb-5"
        />
        <h1 className="text-d1 text-ivory">Gemstones by color</h1>
      </header>
      <ColorExplorer
        families={families.map((f) => ({
          name: f.name,
          slug: f.slug,
          hex: f.hex,
          hex2: f.hex2,
          description: f.description,
          spectrum: f.spectrum,
          count: counts.families[f.slug] ?? 0,
        }))}
        shades={shades.map((s) => ({
          name: s.name,
          slug: s.slug,
          family: s.family,
          hex: s.hex,
          hex2: s.hex2,
          description: s.description,
          labOnly: s.labOnly,
          count: counts.shades[s.slug] ?? 0,
        }))}
      />
    </div>
  )
}
