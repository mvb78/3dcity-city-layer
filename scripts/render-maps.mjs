#!/usr/bin/env node
/**
 * Maps from OpenStreetMap data as plain pictures, so a visitor's browser never calls a tile server:
 *
 *   node render-maps.mjs [--region=europe/germany/nordrhein-westfalen/koeln-regbez]
 *
 * With `--region` the data comes from the Geofabrik extract of that region (osm-extract.mjs): downloaded once, read
 * locally. Without it, or when the download fails, the public Overpass servers are asked, which are often overloaded.
 * Reads content/7.sights, writes public/images/sights/<slug>-map.webp (800x450, about 440 m wide) and
 * public/images/sights/_overview.webp; for the tours (content/9.tours) public/images/tours/<slug>-map.webp and, with
 * several tours, _overview.webp. The OSM answer is kept in .data/osm-maps.json; delete it for
 * fresh data. `--tours` renders only the tour maps. Credit on the page: © OpenStreetMap contributors (ODbL). Needs Google Chrome.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { launchChrome } from './chrome.mjs'
import { OVERVIEW, overviewFrame, projection } from './geo.mjs'
import { extractFile, readExtract } from './osm-extract.mjs'

const REGION = process.argv.find(a => a.startsWith('--region='))?.slice(9)
// An Overpass `out geom` file instead of the extract, e.g. the OSM data of the engine (data/raw/).
const DUMP = process.argv.find(a => a.startsWith('--osm='))?.slice(6)
const CACHE = '.data/osm-maps.json'
const OUT = 'public/images/sights'
const sights = fs.readdirSync('content/7.sights').filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(path.join('content/7.sights', f), 'utf8'))).filter(s => s.page)
const frame = overviewFrame(sights)
// Maps of the stamp tours (content/9.tours, written by sync-world.mjs): one per tour and one of all.
const tours = fs.existsSync('content/9.tours')
  ? fs.readdirSync('content/9.tours').filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join('content/9.tours', f), 'utf8')))
  : []
// `--tours` needs the tour sections only, a much smaller box than the one around all sights (Overpass times out on big ones).
const frames = process.argv.includes('--tours') && tours.length ? tours.flatMap(t => [t.frame, t.frameAll]) : [frame, ...tours.flatMap(t => [t.frame, t.frameAll])]

const SMALL = { width: 800, height: 450, metresPerPixel: 0.55 }
/** Above this many metres per pixel a map shows no buildings, footpaths and service roads. */
const COARSE = 1.2

/** "south,west,north,east" of a map section with a margin in metres. */
function boxOf({ lat, lon, metresPerPixel }, { width, height }, margin) {
  const p = projection(lat, lon)
  const [w, h] = [width, height].map(v => v / 2 * metresPerPixel + margin)
  return [p.lat(h), p.lon(-w), p.lat(-h), p.lon(w)].map(v => v.toFixed(5)).join(',')
}

const STREETS = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'pedestrian']
const PATHS = ['service', 'footway', 'path', 'steps', 'cycleway']
const isDetail = t => !!t.building || PATHS.includes(t.highway)

/** The same selection as the Overpass query below. */
function wanted(type, t) {
  if (t.building) return true
  if (type === 'relation') return t.leisure === 'park' || t.landuse === 'forest' || t.natural === 'water'
  return STREETS.includes(t.highway) || PATHS.includes(t.highway) || t.railway === 'rail' || ['park', 'garden'].includes(t.leisure)
    || ['grass', 'forest', 'cemetery', 'recreation_ground', 'meadow'].includes(t.landuse) || ['water', 'wood'].includes(t.natural)
    || ['river', 'canal'].includes(t.waterway)
}

/** Elements from the regional extract; on wide sections the details only where a close-up map shows them. */
async function fromExtract(bbox, closeUps) {
  const elements = readExtract(await extractFile(REGION), bbox.split(',').map(Number), wanted)
  if (!closeUps) return elements
  const boxes = closeUps.map(b => b.split(',').map(Number))
  return elements.filter((e) => {
    if (!isDetail(e.tags)) return true
    const points = e.members ? e.members.flatMap(m => m.geometry) : e.geometry
    const lats = points.map(p => p.lat), lons = points.map(p => p.lon)
    const [s, w, n, o] = [Math.min(...lats), Math.min(...lons), Math.max(...lats), Math.max(...lons)]
    return boxes.some(b => s <= b[2] && n >= b[0] && w <= b[3] && o >= b[1])
  })
}

async function fromOverpass(query) {
  for (const host of ['https://overpass-api.de', 'https://overpass.kumi.systems', 'https://overpass.private.coffee']) {
    const r = await fetch(`${host}/api/interpreter`, {
      method: 'POST', body: new URLSearchParams({ data: query }),
      headers: { 'user-agent': '3dcity-city-layer render-maps', 'accept': 'application/json' }, signal: AbortSignal.timeout(120000)
    }).catch(e => console.warn(String(e.cause || e)))
    const doc = r?.ok ? await r.json().catch(() => null) : null
    if (doc?.elements?.length) return doc.elements
    console.warn(`${host}: no data (HTTP ${r?.status})`)
  }
  throw new Error('no Overpass server answered')
}

async function loadOsm() {
  // One request for all maps: the box around every section.
  const box = frames.map((f) => {
    const p = projection(f.lat, f.lon)
    const [w, h] = [OVERVIEW.width, OVERVIEW.height].map(v => v / 2 * f.metresPerPixel + 300)
    return [p.lat(h), p.lon(-w), p.lat(-h), p.lon(w)]
  })
  const bbox = [Math.min(...box.map(b => b[0])), Math.min(...box.map(b => b[1])), Math.max(...box.map(b => b[2])), Math.max(...box.map(b => b[3]))].map(v => v.toFixed(5)).join(',')
  // With a wide section (a long tour, sights far apart) the details are asked for around the close-up
  // maps only: the query stays small enough for Overpass, and those maps still show their buildings.
  const coarse = Math.max(...frames.map(f => f.metresPerPixel)) > COARSE
  const closeUps = !coarse
    ? []
    : [
        ...(process.argv.includes('--tours') ? [] : sights.map(s => boxOf({ ...s, metresPerPixel: SMALL.metresPerPixel }, SMALL, 40))),
        ...tours.map(t => t.frame).filter(f => f.metresPerPixel <= COARSE).map(f => boxOf(f, OVERVIEW, 40))
      ]
  const detail = closeUps.map(b => `way["building"](${b});relation["building"](${b});way["highway"~"^(${PATHS.join('|')})$"](${b});`).join('')
  const key = `${DUMP ? `${DUMP} ` : REGION ? `${REGION} ` : ''}${bbox}${coarse ? ` coarse ${closeUps.join(' ')}` : ''}`
  if (fs.existsSync(CACHE)) {
    const cached = JSON.parse(fs.readFileSync(CACHE, 'utf8'))
    if (cached.bbox === key) return cached.elements
  }
  const query = `[out:json][timeout:90][bbox:${bbox}];(${coarse ? detail : 'way["building"];relation["building"];'}`
    + `way["highway"~"^(${[...STREETS, ...(coarse ? [] : PATHS)].join('|')})$"];`
    + 'way["railway"="rail"];way["leisure"~"^(park|garden)$"];relation["leisure"="park"];way["landuse"~"^(grass|forest|cemetery|recreation_ground|meadow)$"];'
    + 'relation["landuse"="forest"];way["natural"~"^(water|wood)$"];relation["natural"="water"];way["waterway"~"^(river|canal)$"];);out geom qt;'
  let found = DUMP
    ? JSON.parse(fs.readFileSync(DUMP, 'utf8')).elements.filter(e => e.type !== 'node' && e.tags && wanted(e.type, e.tags))
    : REGION && await fromExtract(bbox, coarse && closeUps).catch(e => console.warn(`${e.message}; asking Overpass instead`))
  if (!found?.length) found = await fromOverpass(query)
  const flat = g => g.flatMap(q => [Math.round(q.lat * 1e6) / 1e6, Math.round(q.lon * 1e6) / 1e6])
  const elements = found.map((e) => {
    const t = e.tags || {}
    const kind = t.building ? 'building' : t.natural === 'water' ? 'water' : t.waterway ? 'river' : t.railway ? 'rail'
      : t.highway ? (t.highway === 'pedestrian' && t.area === 'yes' ? 'plaza' : t.highway) : 'green'
    const rings = e.type === 'relation' ? (e.members || []).filter(m => m.geometry).map(m => flat(m.geometry)) : [flat(e.geometry || [])]
    return { kind, name: t.highway ? t.name : undefined, rings }
  })
  fs.mkdirSync('.data', { recursive: true })
  fs.writeFileSync(CACHE, JSON.stringify({ bbox: key, elements }))
  return elements
}

/** Runs in the page. */
function draw({ lat, lon, metresPerPixel, width, height, labels, coarse }) {
  const c = document.querySelector('canvas')
  c.width = width; c.height = height
  const g = c.getContext('2d')
  const kx = 111320 * Math.cos(lat * Math.PI / 180) / metresPerPixel, ky = 111132 / metresPerPixel
  const px = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push([width / 2 + (r[i + 1] - lon) * kx, height / 2 + (lat - r[i]) * ky]); return o }
  const visible = pts => pts.some(([x, y]) => x > -300 && y > -300 && x < width + 300 && y < height + 300)
  const shapes = window.OSM.map(e => ({ ...e, pts: e.rings.map(px) })).filter(e => e.pts.some(visible))
  const trace = (e) => { g.beginPath(); for (const r of e.pts) r.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)) }
  const fill = (kind, color) => { g.fillStyle = color; for (const e of shapes) if (e.kind === kind) { trace(e); g.fill('evenodd') } }
  const line = (kinds, metres, color, min) => {
    g.strokeStyle = color; g.lineWidth = Math.max(min, metres / metresPerPixel); g.lineCap = g.lineJoin = 'round'
    for (const e of shapes) if (kinds.includes(e.kind)) { trace(e); g.stroke() }
  }
  // Light palette, matching the light city and portal pages.
  g.fillStyle = '#eef2f5'; g.fillRect(0, 0, width, height)
  fill('green', '#d3e8c6'); fill('water', '#b4d5ee'); line(['river'], 8, '#b4d5ee', 1.5); fill('plaza', '#e3e7ea')
  if (!coarse) {
    line(['footway', 'path', 'steps', 'cycleway'], 1.6, '#d3d9df', 0.4)
    line(['service'], 3, '#ffffff', 0.5)
  }
  line(['pedestrian', 'living_street'], 6, '#f9fafb', 1)
  line(['residential', 'unclassified'], 6.5, '#ffffff', 1)
  line(['tertiary', 'secondary'], 9, '#fff3d6', 1.6)
  line(['primary', 'trunk', 'motorway'], 11, '#fbd9a6', 2.2)
  line(['rail'], 1.6, '#9aa5b1', 1)
  if (!coarse) fill('building', '#dde2e8')
  if (metresPerPixel < 1) { g.strokeStyle = '#c3cad3'; g.lineWidth = 1; for (const e of shapes) if (e.kind === 'building') { trace(e); g.stroke() } }
  if (!labels) return
  // Street names on their longest visible segment, each once, without overlaps.
  const best = new Map()
  for (const e of shapes) {
    if (!e.name) continue
    for (const r of e.pts) for (let i = 1; i < r.length; i++) {
      const [x1, y1] = r[i - 1], [x2, y2] = r[i], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1)
      if (mx < 60 || my < 20 || mx > width - 60 || my > height - 20) continue
      if (len > (best.get(e.name)?.len || 0)) best.set(e.name, { len, mx, my, a: Math.atan2(y2 - y1, x2 - x1) })
    }
  }
  g.font = '600 13px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.fillStyle = '#3d5266'
  const placed = [[width / 2, height / 2, 34]]
  for (const [name, b] of [...best].sort((p, q) => q[1].len - p[1].len)) {
    const half = g.measureText(name).width / 2
    if (b.len < half * 0.9 || placed.some(([x, y, r]) => Math.hypot(x - b.mx, y - b.my) < r + half)) continue
    placed.push([b.mx, b.my, half])
    const a = Math.abs(b.a) > Math.PI / 2 ? b.a + Math.PI : b.a
    g.save(); g.translate(b.mx, b.my); g.rotate(a); g.strokeText(name, 0, 0); g.fillText(name, 0, 0); g.restore()
  }
}

const elements = await loadOsm()
const dir = fs.mkdtempSync(path.join(os.tmpdir(), '3dcity-map-'))
fs.writeFileSync(path.join(dir, 'osm.js'), `window.OSM=${JSON.stringify(elements)}`)
fs.writeFileSync(path.join(dir, 'map.html'), '<!doctype html><meta charset="utf-8"><style>body{margin:0}canvas{display:block}</style><canvas></canvas><script src="osm.js"></script>')
fs.mkdirSync(OUT, { recursive: true })
const chrome = await launchChrome({ port: 9341 })
const url = pathToFileURL(path.join(dir, 'map.html')).href
const open = async (width, height) => {
  const page = await chrome.tab(width, height)
  await page.send('Page.navigate', { url })
  if (!await page.waitFor('!!window.OSM', 30000)) throw new Error('map page did not load')
  return async (file, view) => {
    await page.evaluate(`(${draw})(${JSON.stringify({ ...view, width, height, coarse: view.metresPerPixel > COARSE })}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))`)
    await page.shot(path.join(OUT, file), { quality: 80 })
  }
}
const onlyTours = process.argv.includes('--tours')
if (!onlyTours) await (await open(OVERVIEW.width, OVERVIEW.height))('_overview.webp', frame)
const small = await open(SMALL.width, SMALL.height)
for (const s of onlyTours ? [] : sights) await small(`${s.slug}-map.webp`, { lat: s.lat, lon: s.lon, metresPerPixel: SMALL.metresPerPixel, labels: true })
if (tours.length) {
  fs.mkdirSync('public/images/tours', { recursive: true })
  const big = await open(OVERVIEW.width, OVERVIEW.height)
  const dir = OUT.replace(/sights$/, 'tours')
  // `open` writes below OUT; tour maps go next to it.
  for (const t of tours) await big(path.relative(OUT, path.join(dir, `${t.slug}-map.webp`)), { ...t.frame, labels: true })
  if (tours.length > 1) await big(path.relative(OUT, path.join(dir, '_overview.webp')), { ...tours[0].frameAll, labels: true })
}
await chrome.close()
fs.rmSync(dir, { recursive: true, force: true })
console.log(`${sights.length} maps and the overview, ${tours.length} tour maps`)
process.exit(0)
