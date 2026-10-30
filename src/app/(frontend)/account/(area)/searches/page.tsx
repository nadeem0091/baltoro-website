import type { Metadata } from 'next'
import Link from 'next/link'

import { deleteSearch } from '@/app/(frontend)/actions/account'
import { mySearches } from '@/lib/account'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Saved searches', robots: { index: false } }

export default async function SearchesPage() {
  const user = (await currentUser())!
  const searches = await mySearches(user)
  return (
    <>
      <h1 className="text-d3 text-ivory">Saved searches</h1>
      <p className="mt-3 mb-8 max-w-[56ch] text-mist">
        We email you when a new stone matches, at most once an hour per search. To add one, set filters in the collection and
        choose “Save this search”.
      </p>
      {searches.length ? (
        <ul className="border-t border-hairline">
          {searches.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline py-4">
              <Link href={`/collection?${s.query}`} className="text-ivory hover:text-gold">
                {s.name}
              </Link>
              <form action={deleteSearch}>
                <input type="hidden" name="id" value={s.id} />
                <button type="submit" className="min-h-11 text-[0.875rem] text-mist underline-offset-4 hover:text-ivory hover:underline">
                  Delete
                </button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <Link href="/collection" className="text-glacier underline-offset-4 hover:underline">
          Go to the collection
        </Link>
      )}
    </>
  )
}
