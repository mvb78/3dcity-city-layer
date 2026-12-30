/**
 * OpenStreetMap data from a Geofabrik regional extract (ODbL), read locally: no query server involved.
 * The file is downloaded once to .data/geofabrik/ and checked against its MD5; delete it for fresh data.
 */
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { inflateSync } from 'node:zlib'

/** Path of the local extract, e.g. for `europe/netherlands/utrecht`. */
export async function extractFile(region) {
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(region)) throw new Error(`not a Geofabrik region: ${region}`)
  const file = path.join('.data/geofabrik', `${region.split('/').pop()}-latest.osm.pbf`)
  if (fs.existsSync(file)) return file
  const url = `https://download.geofabrik.de/${region}-latest.osm.pbf`
  const get = async (u, ms) => {
    const r = await fetch(u, { signal: AbortSignal.timeout(ms) })
    if (!r.ok) throw new Error(`${u}: HTTP ${r.status}`)
    return r
  }
  const expected = (await (await get(`${url}.md5`, 30000)).text()).trim().split(/\s/)[0]
  const r = await get(url, 30 * 60000)
  console.log(`${url}: ${Math.round(Number(r.headers.get('content-length')) / 1e6)} MB, downloaded once`)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const part = `${file}.part`
  const md5 = createHash('md5')
  await pipeline(Readable.fromWeb(r.body), new Transform({ transform(c, _, done) { md5.update(c); done(null, c) } }), fs.createWriteStream(part))
  if (md5.digest('hex') !== expected) {
    fs.rmSync(part)
    throw new Error(`${url}: checksum does not match`)
  }
  fs.renameSync(part, file)
  return file
}

/** Minimal protobuf reader; numbers stay exact up to 2^53, enough for OSM ids. */
class Reader {
  constructor(buf) { this.b = buf; this.p = 0 }
  get more() { return this.p < this.b.length }
  varint() {
    let v = 0, f = 1, c
    do { c = this.b[this.p++]; v += (c & 127) * f; f *= 128 } while (c > 127)
    return v
  }
  signed() { const v = this.varint(); return v % 2 ? -(v + 1) / 2 : v / 2 }
  bytes() { const n = this.varint(); this.p += n; return this.b.subarray(this.p - n, this.p) }
  /** Calls `fn(field)`, which reads the value and returns true, or returns nothing to skip it. */
  fields(fn) {
    while (this.more) {
      const tag = this.varint()
      if (fn(tag >>> 3)) continue
      const type = tag & 7
      if (type === 0) this.varint()
      else if (type === 1) this.p += 8
      else if (type === 2) this.bytes()
      else if (type === 5) this.p += 4
      else throw new Error(`unexpected wire type ${type}`)
    }
  }
}
const list = (buf, read) => { const r = new Reader(buf), out = []; while (r.more) out.push(read(r)); return out }
const deltas = (buf) => { let v = 0; return list(buf, r => (v += r.signed())) }

/** Unpacked data blocks of the file. `kinds` remembers per block what it holds, so later passes skip the rest. */
function* blocks(fd, kinds, wanted) {
  const read = (length, position) => { const b = Buffer.allocUnsafe(length); return fs.readSync(fd, b, 0, length, position) === length ? b : null }
  for (let pos = 0, index = 0; ; index++) {
    const size = read(4, pos)
    if (!size) return
    const headLength = size.readUInt32BE()
    let type = '', length = 0
    const head = new Reader(read(headLength, pos + 4))
    head.fields((f) => {
      if (f === 1) { type = head.bytes().toString(); return true }
      if (f === 3) { length = head.varint(); return true }
    })
    pos += 4 + headLength
    if (type === 'OSMData' && (wanted === 'all' || kinds[index].has(wanted))) {
      const blob = new Reader(read(length, pos))
      let data
      blob.fields((f) => {
        if (f === 1) { data = blob.bytes(); return true }
        if (f === 3) { data = inflateSync(blob.bytes()); return true }
      })
      if (!data) throw new Error('unknown compression in the extract')
      yield [data, kinds[index] ||= new Set()]
    }
    pos += length
  }
}

function readBlock(data, kinds, { node, way, relation, tagged }) {
  const strings = [], groups = []
  let granularity = 100, latOffset = 0, lonOffset = 0
  const block = new Reader(data)
  block.fields((f) => {
    if (f === 1) { const t = new Reader(block.bytes()); t.fields(g => g === 1 && strings.push(t.bytes())); return true }
    if (f === 2) return groups.push(block.bytes())
    if (f === 17) { granularity = block.varint(); return true }
    if (f === 19) { latOffset = block.varint(); return true }
    if (f === 20) { lonOffset = block.varint(); return true }
  })
  const degrees = (v, offset) => (offset + granularity * v) / 1e9
  /** Fields of a dense node group (8 lat, 9 lon, 1 ids), a way (8 nodes) or a relation (9 members, 10 their types). */
  const packed = (buf, wanted) => {
    const r = new Reader(buf), o = {}
    r.fields((f) => { if (wanted.includes(f)) { o[f] = r.bytes(); return true } })
    return o
  }
  const item = (buf, wanted) => {
    let id = 0
    const r = new Reader(buf)
    r.fields((f) => { if (f === 1) { id = r.varint(); return true } })
    const o = packed(buf, [2, 3, ...wanted])
    const text = b => list(b || [], q => String(strings[q.varint()]))
    return { id, o, tags: () => { const values = text(o[3]); return Object.fromEntries(text(o[2]).map((k, i) => [k, values[i]])) } }
  }
  for (const g of groups) {
    const r = new Reader(g)
    r.fields((f) => {
      if (f === 1) throw new Error('extract without dense nodes')
      if (f === 2) {
        kinds.add('node')
        const o = packed(r.bytes(), [1, 8, 9, 10])
        if (!node) return true
        const ids = new Reader(o[1]), lats = new Reader(o[8]), lons = new Reader(o[9])
        let id = 0, lat = 0, lon = 0
        // keys_vals: per node key and value indices, closed by 0; empty when no node has tags.
        const keyValues = new Reader(o[10] || Buffer.alloc(0))
        const tags = () => {
          const own = {}
          while (keyValues.more) {
            const key = keyValues.varint()
            if (!key) break
            own[strings[key]] = String(strings[keyValues.varint()])
          }
          return own
        }
        while (ids.more) node(id += ids.signed(), degrees(lat += lats.signed(), latOffset), degrees(lon += lons.signed(), lonOffset), tagged ? tags() : undefined)
        return true
      }
      if (f === 3) {
        kinds.add('way')
        if (!way) return false
        const { id, o, tags } = item(r.bytes(), [8])
        way(id, deltas(o[8] || []), tags)
        return true
      }
      if (f === 4) {
        kinds.add('relation')
        if (!relation) return false
        const { id, o, tags } = item(r.bytes(), [9, 10])
        relation(id, () => { const types = list(o[10] || [], q => q.varint()); return deltas(o[9] || []).filter((_, i) => types[i] === 1) }, tags)
        return true
      }
    })
  }
}

/**
 * Ways and relations with a node inside `bbox` ([south, west, north, east]) that `want(type, tags)` accepts, with their
 * whole geometry, in the form of an Overpass `out geom` answer.
 */
export function readExtract(file, [south, west, north, east], want, options = {}) {
  const fd = fs.openSync(file, 'r')
  const kinds = [], nodes = new Map(), ways = new Map(), found = [], missingWays = new Set(), missingNodes = new Set()
  const pass = (wanted, handlers) => { for (const [data, k] of blocks(fd, kinds, wanted)) readBlock(data, k, handlers) }
  try {
    // The file is sorted: nodes, ways, relations.
    pass('all', {
      tagged: options.nodes,
      node: (id, lat, lon, tags) => {
        if (lat < south || lat > north || lon < west || lon > east) return
        nodes.set(id, { lat, lon })
        if (options.nodes && want('node', tags)) found.push({ type: 'node', id, tags, lat, lon })
      },
      way: (id, refs, tags) => {
        if (!refs.some(r => nodes.has(r))) return
        ways.set(id, refs)
        const t = tags()
        if (want('way', t)) found.push({ type: 'way', id, tags: t })
      },
      relation: (id, members, tags) => {
        const t = tags()
        if (!want('relation', t)) return
        const m = members()
        if (m.some(w => ways.has(w))) found.push({ type: 'relation', id, tags: t, members: m })
      }
    })
    // What reaches beyond the box: first the missing member ways, then the missing nodes.
    for (const e of found) for (const w of e.members || []) if (!ways.has(w)) missingWays.add(w)
    if (missingWays.size) pass('way', { way: (id, refs) => { if (missingWays.has(id)) ways.set(id, refs) } })
    for (const e of found) if (e.type !== 'node') for (const w of e.members || [e.id]) for (const r of ways.get(w) || []) if (!nodes.has(r)) missingNodes.add(r)
    if (missingNodes.size) pass('node', { node: (id, lat, lon) => { if (missingNodes.has(id)) nodes.set(id, { lat, lon }) } })
  } finally {
    fs.closeSync(fd)
  }
  const line = w => (ways.get(w) || []).map(r => nodes.get(r)).filter(Boolean)
  return found.map(({ type, id, tags, members, lat, lon }) => type === 'node'
    ? { type, id, tags, lat, lon }
    : members
    ? { type, id, tags, members: members.map(w => ({ geometry: line(w) })).filter(m => m.geometry.length) }
    : { type, id, tags, geometry: line(id) })
}
