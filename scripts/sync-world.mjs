#!/usr/bin/env node
/**
 * Writes the content of "Live data", "Sights" and "Tours" from the running 3D world of the city:
 *
 *   node sync-world.mjs --world=https://world.aachen.3dcity.live
 *
 *   /cityprofile.json -> content/8.live-data/<slug>.json (see live-catalogue.mjs)
 *   /sights.json      -> content/7.sights/<slug>.json
 *   /tours.json       -> content/9.tours/<slug>.json (see tours.mjs), only in cities with tours
 *
 * These folders are generated: do not edit them, run this again. What is made by hand lives in
 * `sights.config.json` of the city repository, by sight slug:
 *   { "wiki": { "nl": "…" }, "texts": { "en": "…" }, "from": "nl", "names": { "en": "…" }, "category": "…", "kind": { "de": "…" }, "page": false, "image": false, "imageNote": { "de": "…" }, "view": {…} }
 * `wiki` names the Wikipedia articles by language where the world has none or the wrong one; they
 * replace the world's texts of that place. An article text under 120 words is filled up with paragraphs from
 * the body of that article, so `texts` translate the whole text of the `from` language. `texts` are translations, used only where Wikipedia has
 * no article in that language; `from` is the language they were made from (German when missing) and
 * `rev` the revision of that article. `city.names.json` holds the name of the city by language where
 * it differs ({ "fr": "Aix-la-Chapelle" }). Every entry gets `updated`, the day its content last
 * changed (position on the maps aside): the sitemap shows it. For the tours it is
 * `tours.config.json`, by tour id: { "query": "hour=21.5", "slug": "…", "views": { "2": {…} } }.
 */
import { overviewFrame, overviewPin, utmToLatLon } from './geo.mjs'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { liveFeatures } from './live-catalogue.mjs'
import { tourPages } from './tours.mjs'
import { fetchArticles, fillFromArticle } from './wikipedia.mjs'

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

const TODAY = new Date().toISOString().slice(0, 10)
// Fields that move when another place joins the map: no change of the entry itself.
const LAYOUT = new Set(['updated', 'order', 'pin', 'pinAll', 'frameAll', 'routeAll'])
const contentOf = item => JSON.stringify(item, (key, value) => LAYOUT.has(key) ? undefined : value)

/** Day the content of an entry last changed: kept from the file on disk (else its last commit) while nothing changed. */
function updatedOf(file, item) {
  if (!fs.existsSync(file)) return TODAY
  const old = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (contentOf(old) !== contentOf(item)) return TODAY
  if (old.updated) return old.updated
  try { return execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { encoding: 'utf8' }).trim() || TODAY }
  catch { return TODAY }
}

function writeAll(dir, items) {
  fs.mkdirSync(dir, { recursive: true })
  items = items.map(i => ({ ...i, updated: updatedOf(path.join(dir, `${i.slug}.json`), i) }))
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
}, fs.existsSync('city.names.json') ? JSON.parse(fs.readFileSync('city.names.json', 'utf8')) : {})
writeAll('content/8.live-data', live)

const configFile = 'sights.config.json'
const config = fs.existsSync(configFile) ? JSON.parse(fs.readFileSync(configFile, 'utf8')) : {}
const wanted = Object.values(config).flatMap(c => Object.entries(c.wiki || {}))
const wiki = await fetchArticles(wanted)
const items = new Map()
// Opening hours and official links (visit-info.mjs).
const visits = fs.existsSync('visit.json') ? JSON.parse(fs.readFileSync('visit.json', 'utf8')) : {}
for (const s of sights.items) {
  const slug = slugify(s.name || s.title)
  if (!slug || items.has(slug)) continue
  const c = config[slug] || {}
  if (c.skip) continue
  const texts = {}
  const names = {}
  const articles = c.wiki
    ? Object.fromEntries(Object.entries(c.wiki).map(([lang, title]) => [lang, wiki.get(`${lang}:${title}`)]))
    : { de: s, ...s.i18n }
  const from = c.from || 'de'
  const source = articles[from]
  for (const lang of LANGS) {
    const a = articles[lang]
    // "Theater Aachen (Aachen)" -> "Theater Aachen"
    names[lang] = c.names?.[lang] || (lang !== 'de' && a?.title ? a.title.replace(/ \([^)]*\)$/, '') : s.name)
    if (a?.text && a.url) {
      const text = c.page === false ? a.text.trim() : await fillFromArticle(new URL(a.url).hostname.split('.')[0], a.title, a.text.trim(), a.rev)
      texts[lang] = { text, title: a.title, url: a.url, ...(a.rev ? { rev: a.rev } : {}) }
    }
    else if (c.texts?.[lang] && source?.text) {
      texts[lang] = { text: c.texts[lang], title: source.title, url: source.url, ...(source.rev ? { rev: source.rev } : {}), translated: true, ...(from !== 'de' ? { from } : {}) }
    }
  }
  if (c.texts && c.rev && source?.rev && c.rev !== source.rev) console.warn(`${slug}: ${from} article changed (${c.rev} -> ${source.rev}), check the translations`)
  const [lat, lon] = utmToLatLon(s.e, s.n, profile.utmZone || 32)
  const note = String(s.note || '').replace(/^inscription:\s*/i, '').replace(/\s+/g, ' ').trim()
  const qid = c.wiki ? source?.qid || Object.values(articles)[0]?.qid : s.qid
  const page = c.page ?? Object.keys(texts).length > 0
  const image = `/images/sights/${slug}.webp`
  items.set(slug, {
    slug, name: names, order: (items.size + 1) * 10, featured: !!s.big, page,
    category: c.category || categoryOf(s.kind, s.name),
    kind: Object.fromEntries(LANGS.map(l => [l, c.kind?.[l] || kindIn(s.kind, l)])),
    lat, lon, e: s.e, n: s.n,
    ...(qid ? { wikidata: qid } : {}),
    ...(page && c.image !== false && fs.existsSync(`public${image}`) ? { image, thumb: `/images/sights/${slug}-s.webp`, ...(c.imageNote ? { imageNote: c.imageNote } : {}) } : {}),
    ...(page && fs.existsSync(`public/images/sights/${slug}-map.webp`) ? { map: `/images/sights/${slug}-map.webp` } : {}),
    ...(note && !/^https?:/.test(note) ? { note: note.length > 220 ? note.slice(0, 217).replace(/\s+\S*$/, '') + ' …' : note } : {}),
    ...(page && visits[slug] ? { visit: visits[slug] } : {}),
    texts: page ? texts : {}
  })
}
const lostConfig = Object.keys(config).filter(slug => !items.has(slug))
if (lostConfig.length) console.warn(`in sights.config.json, but not in the world: ${lostConfig.join(', ')}`)
const pages = [...items.values()].filter(i => i.page)
// Position on the overview map (same section as render-maps.mjs), in percent.
if (pages.length) {
  const frame = overviewFrame(pages)
  for (const i of pages) { const [x, y] = overviewPin(frame, i.lat, i.lon); i.pin = { x, y } }
}
writeAll('content/7.sights', [...items.values()])

const [tourDoc, walk] = await Promise.all(['tours.json', 'walkways.json'].map(get))
const tours = tourPages({
  // Places for the lunch break of day routes (visit-info.mjs).
  food: fs.existsSync('food.json') ? JSON.parse(fs.readFileSync('food.json', 'utf8')) : {},
  doc: tourDoc?.city === profile.slug ? tourDoc : null, walk, sights: items, zone: profile.utmZone || 32, slugify, langs: LANGS,
  config: fs.existsSync('tours.config.json') ? JSON.parse(fs.readFileSync('tours.config.json', 'utf8')) : {}
})
if (tours.length || fs.existsSync('content/9.tours')) writeAll('content/9.tours', tours)

console.log(`${profile.name}: ${live.length} live features, ${items.size} sights, ${pages.length} with a page`)
for (const l of LANGS) console.log(`  ${l}: ${pages.filter(i => i.texts[l]).length} texts, ${pages.filter(i => i.texts[l]?.translated).length} translated`)
if (unknownKinds.size) console.warn('kinds without translation:', [...unknownKinds].join(', '))
const noImage = pages.filter(i => !i.image)
if (noImage.length) console.warn(`${noImage.length} pages without image: run capture-sights.mjs, then this script again`)
for (const t of tours) console.log(`tour ${t.slug}: ${t.stops.length} stops, ${t.metres} m, ${t.minutes} min, ${t.stops.filter(i => i.image).length} pictures${t.map ? '' : ', no map'}`)
