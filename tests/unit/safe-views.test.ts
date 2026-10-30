import { describe, expect, it } from 'vitest'

import { toStoneCardView } from '@/lib/views/stone'
import { toStoneDetailView } from '@/lib/views/stone-detail'

/** A stone document as Payload might return it to staff, including private fields. */
const doc = {
  id: 7,
  slug: 'test-stone-bal-aq-00007',
  sku: 'BAL-AQ-00007',
  title: '4.21 ct Oval Aquamarine',
  status: 'live',
  form: 'faceted',
  nature: 'natural',
  gemType: { id: 1, name: 'Aquamarine', slug: 'aquamarine', color: '#7FCFD6' },
  treatment: { id: 1, name: 'None', isNone: true },
  seller: {
    id: 3,
    shopName: 'Test Shop',
    slug: 'test-shop',
    isHouse: false,
    verified: true,
    level: 'new',
    user: { id: 99, email: 'seller-private@example.com', phone: '+923001234567' },
  },
  sellerUser: { id: 99, email: 'seller-private@example.com' },
  price: 185000,
  currency: 'USD',
  pricingUnit: 'stone',
  minimumOffer: 77700,
  trade: { tradePrice: 55500, tradePlusPrice: 44400, moq: 3 },
  inspection: { verified: true, date: '2026-10-30', notes: 'PRIVATE INSPECTION NOTE', inspector: { id: 5, email: 'staff@baltoro.test' } },
  stats: { views: 12345 },
  internalNotes: 'PRIVATE',
  updatedAt: '2026-10-30T00:00:00.000Z',
}

const SECRETS = ['77700', '55500', '44400', 'seller-private@example.com', '+923001234567', 'PRIVATE', 'staff@baltoro.test', '12345']

describe('public safe views never carry private data', () => {
  it('card view', () => {
    const json = JSON.stringify(toStoneCardView(doc as never))
    for (const secret of SECRETS) expect(json).not.toContain(secret)
  })

  it('stone page view (also used for the PDF, share image and JSON-LD)', () => {
    const view = toStoneDetailView(doc as never)
    expect(view?.price?.minor).toBe(185000)
    const json = JSON.stringify(view)
    for (const secret of SECRETS) expect(json).not.toContain(secret)
  })

  it('hides stones that are not public', () => {
    for (const status of ['draft', 'pending', 'hidden', 'paused', 'rejected', 'changes']) {
      expect(toStoneDetailView({ ...doc, status } as never)).toBeNull()
      expect(toStoneCardView({ ...doc, status } as never)).toBeNull()
    }
    expect(toStoneDetailView({ ...doc, nature: 'imitation' } as never)).toBeNull()
  })
})
