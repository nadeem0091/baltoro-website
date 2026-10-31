/**
 * Structured data (spec 13). Callers pass only public facts; "<" is escaped
 * so text from the admin can never close the script tag.
 */
export function JsonLd({ data }: { data: object | object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
