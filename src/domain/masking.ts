/**
 * Contact masking for messages (spec 9.6): until a deal is paid, phone
 * numbers, emails, links and WhatsApp/Telegram handles are hidden, so people
 * aren't tempted to deal outside Secure Deal. Pure function, unit-tested.
 */

export const MASK = '[hidden until payment]'

const patterns: RegExp[] = [
  // Emails, including "name at domain dot com"
  /[\w.+-]+\s*(?:@|\(at\)|\[at\]|\sat\s)\s*[\w-]+(?:\s*(?:\.|\(dot\)|\[dot\]|\sdot\s)\s*[\w-]+)+/gi,
  // Links and bare domains
  /\b(?:https?:\/\/|www\.)\S+/gi,
  /\b[\w-]+\.(?:com|net|org|pk|io|co|me|info|biz|shop|store|link|ly|app|site|online)\b(?:\/\S*)?/gi,
  // Messenger handles and invites
  /\b(?:wa\.me|t\.me|telegram\.me|chat\.whatsapp\.com)\/\S+/gi,
  /\b(?:whats\s?app|telegram|signal|viber|wechat|imo|instagram|insta|ig|facebook|fb)\b\s*[:\-]?\s*@?[\w.+-]{3,}/gi,
  /@[A-Za-z0-9_]{4,}/g,
  // Phone numbers: 7+ digits, allowing spaces, dots, dashes, brackets and a leading +
  /(?:\+|00)?\d[\d\s().-]{5,}\d/g,
]

export function maskContacts(text: string): { text: string; masked: boolean } {
  let out = text
  for (const p of patterns) out = out.replace(p, MASK)
  // Digits spelled out with separators ("0 3 0 0 1 2 3 4 5 6 7")
  out = out.replace(/(?:\d[\s,._-]*){9,}/g, MASK)
  return { text: out, masked: out !== text }
}
