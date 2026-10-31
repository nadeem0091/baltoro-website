import { Document, Font, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import path from 'path'

import type { PriceListRow } from '@/lib/trade/price-list'

const fontDir = path.join(process.cwd(), 'src/assets/fonts')
Font.register({ family: 'Cormorant', fonts: [{ src: path.join(fontDir, 'cormorant-garamond-latin-400-normal.woff'), fontWeight: 400 }] })
Font.register({
  family: 'Jost',
  fonts: [
    { src: path.join(fontDir, 'jost-latin-400-normal.woff'), fontWeight: 400 },
    { src: path.join(fontDir, 'jost-latin-500-normal.woff'), fontWeight: 500 },
  ],
})
Font.register({ family: 'PlexMono', fonts: [{ src: path.join(fontDir, 'ibm-plex-mono-latin-400-normal.ttf'), fontWeight: 400 }] })
Font.registerHyphenationCallback((word) => [word])

const INK = '#17161A'
const SOFT = '#4A4740'
const GOLD = '#7A5C26'
const RULE = '#D8D1C4'

const COLS: { key: keyof PriceListRow; label: string; w: number; mono?: boolean; end?: boolean }[] = [
  { key: 'sku', label: 'SKU', w: 78, mono: true },
  { key: 'stone', label: 'Stone', w: 170 },
  { key: 'weight', label: 'Weight', w: 58, mono: true },
  { key: 'size', label: 'Size', w: 86, mono: true },
  { key: 'treatment', label: 'Treatment', w: 62 },
  { key: 'origin', label: 'Origin', w: 62 },
  { key: 'seller', label: 'Seller', w: 80 },
  { key: 'listed', label: 'Listed', w: 62, mono: true, end: true },
  { key: 'trade', label: 'Trade', w: 62, mono: true, end: true },
  { key: 'unit', label: 'Per', w: 32 },
  { key: 'moq', label: 'MOQ', w: 30, mono: true, end: true },
]

const s = StyleSheet.create({
  page: { backgroundColor: '#F3EEE5', paddingVertical: 36, paddingHorizontal: 32, fontFamily: 'Jost', fontSize: 7.5, color: INK },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderBottomWidth: 1, borderBottomColor: INK, paddingBottom: 10, marginBottom: 12 },
  brand: { fontFamily: 'Cormorant', fontSize: 20, letterSpacing: 5 },
  descriptor: { fontSize: 6.5, letterSpacing: 1.6, color: SOFT, marginTop: 3, textTransform: 'uppercase' },
  meta: { fontSize: 7.5, color: SOFT, textAlign: 'right' },
  title: { fontFamily: 'Cormorant', fontSize: 16 },
  row: { flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: RULE, paddingVertical: 4 },
  head: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: INK, paddingBottom: 4, fontWeight: 500, fontSize: 6.5, letterSpacing: 0.8, textTransform: 'uppercase', color: SOFT },
  mono: { fontFamily: 'PlexMono', fontSize: 7 },
  trade: { color: GOLD },
  only: { color: GOLD, fontSize: 6 },
  foot: { position: 'absolute', bottom: 18, left: 32, right: 32, flexDirection: 'row', justifyContent: 'space-between', fontSize: 6.5, color: SOFT },
})

export function PriceListPdf({ rows, tier, brand, descriptor, name, date }: { rows: PriceListRow[]; tier: string; brand: string; descriptor: string; name: string; date: string }) {
  return (
    <Document title={`${brand} trade price list ${date}`} author={brand}>
      <Page size="A4" orientation="landscape" style={s.page}>
        <View style={s.header} fixed>
          <View>
            <Text style={s.brand}>{brand.toUpperCase()}</Text>
            <Text style={s.descriptor}>{descriptor}</Text>
          </View>
          <View>
            <Text style={s.title}>Trade price list</Text>
            <Text style={s.meta}>
              {tier} · prepared for {name} · {date}
            </Text>
          </View>
        </View>
        <View style={s.head} fixed>
          {COLS.map((c) => (
            <Text key={c.key} style={{ width: c.w, textAlign: c.end ? 'right' : 'left', paddingRight: 4 }}>
              {c.label}
            </Text>
          ))}
        </View>
        {rows.map((r) => (
          <View key={r.sku} style={s.row} wrap={false}>
            {COLS.map((c) => (
              <View key={c.key} style={{ width: c.w, paddingRight: 4 }}>
                <Text style={[c.mono ? s.mono : {}, c.key === 'trade' ? s.trade : {}, { textAlign: c.end ? 'right' : 'left' }]}>{r[c.key]}</Text>
                {c.key === 'stone' && r.tradeOnly ? <Text style={s.only}>TRADE ONLY</Text> : null}
              </View>
            ))}
          </View>
        ))}
        <View style={s.foot} fixed>
          <Text>Prices in each stone’s own currency. Confidential: for the named trade buyer only. Availability changes daily.</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}
