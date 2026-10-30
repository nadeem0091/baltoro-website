import { getServerSideURL } from '@/utilities/getURL'

/**
 * Branded emails (spec 5). Plain table layout with inline styles so they look
 * right in Gmail, Outlook and phone mail apps. All dynamic text is escaped.
 */

export const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

type Layout = {
  preheader: string
  title: string
  paragraphs: string[] // already-safe HTML (use esc() on any dynamic part)
  cta?: { label: string; url: string }
  note?: string
}

export function emailLayout({ preheader, title, paragraphs, cta, note }: Layout) {
  const site = getServerSideURL()
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#0A0A0C;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0A0A0C;">
<tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="padding:0 0 28px;text-align:center;font-family:Georgia,'Times New Roman',serif;font-size:22px;letter-spacing:6px;color:#F3EEE5;">BALTORO</td></tr>
<tr><td style="background:#F3EEE5;padding:40px 36px;border-top:3px solid #C6A15B;">
<h1 style="margin:0 0 20px;font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:28px;line-height:1.15;color:#17161A;">${esc(title)}</h1>
${paragraphs.map((p) => `<p style="margin:0 0 16px;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#4A4740;">${p}</p>`).join('')}
${
  cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 8px;"><tr><td style="background:#17161A;"><a href="${esc(cta.url)}" style="display:inline-block;padding:15px 26px;font-family:Helvetica,Arial,sans-serif;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#F3EEE5;text-decoration:none;">${esc(cta.label)}</a></td></tr></table>`
    : ''
}
${note ? `<p style="margin:24px 0 0;font-family:Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;color:#7A746A;">${note}</p>` : ''}
</td></tr>
<tr><td style="padding:24px 8px;text-align:center;font-family:Helvetica,Arial,sans-serif;font-size:12px;line-height:1.6;color:#A9A9B4;">
BALTORO · Fine &amp; Wholesale Gemstones<br>
<a href="${esc(site)}" style="color:#9FD8DF;text-decoration:none;">${esc(site.replace(/^https?:\/\//, ''))}</a>
</td></tr>
</table></td></tr></table></body></html>`
}

const url = (path: string) => getServerSideURL() + path

export function verifyEmail({ token, name }: { token: string; name?: string }) {
  return emailLayout({
    preheader: 'One click to confirm your email address.',
    title: 'Confirm your email',
    paragraphs: [
      `${name ? `Hello ${esc(name)}, w` : 'W'}elcome to BALTORO.`,
      'Please confirm this is your email address. Buying, offers and messages open once it is confirmed.',
    ],
    cta: { label: 'Confirm email', url: url(`/account/verify?token=${encodeURIComponent(token)}`) },
    note: 'If you did not create an account, ignore this email.',
  })
}

export function forgotPasswordEmail({ token }: { token: string }) {
  return emailLayout({
    preheader: 'Choose a new password. The link works for one hour.',
    title: 'Reset your password',
    paragraphs: ['Someone asked to reset the password for this email address. The link below works for one hour.'],
    cta: { label: 'Choose a new password', url: url(`/account/reset-password?token=${encodeURIComponent(token)}`) },
    note: 'If this was not you, ignore this email; your password stays the same.',
  })
}

export function newsletterConfirmEmail({ token }: { token: string }) {
  return emailLayout({
    preheader: 'Confirm to hear about new stones first.',
    title: 'One more step',
    paragraphs: ['Please confirm you would like an email when new stones arrive at BALTORO.'],
    cta: { label: 'Yes, keep me posted', url: url(`/newsletter/confirm?token=${encodeURIComponent(token)}`) },
    note: 'If you did not sign up, ignore this email and nothing happens.',
  })
}

/** Generic Secure Deal update email, used by the notify service. */
export function dealEmail(opts: { title: string; lines: string[]; link: string; linkLabel: string; preheader?: string }) {
  return emailLayout({
    preheader: opts.preheader ?? opts.lines[0] ?? opts.title,
    title: opts.title,
    paragraphs: opts.lines.map(esc),
    cta: { label: opts.linkLabel, url: url(opts.link) },
    note: 'Secure Deal: you pay BALTORO, and sellers are paid only after you accept the stone.',
  })
}
