/**
 * Policy drafts (spec 6: "drafts for my review; I'll have a lawyer check them").
 * They describe how the site actually works. Numbers in {curly braces} come
 * live from Marketplace Settings, so text and system never disagree.
 * [OWNER: …] marks facts only the Owner can supply (legal name, address,
 * governing law…); they show as visible placeholders until filled in.
 *
 * Format (kept simple so it can be edited in the admin): "## " starts a
 * heading, "- " starts a bullet, a blank line separates paragraphs.
 */

export type PolicyDraft = { slug: string; title: string; summary: string; group: 'buying' | 'marketplace' | 'legal'; body: string }

export const POLICIES: PolicyDraft[] = [
  {
    slug: 'buyer-protection',
    title: 'Buyer Protection (Secure Deal)',
    group: 'buying',
    summary: 'You pay BALTORO, not the seller. The seller is paid only after you accept the stone.',
    body: `Every purchase on BALTORO, from BALTORO itself or from a verified seller, goes through Secure Deal.

## How it works
- You place an order. The stones are reserved for you for {reservationHours} hours.
- You pay BALTORO using one of the methods on the How to pay page, and upload your payment proof.
- BALTORO confirms the money has arrived. Only then is the seller asked to ship.
- For new sellers, the stone comes to BALTORO first. We check it against the listing (photos, weight, measurements, stated treatment) before sending it to you, insured and tracked.
- When the stone is delivered, you have {inspectionDays} days to inspect it. You can have it tested by a laboratory in this time.
- You click Accept, or Report a problem. If you do neither, we remind you before the end, and then the deal is accepted automatically.
- Only after acceptance is the seller paid.

## If something is wrong
If the stone is not as described, report a problem within the inspection period. Nothing is paid to the seller while we look into it. See Disputes.

## What is not covered
- Payments made outside BALTORO, or deals arranged through contact details shared privately. These are not protected.
- A change of mind about a stone that matches its listing, except where the Returns policy allows it.`,
  },
  {
    slug: 'shipping',
    title: 'Shipping',
    group: 'buying',
    summary: 'Insured, tracked shipping worldwide. Fees are shown at checkout or quoted before you pay.',
    body: `## Insured and tracked
Every shipment is insured for its value and sent with tracking. You receive the tracking number by email and on your order page.

## Costs
Shipping costs depend on the destination and the declared value. When a fee applies, it is shown at checkout. When it cannot be calculated automatically, we send you a quote before you pay, and the stones stay reserved meanwhile.

## Timing
Sellers have {shipDeadlineDays} days to ship after your payment is confirmed. Stones that pass through BALTORO for inspection take a few extra days. Delivery times depend on the courier and customs.

## Customs and duties
Import duties and taxes in your country are your responsibility unless stated otherwise. [OWNER: confirm how duties are handled and which couriers you use.]

## Lost or damaged parcels
If a parcel is lost or arrives damaged, contact us right away. Because every parcel is insured, we handle the claim with the courier and refund or replace as appropriate.`,
  },
  {
    slug: 'returns',
    title: 'Returns',
    group: 'buying',
    summary: 'Not as described? Report it within the inspection period and you are covered.',
    body: `## Not as described
If a stone does not match its listing (for example weight, measurements, color in daylight, or an undisclosed treatment), report a problem within {inspectionDays} days of delivery. Once the stone is back with us in the same condition, you receive a refund. See Disputes for how this works.

## Change of mind
[OWNER: decide whether you accept change-of-mind returns for BALTORO's own stones, and on what terms (time limit, who pays shipping, restocking fee if any). Other sellers' stones follow the Marketplace Terms.]

## How to return
Never send a stone back without contacting us first. We will give you the return address and instructions so the parcel is insured and traceable.

## Refunds
Refunds are made to the original payment method where possible, in the currency you paid. Bank and transfer fees may apply. [OWNER: confirm who pays transfer fees on refunds.]`,
  },
  {
    slug: 'authenticity',
    title: 'Authenticity',
    group: 'buying',
    summary: 'Natural stones only, every treatment disclosed, and BALTORO-inspected when marked.',
    body: `## What we sell
BALTORO lists natural gemstones. Imitations are never allowed. Lab-created stones are allowed only if Marketplace Settings permit them, and then always clearly labeled as lab-created.

## Disclosure
Every listing states the stone's nature (natural or lab-created) and its treatment (for example none, heated, oiled). "Unknown" is used when a treatment cannot be determined without a laboratory, and origin is never guessed.

## The BALTORO Verified mark
A stone with the BALTORO Verified mark has been physically inspected by BALTORO. The inspection notes are on the stone page. It is not a laboratory report unless a report is attached.

## Laboratory reports
Where a stone has a report from a gemological laboratory, the laboratory, report number and a link to verify it are shown on the stone page. You may also have any stone tested within the inspection period.`,
  },
  {
    slug: 'treatment-disclosure',
    title: 'Treatment disclosure',
    group: 'buying',
    summary: 'Every treatment is stated on every listing. What the common treatments mean.',
    body: `Many gemstones are treated to improve their color or clarity. Treatment is normal and accepted in the trade, but it affects value and care, so it must always be disclosed.

## What sellers must do
Every seller must state the treatment of every stone. Hiding a treatment leads to a refund for the buyer and can end the seller's account.

## Common treatments
- None: the stone has not been treated.
- Heated: heated to improve color or clarity. Usually stable and permanent.
- Oiled or resin filled: fractures filled to make them less visible. Common in emerald. Needs gentle care.
- Glass filled: fractures filled with glass. Worth much less; avoid heat and chemicals.
- Diffused: color added by heating with chemicals. Must always be disclosed.
- Irradiated: color changed by radiation, sometimes followed by heating.
- Dyed or coated: color added to the surface or into cracks.

The full list with plain-English explanations is in the Gem Guide and on each stone page.`,
  },
  {
    slug: 'marketplace-terms',
    title: 'Marketplace Terms',
    group: 'marketplace',
    summary: 'The rules for buying and selling between members on BALTORO.',
    body: `BALTORO runs a marketplace where verified sellers sell to buyers worldwide, and where BALTORO also sells its own stones. [OWNER: legal name of the business and registered address.]

## BALTORO's role
BALTORO is the trusted middle of every deal. Buyers pay BALTORO; sellers are paid by BALTORO after the buyer accepts the stone. For BALTORO's own stones, BALTORO is the seller.

## Accounts
- Anyone can open a free account to buy. Buying, offers and messages need a confirmed email address.
- Sellers are approved by BALTORO after an identity check. BALTORO can suspend or close accounts that break these terms.

## Listings
- Sellers must describe stones honestly and completely, including nature and treatment, with their own photos.
- New sellers' listings are reviewed before going live.
- BALTORO can remove any listing.

## Messages
Phone numbers, email addresses and links in messages are hidden until a deal is paid. Deals outside BALTORO are not protected. BALTORO can read conversations when handling a dispute or a report.

## Offers
Buyers can make offers where sellers allow them. An accepted offer can be paid at that price for {offerCheckoutHours} hours.

## Liability
[OWNER: limitation of liability and governing law, to be written with your lawyer.]`,
  },
  {
    slug: 'seller-agreement',
    title: 'Seller Agreement',
    group: 'marketplace',
    summary: 'What sellers agree to: honest listings, shipping on time, the payment hold and inspection, and fees.',
    body: `This agreement is between you (the seller) and BALTORO. [OWNER: legal name of the business.] By opening a seller account you accept it.

## Your listings
- You list only stones you own and can ship.
- You describe each stone honestly: gem type, weight, measurements, nature and every treatment you know of. You use your own photos and videos.
- Imitations are never allowed. Lab-created stones only if BALTORO allows them, clearly labeled.

## Payment hold and inspection
- Buyers pay BALTORO, never you directly. BALTORO holds the payment.
- You ship within {shipDeadlineDays} days of being told the buyer has paid. If you do not, the deal is cancelled and the buyer refunded.
- As a new seller, you ship to BALTORO. We inspect the stone against your listing before sending it to the buyer. A stone that does not match is returned to you and the buyer refunded.
- After delivery the buyer has {inspectionDays} days to inspect the stone. You are paid after the buyer accepts it, or when the inspection period ends without a problem.

## Payouts
- Your payout is the price minus BALTORO's commission (see Fees) and any agreed fees.
- BALTORO pays to the payout account in your seller area and records the payment reference.
- Payouts stay on hold while a dispute is open.

## Your conduct
- Keep every deal on BALTORO. Do not share contact details to move a buyer away.
- Answer messages and offers promptly and politely.

## Identity documents
Your ID documents are stored privately, seen only by the BALTORO Owner, and deleted after the retention period. See Privacy.

## Ending the agreement
You can close your shop at any time once your open deals are complete. BALTORO can suspend or close a shop that breaks this agreement. [OWNER: notice periods and anything your lawyer adds.]`,
  },
  {
    slug: 'fees',
    title: 'Fees',
    group: 'marketplace',
    summary: 'Buying is free. Sellers pay a commission only when they sell.',
    body: `## Buyers
Opening an account, browsing, messaging and making offers are free. You pay the price of the stone and insured shipping. Bank or transfer fees charged by your bank are yours.

## Sellers
- Opening a shop and listing stones is free.
- When a stone sells, BALTORO keeps a commission of {commissionNew}% (new sellers) or {commissionTrusted}% (trusted sellers), unless your seller area shows a different rate for your shop or for a type of stone.
- You always see exactly what you will receive before you publish a listing, and on every deal.

[OWNER: confirm whether any other fees apply, for example for returned stones or international payouts.]`,
  },
  {
    slug: 'prohibited-items',
    title: 'Prohibited items',
    group: 'marketplace',
    summary: 'What may never be listed on BALTORO.',
    body: `The following may not be listed or sold on BALTORO:
- Imitation stones, glass or plastic sold as gemstones.
- Lab-created stones, unless Marketplace Settings allow them and they are clearly labeled.
- Stones with undisclosed treatments.
- Stones that are stolen, smuggled, or whose sale breaks the laws of Pakistan or the buyer's country.
- Stones the seller does not own or cannot ship.
- Anything that is not a gemstone, mineral specimen, or gem material.

[OWNER: add any further restrictions, for example on protected minerals or export rules.]`,
  },
  {
    slug: 'disputes',
    title: 'Disputes',
    group: 'marketplace',
    summary: 'How BALTORO resolves a problem between a buyer and a seller.',
    body: `## Reporting a problem
A buyer can report a problem during the {inspectionDays}-day inspection period from the order page, with photos or video. The seller's payout is put on hold.

## How BALTORO decides
BALTORO looks at the listing, the photos and video, the inspection record (for stones that passed through BALTORO), the messages, and any laboratory report. We may ask both sides for more information.

## Outcomes
- Refund: the buyer returns the stone in the same condition, insured and tracked, and is refunded.
- Partial refund: where both sides agree.
- Release: the stone matches its listing, and the seller is paid.

BALTORO's decision is final within the marketplace. [OWNER: wording on legal rights with your lawyer.]`,
  },
  {
    slug: 'privacy',
    title: 'Privacy',
    group: 'legal',
    summary: 'What we collect, why, who sees it, and how long we keep it, including ID verification data.',
    body: `[OWNER: legal name and contact details of the business, as the party responsible for your data.]

## What we collect
- Account details: name, email, phone or WhatsApp number, addresses.
- Orders, payments (references and proofs), messages and offers.
- For sellers: identity documents, a selfie with the document, business documents, and payout account details.
- Technical data needed to run the site securely.

## Why
To run your account, process orders through Secure Deal, verify sellers, prevent fraud, and send the emails you need.

## Who can see it
- Payment proofs, identity documents and payout details are stored privately. Only the BALTORO Owner can open them, using short-lived secure links. Staff cannot.
- Sellers see a buyer's delivery address only when they ship directly to the buyer, after payment.
- Phone numbers and emails in messages are hidden until a deal is paid.
- Service providers that host the site, store images, and send email process data on our behalf. [OWNER: list your providers once final.]

## How long we keep it
Identity documents are deleted after the retention period set in Marketplace Settings. Order and payment records are kept as long as the law requires. [OWNER: confirm retention periods.]

## Your rights
You can ask to see, correct or delete your data by contacting us. [OWNER: add the rights that apply in your markets.]`,
  },
  {
    slug: 'terms',
    title: 'Terms of use',
    group: 'legal',
    summary: 'The general terms for using the BALTORO website.',
    body: `[OWNER: legal name, registered address and contact details.]

## Using the site
By using this website you agree to these terms, the Marketplace Terms, and, for sellers, the Seller Agreement.

## Prices and currencies
Prices are set in the currency of each listing. Prices shown in other currencies are approximate. You pay in the listing's currency unless stated otherwise.

## Content
Photos, text and designs on this site belong to BALTORO or to the sellers who uploaded them, and may not be copied without permission.

## Changes
We may update these terms. The date of the last change is shown at the top of this page.

## Law
[OWNER: governing law and courts, to be written with your lawyer.]`,
  },
]
