'use client'

import { useActionState } from 'react'

import { saveAddress, updateProfile } from '@/app/(frontend)/actions/account'
import { buyerDealAction, placeOrder, uploadPaymentProof } from '@/app/(frontend)/actions/buying'
import { Checkbox, Field, FormMessage, Select, Submit } from '@/components/ui/Form'
import { DISPLAY_CURRENCIES } from '@/domain/money'
import { COUNTRIES } from '@/lib/countries'
import { idle } from '@/lib/forms'

export function CountrySelect({ name = 'country', defaultValue }: { name?: string; defaultValue?: string }) {
  return (
    <Select label="Country" name={name} required defaultValue={defaultValue ?? ''}>
      <option value="" disabled>
        Choose a country
      </option>
      <optgroup label="Most used">
        {COUNTRIES.filter((c) => c.key).map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </optgroup>
      <optgroup label="All countries">
        {COUNTRIES.filter((c) => !c.key).map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </optgroup>
    </Select>
  )
}

export function AddressFields() {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Recipient name" name="name" autoComplete="name" required className="sm:col-span-2" />
      <Field label="Street address" name="line1" autoComplete="address-line1" required className="sm:col-span-2" />
      <Field label="Apartment, suite (optional)" name="line2" autoComplete="address-line2" className="sm:col-span-2" />
      <Field label="City" name="city" autoComplete="address-level2" required />
      <Field label="State / region" name="region" autoComplete="address-level1" />
      <Field label="Postal code" name="postalCode" autoComplete="postal-code" />
      <CountrySelect />
      <Field label="Phone or WhatsApp" name="phone" type="tel" autoComplete="tel" required hint="With country code, for the courier." className="sm:col-span-2" />
    </div>
  )
}

export function ProfileForm({ name, phone, currency }: { name: string; phone: string; currency: string }) {
  const [state, action] = useActionState(updateProfile, idle)
  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2">
      <Field label="Name" name="name" defaultValue={name} required />
      <Field label="Phone or WhatsApp" name="phone" type="tel" defaultValue={phone} />
      <Select label="Show prices in" name="displayCurrency" defaultValue={currency}>
        {DISPLAY_CURRENCIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </Select>
      <div className="flex items-end">
        <Submit pendingLabel="Saving…">Save</Submit>
      </div>
      <div className="sm:col-span-2">
        <FormMessage state={state} />
      </div>
    </form>
  )
}

export function AddressForm() {
  const [state, action] = useActionState(saveAddress, idle)
  return (
    <form action={action} className="grid gap-6">
      <AddressFields />
      <FormMessage state={state} />
      <div>
        <Submit variant="secondary" pendingLabel="Saving…">
          Save address
        </Submit>
      </div>
    </form>
  )
}

export function CheckoutForm({ addresses }: { addresses: { id: string; summary: string }[] }) {
  const [state, action] = useActionState(placeOrder, idle)
  return (
    <form action={action} className="grid gap-7">
      {addresses.length ? (
        <fieldset className="grid gap-3">
          <legend className="label mb-3 text-mist">Deliver to</legend>
          {addresses.map((a, i) => (
            <label key={a.id} className="flex cursor-pointer items-start gap-3 border border-graphite p-4 has-[:checked]:border-gold">
              <input type="radio" name="savedAddress" value={a.id} defaultChecked={i === 0} className="mt-1 accent-[var(--gold)]" />
              <span className="text-[0.9375rem] text-ivory">{a.summary}</span>
            </label>
          ))}
          <label className="flex cursor-pointer items-start gap-3 border border-graphite p-4 has-[:checked]:border-gold">
            <input type="radio" name="savedAddress" value="new" className="mt-1 accent-[var(--gold)]" />
            <span className="text-[0.9375rem] text-ivory">A new address (fill in below)</span>
          </label>
        </fieldset>
      ) : (
        <input type="hidden" name="savedAddress" value="new" />
      )}
      <details open={!addresses.length} className="group">
        <summary className="cursor-pointer text-[0.9375rem] text-glacier [&::-webkit-details-marker]:hidden">
          {addresses.length ? 'New address' : 'Delivery address'}
        </summary>
        <div className="mt-6 grid gap-5">
          <AddressFields />
          <Checkbox name="remember" defaultChecked label="Save this address to my account" />
        </div>
      </details>
      <Checkbox
        name="agree"
        required
        label="I understand Secure Deal: I pay BALTORO, and I have an inspection period after delivery to accept the stone or report a problem."
      />
      <FormMessage state={state} />
      <div>
        <Submit pendingLabel="Placing your order…" className="w-full sm:w-auto">
          Place order
        </Submit>
      </div>
    </form>
  )
}

export function PaymentProofForm({ orderNumber }: { orderNumber: string }) {
  const [state, action] = useActionState(uploadPaymentProof, idle)
  if (state.status === 'ok') return <p role="status" className="text-success">{state.message}</p>
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="orderNumber" value={orderNumber} />
      <Field label="Payment reference" name="reference" hint="The reference or transaction ID from your bank or app." />
      <label className="grid gap-2 text-[0.875rem] text-mist">
        <span>
          Photo or PDF of the receipt<span aria-hidden className="text-gold"> *</span>
        </span>
        <input
          type="file"
          name="proof"
          required
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf"
          className="block w-full text-[0.9375rem] text-ivory file:me-4 file:border-0 file:bg-graphite file:px-4 file:py-3 file:text-ivory"
        />
        <span className="text-[0.8125rem] text-mist-dim">Up to 10 MB. Only you and BALTORO can see it.</span>
      </label>
      <FormMessage state={state} />
      <div>
        <Submit pendingLabel="Uploading…">Send payment proof</Submit>
      </div>
    </form>
  )
}

export function DealButtons({
  orderNumber,
  dealId,
  mode,
}: {
  orderNumber: string
  dealId: number
  mode: 'inspect' | 'cancel'
}) {
  const [state, action] = useActionState(buyerDealAction, idle)
  if (state.status === 'ok') return <p role="status" className="text-success">{state.message}</p>
  if (mode === 'cancel') {
    return (
      <form action={action} onSubmit={(e) => { if (!window.confirm('Cancel this order and release the stones?')) e.preventDefault() }}>
        <input type="hidden" name="orderNumber" value={orderNumber} />
        <input type="hidden" name="action" value="cancel" />
        <FormMessage state={state} />
        <Submit variant="secondary" pendingLabel="Cancelling…">
          Cancel order
        </Submit>
      </form>
    )
  }
  return (
    <div className="grid gap-6">
      <form action={action}>
        <input type="hidden" name="orderNumber" value={orderNumber} />
        <input type="hidden" name="dealId" value={dealId} />
        <input type="hidden" name="action" value="accept" />
        <Submit pendingLabel="Saving…">Accept the stone</Submit>
      </form>
      <details className="border-t border-hairline pt-5">
        <summary className="cursor-pointer text-[0.9375rem] text-glacier [&::-webkit-details-marker]:hidden">Report a problem</summary>
        <form action={action} className="mt-5 grid gap-4">
          <input type="hidden" name="orderNumber" value={orderNumber} />
          <input type="hidden" name="dealId" value={dealId} />
          <input type="hidden" name="action" value="report_problem" />
          <label className="grid gap-2 text-[0.875rem] text-mist">
            What is wrong? Photos and videos can follow in your messages.
            <textarea
              name="note"
              required
              rows={4}
              maxLength={4000}
              className="w-full border border-graphite bg-obsidian p-4 text-ivory focus:border-gold focus:outline-none"
            />
          </label>
          <FormMessage state={state} />
          <div>
            <Submit variant="secondary" pendingLabel="Sending…">
              Report the problem
            </Submit>
          </div>
        </form>
      </details>
    </div>
  )
}
