// Converts a WOFF 1.0 font to plain TrueType (for the PDF renderer).
// Usage: node scripts/brand/woff-to-ttf.mjs <in.woff> <out.ttf>
import fs from 'node:fs'
import zlib from 'node:zlib'

const [input, output] = process.argv.slice(2)
const w = fs.readFileSync(input)
if (w.toString('ascii', 0, 4) !== 'wOFF') throw new Error('Not a WOFF 1.0 file')
const flavor = w.readUInt32BE(4)
const numTables = w.readUInt16BE(12)
const tables = []
for (let i = 0; i < numTables; i++) {
  const o = 44 + i * 20
  const tag = w.toString('ascii', o, o + 4)
  const offset = w.readUInt32BE(o + 4)
  const compLength = w.readUInt32BE(o + 8)
  const origLength = w.readUInt32BE(o + 12)
  const checksum = w.readUInt32BE(o + 16)
  const raw = w.subarray(offset, offset + compLength)
  const data = compLength < origLength ? zlib.inflateSync(raw) : raw
  tables.push({ tag, checksum, data })
}
let searchRange = 1
let entrySelector = 0
while (searchRange * 2 <= numTables) {
  searchRange *= 2
  entrySelector++
}
searchRange *= 16
const header = Buffer.alloc(12 + numTables * 16)
header.writeUInt32BE(flavor, 0)
header.writeUInt16BE(numTables, 4)
header.writeUInt16BE(searchRange, 6)
header.writeUInt16BE(entrySelector, 8)
header.writeUInt16BE(numTables * 16 - searchRange, 10)
let offset = header.length
const bodies = []
tables.forEach((t, i) => {
  const o = 12 + i * 16
  header.write(t.tag, o, 'ascii')
  header.writeUInt32BE(t.checksum, o + 4)
  header.writeUInt32BE(offset, o + 8)
  header.writeUInt32BE(t.data.length, o + 12)
  const padded = Buffer.alloc(Math.ceil(t.data.length / 4) * 4)
  t.data.copy(padded)
  bodies.push(padded)
  offset += padded.length
})
fs.writeFileSync(output, Buffer.concat([header, ...bodies]))
console.log('wrote', output, offset, 'bytes')
