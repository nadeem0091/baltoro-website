/**
 * "Usually replies within a few hours" (Update 02+03 E7). From each conversation's first
 * buyer message to the first answer from the seller (or BALTORO staff), take the median.
 * Shown only with enough answered conversations, so one fast reply proves nothing.
 */
export type Msg = { thread: number; role: 'buyer' | 'seller' | 'staff'; at: number }

export const MIN_THREADS = 3

export function medianReplyHours(messages: Msg[]): number | null {
  const byThread = new Map<number, Msg[]>()
  for (const m of messages) byThread.set(m.thread, [...(byThread.get(m.thread) ?? []), m])
  const waits: number[] = []
  for (const list of byThread.values()) {
    const sorted = [...list].sort((a, b) => a.at - b.at)
    const ask = sorted.find((m) => m.role === 'buyer')
    if (!ask) continue
    const reply = sorted.find((m) => m.at > ask.at && m.role !== 'buyer')
    if (reply) waits.push((reply.at - ask.at) / 3_600_000)
  }
  if (waits.length < MIN_THREADS) return null
  waits.sort((a, b) => a - b)
  const mid = Math.floor(waits.length / 2)
  return waits.length % 2 ? waits[mid] : (waits[mid - 1] + waits[mid]) / 2
}

export function replyLabel(hours: number | null): string | null {
  if (hours === null) return null
  if (hours <= 1) return 'Usually replies within an hour'
  if (hours <= 6) return 'Usually replies within a few hours'
  if (hours <= 24) return 'Usually replies within a day'
  const days = Math.ceil(hours / 24)
  return days <= 7 ? `Usually replies within ${days} days` : null
}
