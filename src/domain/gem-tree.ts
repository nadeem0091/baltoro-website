/**
 * The gem tree (Update 02+03 B1): Family → Gem → Type (→ Sub-type).
 * Pure functions over a flat list of nodes, so pages, menus, filters and search share one
 * definition of "the stones of Quartz" (Quartz and everything beneath it).
 */

export type GemLevel = 'family' | 'gem' | 'type' | 'subtype'

export type GemNode = {
  id: number
  name: string
  slug: string
  level: GemLevel
  parentId: number | null
  menuGem: boolean
  /** The gem a stone's address uses (/gems/<urlGem>/<stone>) */
  urlGem: string
  aliases: string[]
  color: string
  /** Color family slugs it occurs in */
  colorFamilies: string[]
  foundInPakistan: boolean
  order: number
  summary: string | null
}

export type GemTree = {
  nodes: GemNode[]
  bySlug: Map<string, GemNode>
  byId: Map<number, GemNode>
  children: Map<number | null, GemNode[]>
}

const byOrderThenName = (a: GemNode, b: GemNode) => a.order - b.order || a.name.localeCompare(b.name)

export function buildTree(nodes: GemNode[]): GemTree {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const children = new Map<number | null, GemNode[]>()
  for (const n of nodes) {
    // A parent that is hidden (e.g. a suggestion not yet approved) makes the node a root
    const parent = n.parentId !== null && byId.has(n.parentId) ? n.parentId : null
    children.set(parent, [...(children.get(parent) ?? []), n])
  }
  for (const list of children.values()) list.sort(byOrderThenName)
  return { nodes, bySlug: new Map(nodes.map((n) => [n.slug, n])), byId, children }
}

export function childrenOf(tree: GemTree, node: GemNode | null): GemNode[] {
  return tree.children.get(node ? node.id : null) ?? []
}

/** The node and everything beneath it. */
export function descendantsOf(tree: GemTree, node: GemNode): GemNode[] {
  const out: GemNode[] = []
  const walk = (n: GemNode, depth: number) => {
    out.push(n)
    if (depth < 8) for (const c of childrenOf(tree, n)) walk(c, depth + 1)
  }
  walk(node, 0)
  return out
}

/** From the root down to the node (for breadcrumbs: Quartz › Amethyst). */
export function ancestorsOf(tree: GemTree, node: GemNode): GemNode[] {
  const out: GemNode[] = [node]
  let current = node
  for (let i = 0; i < 8 && current.parentId !== null; i++) {
    const parent = tree.byId.get(current.parentId)
    if (!parent) break
    out.unshift(parent)
    current = parent
  }
  return out
}

/** Slugs to filter stones by: each chosen node plus everything beneath it. Unknown slugs are kept. */
export function expandGemSlugs(tree: GemTree, slugs: string[]): string[] {
  const out = new Set<string>()
  for (const slug of slugs) {
    const node = tree.bySlug.get(slug)
    if (!node) out.add(slug)
    else for (const n of descendantsOf(tree, node)) out.add(n.slug)
  }
  return [...out]
}

/** Gems shown on their own in the shop menu, in menu order. */
export function menuGems(tree: GemTree): GemNode[] {
  return tree.nodes.filter((n) => n.menuGem).sort(byOrderThenName)
}

/** Stones per node including everything beneath it, from per-node counts. */
export function rollUpCounts(tree: GemTree, own: Map<number, number>): Map<number, number> {
  const total = new Map<number, number>()
  const count = (n: GemNode, depth: number): number => {
    const cached = total.get(n.id)
    if (cached !== undefined) return cached
    let sum = own.get(n.id) ?? 0
    if (depth < 8) for (const c of childrenOf(tree, n)) sum += count(c, depth + 1)
    total.set(n.id, sum)
    return sum
  }
  for (const n of tree.nodes) count(n, 0)
  return total
}

/** Finds a node by name, slug or alias (case and accents ignored), for search and the wizard. */
export function findGemByName(tree: GemTree, text: string): GemNode | null {
  const norm = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
  const needle = norm(text)
  if (!needle) return null
  return (
    tree.nodes.find((n) => norm(n.name) === needle || norm(n.slug) === needle || n.aliases.some((a) => norm(a) === needle)) ??
    null
  )
}
