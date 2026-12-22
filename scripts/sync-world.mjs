#!/usr/bin/env node
/**
 * Writes the content of "Live data" and "Sights" from the running 3D world of the city:
 *
 *   node sync-world.mjs --world=https://world.aachen.3dcity.live
 *
 *   /cityprofile.json -> content/8.live-data/<slug>.json (see live-catalogue.mjs)
 *   /sights.json      -> content/7.sights/<slug>.json
 *
 * Both folders are generated: do not edit them, run this again. What is made by hand lives in
 * `sights.config.json` of the city repository, by sight slug:
 *   { "texts": { "en": "…" }, "names": { "en": "…" }, "category": "…", "kind": { "de": "…" }, "page": false, "image": false, "view": {…} }
 * `texts` are translations of the German Wikipedia text, used only where Wikipedia has no article
 * in that language; `rev` is the German revision they were made from.
 */
import { overviewFrame, overviewPin } from './geo.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { liveFeatures } from './live-catalogue.mjs'

const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split(/=(.*)/s)))
const WORLD = String(args.world || '').replace(/\/+$/, '')
if (!WORLD) throw new Error('--world=https://world.<city>.3dcity.live is missing')
const LANGS = ['de', 'en', 'fr', 'nl']

const get = async (file) => {
  const r = await fetch(`${WORLD}/${file}`, { signal: AbortSignal.timeout(60000) })
  if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return null
  return r.json()
}

/** Same rule as poiSlugify in 3dcity-engine (server/server.mjs), so ?poi=<slug> finds the place. */
const slugify = s => String(s ?? '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

function utmToLatLon(e, n, zone) {
  const a = 6378137, f = 1 / 298.257223563, k0 = 0.9996, e2 = f * (2 - f), ep2 = e2 / (1 - e2)
  const x = e - 500000, mu = n / k0 / (a * (1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256))
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2))
  const phi = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu)
    + (151 * e1 ** 3 / 96) * Math.sin(6 * mu)
  const s = Math.sin(phi), c = Math.cos(phi), t = Math.tan(phi)
  const N = a / Math.sqrt(1 - e2 * s ** 2), T = t ** 2, C = ep2 * c ** 2, R = a * (1 - e2) / (1 - e2 * s ** 2) ** 1.5, D = x / (N * k0)
  const lat = phi - (N * t / R) * (D ** 2 / 2 - (5 + 3 * T + 10 * C - 4 * C ** 2 - 9 * ep2) * D ** 4 / 24)
  const lon = (D - (1 + 2 * T + C) * D ** 3 / 6) / c
  return [lat * 180 / Math.PI, zone * 6 - 183 + lon * 180 / Math.PI].map(v => Math.round(v * 1e6) / 1e6)
}

// Kinds of the info boards; German is the key the engine uses.
const KIND = {
  'Kirche': ['Church', 'Église', 'Kerk'], 'UNESCO-Welterbe': ['UNESCO World Heritage', 'Patrimoine mondial de l’UNESCO', 'UNESCO-werelderfgoed'],
  'Rathaus': ['Town hall', 'Hôtel de ville', 'Stadhuis'], 'Platz': ['Square', 'Place', 'Plein'],
  'Brunnen': ['Fountain', 'Fontaine', 'Fontein'], 'Brunnen und Trinkhalle': ['Fountain and pump room', 'Fontaine et buvette thermale', 'Fontein en drinkhal'],
  'Museum': ['Museum', 'Musée', 'Museum'], 'historisches Gebäude': ['Historic building', 'Bâtiment historique', 'Historisch gebouw'],
  'Theater': ['Theatre', 'Théâtre', 'Theater'], 'Stadttor': ['City gate', 'Porte de ville', 'Stadspoort'],
  'Turm der Stadtmauer': ['City wall tower', 'Tour du rempart', 'Toren van de stadsmuur'], 'Stadtmauer': ['City wall', 'Rempart', 'Stadsmuur'],
  'Universität': ['University', 'Université', 'Universiteit'], 'Park und Kurhaus': ['Park and spa house', 'Parc et Kurhaus', 'Park en kuurhuis'],
  'Berg und Park': ['Hill and park', 'Colline et parc', 'Heuvel en park'], 'Hallenbad': ['Indoor pool', 'Piscine couverte', 'Overdekt zwembad'],
  'Gedenktafel': ['Memorial', 'Mémorial', 'Gedenkteken'], 'Denkmal': ['Monument', 'Monument', 'Monument'],
  'Kunstwerk': ['Artwork', 'Œuvre d’art', 'Kunstwerk'], 'Sehenswürdigkeit': ['Sight', 'Curiosité', 'Bezienswaardigheid'],
  'Turm': ['Tower', 'Tour', 'Toren'], 'Fundstelle': ['Archaeological site', 'Site archéologique', 'Archeologische vindplaats'],
  'Kloster': ['Monastery', 'Monastère', 'Klooster'], 'Palais': ['Palace', 'Palais', 'Paleis'],
  'historischer Ort': ['Historic place', 'Lieu historique', 'Historische plek'], 'Burg': ['Castle', 'Château fort', 'Burcht'],
  // Düsseldorf and Utrecht
  'Fernsehturm': ['TV tower', 'Tour de télévision', 'Televisietoren'], 'Wahrzeichen': ['Landmark', 'Emblème de la ville', 'Icoon van de stad'],
  'Rathaus am Marktplatz': ['Town hall on the market square', 'Hôtel de ville sur la place du marché', 'Stadhuis aan het marktplein'],
  'Historisches Rathaus': ['Historic town hall', 'Hôtel de ville historique', 'Historisch stadhuis'],
  'Reiterdenkmal': ['Equestrian statue', 'Statue équestre', 'Ruiterstandbeeld'], 'schiefer Turm': ['Leaning tower', 'Tour penchée', 'Scheve toren'],
  'Turm am Rhein': ['Tower on the Rhine', 'Tour au bord du Rhin', 'Toren aan de Rijn'], 'Konzerthaus': ['Concert hall', 'Salle de concert', 'Concertgebouw'],
  'Hochschule': ['Academy', 'École supérieure', 'Hogeschool'], 'Parlament': ['Parliament', 'Parlement', 'Parlement'],
  'Gehry-Bauten': ['Gehry buildings', 'Bâtiments de Gehry', 'Gehry-gebouwen'], 'Medienhafen': ['Media Harbour', 'Port des médias', 'Mediahaven'],
  'Park': ['Park', 'Parc', 'Park'], 'Boulevard': ['Boulevard', 'Boulevard', 'Boulevard'], 'Bahnhof': ['Railway station', 'Gare', 'Station'],
  'Kirchturm': ['Church tower', 'Clocher', 'Kerktoren'], 'Museum Speelklok': ['Museum Speelklok', 'Musée Speelklok', 'Museum Speelklok'],
  'Burg an der Oudegracht': ['Castle on the Oudegracht', 'Château sur l’Oudegracht', 'Stadskasteel aan de Oudegracht'],
  'Kathedrale': ['Cathedral', 'Cathédrale', 'Kathedraal']
}
const unknownKinds = new Set()
function kindIn(kind, lang) {
  return kind.split(' · ').map((k) => {
    const t = KIND[k]
    if (!t) unknownKinds.add(k)
    const word = lang === 'de' || !t ? k : t[['en', 'fr', 'nl'].indexOf(lang)]
    return word.charAt(0).toUpperCase() + word.slice(1)
  }).join(' · ')
}

function categoryOf(kind, name) {
  if (/brunnen/i.test(name) || /Brunnen/.test(kind)) return 'fountains'
  if (/Gedenktafel/.test(kind)) return 'memorials'
  if (/Kirche|Kathedrale|Kloster/.test(kind)) return 'churches'
  if (/Museum/.test(kind)) return 'museums'
  if (/Stadttor|Stadtmauer/.test(kind)) return 'gates'
  if (/^Platz|Park|Boulevard/.test(kind)) return 'squares'
  if (/Theater|Konzerthaus|Universität|Hochschule|Hallenbad/.test(kind)) return 'culture'
  if (/Kunstwerk|denkmal/i.test(kind)) return 'art'
  return 'landmarks'
}

function writeAll(dir, items) {
  fs.mkdirSync(dir, { recursive: true })
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) fs.rmSync(path.join(dir, f))
  for (const i of items) fs.writeFileSync(path.join(dir, `${i.slug}.json`), JSON.stringify(i, null, 2) + '\n')
}

const profile = await get('cityprofile.json')
const sights = await get('sights.json')
if (!profile?.slug || !sights?.items?.length) throw new Error(`${WORLD} has no city profile or sights`)
const [buses, rail, waste, events] = await Promise.all(['transit/buses.json', 'transit/rail.json', 'waste.json', 'events.json'].map(get))

const live = liveFeatures(profile, {
  trams: !!buses?.lines?.some(l => l.k === 1),
  trains: !!rail?.trains?.trips?.length,
  waste: !!waste?.streets?.length,
  events: !!events?.events?.length
})
writeAll('content/8.live-data', live)

const configFile = 'sights.config.json'
const config = fs.existsSync(configFile) ? JSON.parse(fs.readFileSync(configFile, 'utf8')) : {}
const items = new Map()
for (const s of sights.items) {
  const slug = slugify(s.name || s.title)
  if (!slug || items.has(slug)) continue
  const c = config[slug] || {}
  const texts = {}
  const names = {}
  const articles = { de: s, ...s.i18n }
  for (const lang of LANGS) {
    const a = articles[lang]
    // "Theater Aachen (Aachen)" -> "Theater Aachen"
    names[lang] = c.names?.[lang] || (lang !== 'de' && a?.title ? a.title.replace(/ \([^)]*\)$/, '') : s.name)
    if (a?.text && a.url) texts[lang] = { text: a.text.trim(), title: a.title, url: a.url, ...(a.rev ? { rev: a.rev } : {}) }
    else if (c.texts?.[lang] && s.text) {
      texts[lang] = { text: c.texts[lang], title: s.title, url: s.url, ...(s.rev ? { rev: s.rev } : {}), translated: true }
    }
  }
  if (c.texts && c.rev && s.rev && c.rev !== s.rev) console.warn(`${slug}: German article changed (${c.rev} -> ${s.rev}), check the translations`)
  const [lat, lon] = utmToLatLon(s.e, s.n, profile.utmZone || 32)
  const note = String(s.note || '').replace(/^inscription:\s*/i, '').replace(/\s+/g, ' ').trim()
  const page = c.page ?? Object.keys(texts).length > 0
  const image = `/images/sights/${slug}.webp`
  items.set(slug, {
    slug, name: names, order: (items.size + 1) * 10, featured: !!s.big, page,
    category: c.category || categoryOf(s.kind, s.name),
    kind: Object.fromEntries(LANGS.map(l => [l, c.kind?.[l] || kindIn(s.kind, l)])),
    lat, lon, e: s.e, n: s.n,
    ...(s.qid ? { wikidata: s.qid } : {}),
    ...(page && c.image !== false && fs.existsSync(`public${image}`) ? { image, thumb: `/images/sights/${slug}-s.webp` } : {}),
    ...(page && fs.existsSync(`public/images/sights/${slug}-map.webp`) ? { map: `/images/sights/${slug}-map.webp` } : {}),
    ...(note && !/^https?:/.test(note) ? { note: note.length > 220 ? note.slice(0, 217).replace(/\s+\S*$/, '') + ' …' : note } : {}),
    texts: page ? texts : {}
  })
}
const pages = [...items.values()].filter(i => i.page)
// Position on the overview map (same section as render-maps.mjs), in percent.
if (pages.length) {
  const frame = overviewFrame(pages)
  for (const i of pages) { const [x, y] = overviewPin(frame, i.lat, i.lon); i.pin = { x, y } }
}
writeAll('content/7.sights', [...items.values()])

console.log(`${profile.name}: ${live.length} live features, ${items.size} sights, ${pages.length} with a page`)
for (const l of LANGS) console.log(`  ${l}: ${pages.filter(i => i.texts[l]).length} texts, ${pages.filter(i => i.texts[l]?.translated).length} translated`)
if (unknownKinds.size) console.warn('kinds without translation:', [...unknownKinds].join(', '))
const noImage = pages.filter(i => !i.image)
if (noImage.length) console.warn(`${noImage.length} pages without image: run capture-sights.mjs, then this script again`)
