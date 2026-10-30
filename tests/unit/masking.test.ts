import { describe, expect, it } from 'vitest'

import { MASK, maskContacts } from '@/domain/masking'

describe('message masking before payment', () => {
  const hidden = [
    'Call me on +92 300 1234567',
    'my number 0300-1234567',
    'whatsapp 03001234567',
    'email me at seller@example.com',
    'seller (at) example (dot) com',
    'see www.mygems.pk for more',
    'https://wa.me/923001234567',
    'telegram @gemdealer99',
    'insta: gemsofhunza',
    'digits 0 3 0 0 1 2 3 4 5 6 7',
  ]
  for (const text of hidden) {
    it(`hides: ${text}`, () => {
      const r = maskContacts(text)
      expect(r.masked).toBe(true)
      expect(r.text).toContain(MASK)
      expect(r.text).not.toMatch(/\d{7,}|@example|wa\.me|mygems/)
    })
  }

  const kept = [
    'The stone is 4.21 ct, 11.2 × 9.1 × 6.4 mm.',
    'Can you send a video in daylight?',
    'Price is $1,850 or PKR 520,000.',
    'Shipped 2 parcels of 30 pcs each.',
  ]
  for (const text of kept) {
    it(`keeps: ${text}`, () => {
      expect(maskContacts(text)).toEqual({ text, masked: false })
    })
  }
})
