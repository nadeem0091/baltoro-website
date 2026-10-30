import { Document, Font, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import path from 'path'

import { formatMoney } from '@/domain/money'
import { formatCarats, formatDimensions, formatGrams } from '@/lib/format'
import type { StoneDetailView } from '@/lib/views/stone-detail'

const fontDir = path.join(process.cwd(), 'src/assets/fonts')
Font.register({
  family: 'Cormorant',
  fonts: [
    { src: path.join(fontDir, 'cormorant-garamond-latin-400-normal.woff'), fontWeight: 400 },
    { src: path.join(fontDir, 'cormorant-garamond-latin-500-normal.woff'), fontWeight: 500 },
  ],
})
Font.register({
  family: 'Jost',
  fonts: [
    { src: path.join(fontDir, 'jost-latin-400-normal.woff'), fontWeight: 400 },
    { src: path.join(fontDir, 'jost-latin-500-normal.woff'), fontWeight: 500 },
  ],
})
Font.register({
  family: 'PlexMono',
  fonts: [{ src: path.join(fontDir, 'ibm-plex-mono-latin-400-normal.ttf'), fontWeight: 400 }],
})
Font.registerHyphenationCallback((word) => [word])

const INK = '#17161A'
const SOFT = '#4A4740'
const GOLD = '#7A5C26'
const RULE = '#D8D1C4'

const s = StyleSheet.create({
  page: { backgroundColor: '#F3EEE5', padding: 44, fontFamily: 'Jost', fontSize: 9.5, color: INK },
  header: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: INK, paddingBottom: 14 },
  brand: { fontFamily: 'Cormorant', fontSize: 22, letterSpacing: 5 },
  descriptor: { fontSize: 7, letterSpacing: 2, color: SOFT, marginTop: 4, textTransform: 'uppercase' },
  docTitle: { fontFamily: 'Cormorant', fontSize: 30, marginTop: 26 },
  title: { fontFamily: 'Cormorant', fontSize: 18, marginTop: 4, color: SOFT },
  meta: { fontFamily: 'PlexMono', fontSize: 8.5, textAlign: 'right', lineHeight: 1.6 },
  grid: { marginTop: 22, borderTopWidth: 1, borderTopColor: RULE },
  row: { flexDirection: 'row', borderBottomWidth: 0.6, borderBottomColor: RULE, paddingVertical: 6.5 },
  key: { width: 150, color: SOFT },
  value: { flex: 1, fontFamily: 'PlexMono', fontSize: 9 },
  note: { marginTop: 18, fontSize: 8.5, color: SOFT, lineHeight: 1.5 },
  footer: {
    position: 'absolute',
    left: 44,
    right: 44,
    bottom: 36,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: INK,
    paddingTop: 12,
  },
  qr: { width: 74, height: 74 },
  small: { fontSize: 7.5, color: SOFT, lineHeight: 1.5, maxWidth: 330 },
  sample: { fontSize: 8, color: GOLD, letterSpacing: 1.5, marginTop: 8, textTransform: 'uppercase' },
})

export function GemPassportPdf({ stone, url, qr, issued }: { stone: StoneDetailView; url: string; qr: string; issued: string }) {
  const rows: [string, string | null][] = [
    ['Gem', stone.gem.name],
    ['Variety', stone.variety],
    ['Nature', stone.nature === 'natural' ? 'Natural' : 'Lab-created'],
    [
      'Treatment',
      (stone.treatment.isNone ? 'None detected or declared' : stone.treatment.name) +
        (stone.treatment.notes ? `. ${stone.treatment.notes}` : ''),
    ],
    ['Form', stone.form[0].toUpperCase() + stone.form.slice(1)],
    ['Shape', stone.shapeName],
    ['Weight', formatCarats(stone.carats) ?? formatGrams(stone.grams)],
    ['Pieces', stone.pieces && stone.pieces > 1 ? String(stone.pieces) : null],
    ['Measurements', formatDimensions(stone.dimensions)],
    ['Color', stone.colorName],
    ['Clarity', stone.clarity],
    ['Transparency', stone.transparency],
    ['Origin', stone.origin ? [stone.origin.name, stone.origin.region, stone.origin.country].filter(Boolean).join(', ') : 'Unknown'],
    ['Mine', stone.mine],
    ['Certificate', stone.certificate ? [stone.certificate.lab, stone.certificate.reportNumber].filter(Boolean).join(' · ') : 'None'],
    ['Inspected by BALTORO', stone.baltoroVerified ? (stone.baltoroVerified.date ?? '').slice(0, 10) || 'Yes' : null],
    ['Seller', stone.seller.isHouse ? 'BALTORO' : stone.seller.name],
    [
      'Listed price',
      stone.price
        ? formatMoney(stone.price.minor, stone.price.currency) + (stone.price.unit !== 'stone' ? ` per ${stone.price.unit}` : '')
        : 'On request',
    ],
  ]
  const declared = !stone.seller.isHouse && !stone.baltoroVerified

  return (
    <Document title={`Gem Passport ${stone.sku}`} author="BALTORO" subject={stone.title}>
      <Page size="A4" style={s.page}>
        <View style={s.header}>
          <View>
            <Text style={s.brand}>BALTORO</Text>
            <Text style={s.descriptor}>Fine &amp; Wholesale Gemstones</Text>
          </View>
          <View>
            <Text style={s.meta}>No. {stone.sku}</Text>
            <Text style={s.meta}>Issued {issued}</Text>
          </View>
        </View>

        <Text style={s.docTitle}>Gem Passport</Text>
        <Text style={s.title}>{stone.title}</Text>
        {stone.isSample ? <Text style={s.sample}>Sample listing, not for sale</Text> : null}

        <View style={s.grid}>
          {rows
            .filter((r): r is [string, string] => Boolean(r[1]))
            .map(([k, v]) => (
              <View key={k} style={s.row} wrap={false}>
                <Text style={s.key}>{k}</Text>
                <Text style={s.value}>{v}</Text>
              </View>
            ))}
        </View>

        <Text style={s.note}>
          {declared
            ? 'Details declared by the seller. BALTORO checks stones against their listing when they pass through our hands.'
            : stone.baltoroVerified
              ? 'Physically inspected by BALTORO against this listing.'
              : 'Details from BALTORO.'}{' '}
          This passport describes the listing; it is not a gemological laboratory report.
          {stone.certificate?.lab ? ` Where a ${stone.certificate.lab} report is listed, that report is the authority.` : ''}
        </Text>

        <View style={s.footer} fixed>
          <View>
            <Text style={s.small}>Scan for photos, video and the current status of this stone.</Text>
            <Text style={[s.small, { fontFamily: 'PlexMono', marginTop: 4 }]}>{url}</Text>
          </View>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src={qr} style={s.qr} />
        </View>
      </Page>
    </Document>
  )
}
