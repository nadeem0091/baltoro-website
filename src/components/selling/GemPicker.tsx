'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState, useTransition } from 'react'

import { suggestGemTypeAction } from '@/app/(frontend)/actions/selling'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/utilities/ui'

export type PickerGem = {
  id: number
  name: string
  parentId: number | null
  menuGem: boolean
  aliases: string[]
}

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/**
 * Gem → Type (Update 02+03 B4). Two plain dropdowns that work well on slow phones, a search
 * across every name and trade name, and "Not listed? Suggest a type" for the Owner's queue.
 * A stone links to the most specific choice.
 */
export function GemPicker({
  gems,
  value,
  onChange,
  onSuggested,
  control,
}: {
  gems: PickerGem[]
  value: string
  onChange: (id: string) => void
  /** Keeps the suggested name on the listing as its variety */
  onSuggested: (name: string) => void
  control: string
}) {
  const t = useTranslations('selling.wizard.gemPicker')
  const [query, setQuery] = useState('')
  const [suggesting, setSuggesting] = useState(false)
  const [name, setName] = useState('')
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, startTransition] = useTransition()

  const byId = useMemo(() => new Map(gems.map((g) => [g.id, g])), [gems])
  // First dropdown: menu gems first, then the other families and gems without a menu gem above
  const isPrimary = (g: PickerGem) => g.menuGem || g.parentId === null
  const primaries = useMemo(() => {
    const list = gems.filter(isPrimary)
    return [...list.filter((g) => g.menuGem), ...list.filter((g) => !g.menuGem).sort((a, b) => a.name.localeCompare(b.name))]
  }, [gems])

  const primaryOf = (id: number | undefined): PickerGem | null => {
    let node = id !== undefined ? byId.get(id) : undefined
    for (let i = 0; i < 8 && node; i++) {
      if (isPrimary(node)) return node
      node = node.parentId !== null ? byId.get(node.parentId) : undefined
    }
    return null
  }
  const selected = value ? byId.get(Number(value)) : undefined
  const primary = primaryOf(selected?.id)

  // Second dropdown: everything beneath the chosen gem, indented by depth
  const types = useMemo(() => {
    if (!primary) return []
    const out: { gem: PickerGem; depth: number }[] = []
    const walk = (parentId: number, depth: number) => {
      for (const g of gems) {
        if (g.parentId === parentId) {
          out.push({ gem: g, depth })
          if (depth < 4) walk(g.id, depth + 1)
        }
      }
    }
    walk(primary.id, 0)
    return out
  }, [gems, primary])

  const needle = norm(query.trim())
  const matches = needle
    ? gems.filter((g) => norm(g.name).includes(needle) || g.aliases.some((a) => norm(a).includes(needle))).slice(0, 8)
    : []

  const submitSuggestion = () => {
    if (!primary) return
    startTransition(async () => {
      const res = await suggestGemTypeAction(primary.id, name)
      setMessage({ ok: res.ok, text: res.message })
      if (res.ok) {
        onSuggested(name.trim())
        setName('')
        setSuggesting(false)
      }
    })
  }

  return (
    <div className="grid gap-4 sm:col-span-2">
      <label className="grid gap-2 text-[0.875rem] text-mist">
        <span>{t('search')}</span>
        <span className="relative block">
          <Icon name="search" size={18} className="absolute start-3 top-1/2 -translate-y-1/2 text-mist" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchHint')}
            className={cn(control, 'ps-10')}
          />
        </span>
      </label>
      {needle ? (
        <ul className="grid gap-1 border border-hairline p-2" aria-label={t('search')}>
          {matches.map((g) => {
            const parent = g.parentId !== null ? byId.get(g.parentId) : undefined
            return (
              <li key={g.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(String(g.id))
                    setQuery('')
                  }}
                  className="flex min-h-11 w-full items-center gap-2 px-2 text-start text-[0.9375rem] text-ivory hover:bg-graphite"
                >
                  {g.name}
                  {parent ? <span className="text-[0.8125rem] text-mist">{parent.name}</span> : null}
                </button>
              </li>
            )
          })}
          {!matches.length ? <li className="px-2 py-2 text-[0.875rem] text-mist">{t('noMatch')}</li> : null}
        </ul>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-[0.875rem] text-mist">
          <span>
            {t('gem')}
            <span aria-hidden className="text-gold"> *</span>
          </span>
          <select
            className={cn(control, 'appearance-none')}
            value={primary ? String(primary.id) : ''}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="">{t('choose')}</option>
            {primaries.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-[0.875rem] text-mist">
          <span>{t('type')}</span>
          <select
            className={cn(control, 'appearance-none')}
            disabled={!primary || !types.length}
            value={selected && primary && selected.id !== primary.id ? String(selected.id) : ''}
            onChange={(e) => onChange(e.target.value || String(primary?.id ?? ''))}
          >
            <option value="">{t('typeGeneral')}</option>
            {types.map(({ gem, depth }) => (
              <option key={gem.id} value={gem.id}>
                {'  '.repeat(depth)}
                {gem.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {primary ? (
        suggesting ? (
          <div className="grid gap-3 border border-hairline p-4">
            <label className="grid gap-2 text-[0.875rem] text-mist">
              <span>{t('suggestLabel', { gem: primary.name })}</span>
              <input className={control} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
            </label>
            <p className="text-[0.8125rem] text-mist-dim">{t('suggestHint')}</p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                disabled={pending || name.trim().length < 2}
                onClick={submitSuggestion}
                className="min-h-11 text-[0.9375rem] text-glacier underline-offset-4 hover:underline disabled:text-mist-dim"
              >
                {pending ? t('sending') : t('send')}
              </button>
              <button type="button" onClick={() => setSuggesting(false)} className="min-h-11 text-[0.9375rem] text-mist hover:text-ivory">
                {t('cancel')}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setSuggesting(true)
              setMessage(null)
            }}
            className="justify-self-start text-[0.875rem] text-glacier underline-offset-4 hover:underline"
          >
            {t('suggest')}
          </button>
        )
      ) : null}
      {message ? (
        <p role="status" className={cn('text-[0.875rem]', message.ok ? 'text-success' : 'text-gold')}>
          {message.text}
        </p>
      ) : null}
    </div>
  )
}
