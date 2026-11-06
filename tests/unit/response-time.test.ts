import { describe, expect, it } from 'vitest'

import { medianReplyHours, replyLabel } from '@/domain/response-time'

describe('seller reply time (E7)', () => {
  const h = 3_600_000
  const thread = (id: number, wait: number) => [
    { thread: id, role: 'buyer' as const, at: 0 },
    { thread: id, role: 'buyer' as const, at: h / 2 },
    { thread: id, role: 'seller' as const, at: wait * h },
  ]
  it('needs three answered conversations', () => {
    expect(medianReplyHours([...thread(1, 1), ...thread(2, 2)])).toBeNull()
  })
  it('takes the median from the first buyer message to the first answer', () => {
    expect(medianReplyHours([...thread(1, 1), ...thread(2, 5), ...thread(3, 40)])).toBe(5)
    expect(replyLabel(5)).toBe('Usually replies within a few hours')
    expect(replyLabel(0.5)).toBe('Usually replies within an hour')
    expect(replyLabel(40)).toBe('Usually replies within 2 days')
    expect(replyLabel(400)).toBeNull()
  })
})
