import { describe, expect, it } from 'vitest'

import { namesOf, parseQuery, type Vocabulary } from '@/domain/query'

const vocab: Vocabulary = {
  gems: [
    { slug: 'sapphire', label: 'Sapphire', names: ['Sapphire'] },
    { slug: 'tourmaline', label: 'Tourmaline', names: ['Tourmaline'] },
    { slug: 'rubellite', label: 'Rubellite', names: ['Rubellite', 'red tourmaline'] },
    { slug: 'titanite', label: 'Titanite', names: ['Titanite', 'sphene'] },
  ],
  colors: [
    { slug: 'pink', label: 'Pink', names: namesOf('Pink') },
    { slug: 'blue', label: 'Blue', names: namesOf('Blue') },
    { slug: 'blue-green', label: 'Blue-green (teal)', names: namesOf('Blue-green (teal)') },
    { slug: 'purple', label: 'Violet / purple', names: namesOf('Violet / purple') },
  ],
  shades: [{ slug: 'cognac', label: 'Cognac', names: ['Cognac'] }],
  origins: [
    { slug: 'pakistan', label: 'Pakistan', names: ['Pakistan'] },
    { slug: 'gilgit-baltistan', label: 'Gilgit-Baltistan', names: ['Gilgit-Baltistan', 'GB'] },
    { slug: 'shigar-valley', label: 'Shigar Valley', names: ['Shigar Valley', 'Shigar', 'Shiger'] },
    { slug: 'sri-lanka', label: 'Sri Lanka', names: ['Sri Lanka', 'Ceylon'] },
  ],
  treatments: [
    { slug: 'none', label: 'None', names: ['None'] },
    { slug: 'heated', label: 'Heated', names: ['Heated'] },
  ],
}

describe('search understanding (E4)', () => {
  it('reads the three test searches from the spec', () => {
    expect(parseQuery('pakistan', vocab)).toMatchObject({ origin: ['pakistan'], rest: '' })
    expect(parseQuery('unheated', vocab)).toMatchObject({ untreated: true, rest: '' })
    expect(parseQuery('pink stone', vocab)).toMatchObject({ color: ['pink'], rest: '' })
  })

  it('combines color, gem, place, treatment and carats', () => {
    const p = parseQuery('No heat blue Sapphire from Ceylon 3-5 carats', vocab)
    expect(p).toMatchObject({ gem: ['sapphire'], color: ['blue'], origin: ['sri-lanka'], untreated: true, ctMin: 3, ctMax: 5, rest: '' })
  })

  it('understands trade names, spellings and color synonyms', () => {
    expect(parseQuery('sphene', vocab).gem).toEqual(['titanite'])
    expect(parseQuery('red tourmaline', vocab).gem).toEqual(['rubellite'])
    expect(parseQuery('shiger aquamarine', vocab)).toMatchObject({ origin: ['shigar-valley'], rest: 'aquamarine' })
    expect(parseQuery('teal gems', vocab).color).toEqual(['blue-green'])
    expect(parseQuery('violet', vocab).color).toEqual(['purple'])
    expect(parseQuery('cognac', vocab).shade).toEqual(['cognac'])
  })

  it('reads "3 ct" as about three carats and "heated" as a treatment', () => {
    expect(parseQuery('3 ct', vocab)).toMatchObject({ ctMin: 2.7, ctMax: 3.3 })
    expect(parseQuery('2.5ct heated', vocab)).toMatchObject({ ctMin: 2.25, ctMax: 2.75, treatment: ['heated'] })
  })

  it('leaves what it does not know as free text', () => {
    expect(parseQuery('BAL-AQ-00024', vocab)).toMatchObject({ rest: 'BAL-AQ-00024', understood: [] })
  })
})
