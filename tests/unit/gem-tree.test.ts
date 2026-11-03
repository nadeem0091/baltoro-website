import { describe, expect, it } from 'vitest'

import {
  ancestorsOf,
  buildTree,
  childrenOf,
  descendantsOf,
  expandGemSlugs,
  findGemByName,
  menuGems,
  rollUpCounts,
  type GemNode,
} from '@/domain/gem-tree'

const node = (id: number, slug: string, parentId: number | null, extra: Partial<GemNode> = {}): GemNode => ({
  id,
  name: slug[0].toUpperCase() + slug.slice(1),
  slug,
  level: 'gem',
  parentId,
  menuGem: false,
  urlGem: slug,
  aliases: [],
  color: '#ffffff',
  colorFamily: null,
  foundInPakistan: false,
  order: 100,
  summary: null,
  ...extra,
})

const tree = buildTree([
  node(1, 'quartz', null, { level: 'family', menuGem: true, order: 10 }),
  node(2, 'amethyst', 1, { menuGem: true, order: 20 }),
  node(3, 'citrine', 1, { menuGem: true, order: 30 }),
  node(4, 'smoky-quartz', 1, { level: 'type', urlGem: 'quartz' }),
  node(5, 'chalcedony', 1, { urlGem: 'quartz' }),
  node(6, 'agate', 5, { level: 'type', urlGem: 'quartz' }),
  node(7, 'beryl', null, { level: 'family' }),
  node(8, 'aquamarine', 7, { menuGem: true, order: 5, aliases: ['Aquamarin'] }),
  node(9, 'titanite', null, { aliases: ['Sphene'] }),
  // Parent hidden (a suggestion not yet approved): treated as a root
  node(10, 'orphan', 99, { level: 'type' }),
])

describe('gem tree', () => {
  it('lists children in menu order', () => {
    expect(childrenOf(tree, tree.bySlug.get('quartz')!).map((n) => n.slug)).toEqual([
      'amethyst',
      'citrine',
      'chalcedony',
      'smoky-quartz',
    ])
    expect(childrenOf(tree, null).map((n) => n.slug)).toContain('orphan')
  })

  it('finds everything beneath a node', () => {
    expect(descendantsOf(tree, tree.bySlug.get('chalcedony')!).map((n) => n.slug)).toEqual(['chalcedony', 'agate'])
    expect(descendantsOf(tree, tree.bySlug.get('quartz')!)).toHaveLength(6)
  })

  it('walks up for breadcrumbs', () => {
    expect(ancestorsOf(tree, tree.bySlug.get('agate')!).map((n) => n.slug)).toEqual(['quartz', 'chalcedony', 'agate'])
  })

  it('expands a filter to the node and its types, keeping unknown slugs', () => {
    expect(expandGemSlugs(tree, ['chalcedony', 'nope']).sort()).toEqual(['agate', 'chalcedony', 'nope'])
  })

  it('lists menu gems by order', () => {
    expect(menuGems(tree).map((n) => n.slug)).toEqual(['aquamarine', 'quartz', 'amethyst', 'citrine'])
  })

  it('rolls stone counts up to parents', () => {
    const totals = rollUpCounts(
      tree,
      new Map([
        [2, 3],
        [6, 2],
        [1, 1],
      ]),
    )
    expect(totals.get(1)).toBe(6)
    expect(totals.get(5)).toBe(2)
    expect(totals.get(7)).toBe(0)
  })

  it('finds by name, slug or alias, ignoring case and accents', () => {
    expect(findGemByName(tree, 'SPHENE')?.slug).toBe('titanite')
    expect(findGemByName(tree, 'aquamarin')?.slug).toBe('aquamarine')
    expect(findGemByName(tree, 'Smoky quartz')?.slug).toBe('smoky-quartz')
    expect(findGemByName(tree, 'unknown')).toBeNull()
  })
})
