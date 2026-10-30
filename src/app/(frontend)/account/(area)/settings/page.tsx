import type { Metadata } from 'next'

import { removeAddress } from '@/app/(frontend)/actions/account'
import { AddressForm, ProfileForm } from '@/components/account/AccountForms'
import { countryName } from '@/lib/countries'
import { currentUser } from '@/lib/security'

export const metadata: Metadata = { title: 'Settings', robots: { index: false } }

export default async function SettingsPage() {
  const user = (await currentUser())!
  return (
    <div className="grid gap-16">
      <section aria-labelledby="profile">
        <h1 id="profile" className="mb-8 text-d3 text-ivory">
          Settings
        </h1>
        <ProfileForm name={user.name} phone={user.phone ?? ''} currency={user.displayCurrency ?? 'USD'} />
        <p className="mt-6 text-[0.875rem] text-mist">
          Signed in as <span className="text-ivory">{user.email}</span>. Language: English (Urdu, Arabic and Chinese are coming).
        </p>
      </section>
      <section aria-labelledby="addresses">
        <h2 id="addresses" className="mb-6 text-d3 text-ivory">
          Addresses
        </h2>
        {user.addresses?.length ? (
          <ul className="mb-10 grid gap-4 sm:grid-cols-2">
            {user.addresses.map((a) => (
              <li key={a.id} className="border border-hairline p-5 text-[0.9375rem]">
                <p className="text-ivory">{a.name}</p>
                <p className="text-mist">
                  {[a.line1, a.line2, a.city, a.region, a.postalCode, countryName(a.country)].filter(Boolean).join(', ')}
                </p>
                <p className="data mt-1 text-[0.8125rem] text-mist">{a.phone}</p>
                <form action={removeAddress} className="mt-3">
                  <input type="hidden" name="id" value={a.id ?? ''} />
                  <button type="submit" className="min-h-11 text-[0.8125rem] text-mist underline-offset-4 hover:text-ivory hover:underline">
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        ) : null}
        <details className="group border-t border-hairline pt-6" open={!user.addresses?.length}>
          <summary className="cursor-pointer text-glacier [&::-webkit-details-marker]:hidden">Add an address</summary>
          <div className="mt-6">
            <AddressForm />
          </div>
        </details>
      </section>
    </div>
  )
}
