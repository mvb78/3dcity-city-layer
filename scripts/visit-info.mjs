#!/usr/bin/env node
/**
 * Opening hours and website of the sights from OpenStreetMap (ODbL), read from the Geofabrik extract
 * of the city's region (osm-extract.mjs):
 *
 *   node visit-info.mjs --region=europe/germany/nordrhein-westfalen/koeln-regbez
 *   node visit-info.mjs --osm=../3dcity-engine/data/raw/osm_altstadt.json   (Overpass data the engine has)
 *
 * Writes `visit.json` (generated) and puts its entries into content/7.sights; sync-world.mjs keeps
 * them. A sight is matched by its Wikidata id, else by the same name within 80 m. Museums, churches
 * and every place with a `tickets` link get an entry even when OpenStreetMap has no hours: the page
 * then says so instead of guessing. `tickets` (official page for tours or tickets) and
 * `website` (wins over OpenStreetMap) are set by hand in sights.config.json.
 *
 * For day routes with a `lunch` break (tours.config.json) it also writes `food.json`: the nearest cafés
 * and restaurants with opening hours or a website.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { extractFile, readExtract } from './osm-extract.mjs'
import { projection } from './geo.mjs'

const web = url => /^https?:\/\/\S+$/.test(url || '') ? url : undefined

/** `visit` of one sight from its OSM elements (best match first) and the hand-made config; undefined = no box on the page. */
export function visitOf(sight, elements, config = {}) {
  const tag = (...keys) => {
    for (const element of elements) for (const key of keys) if (element.tags[key]) return { value: element.tags[key], element }
  }
  // `hours: false` / `website: false` in sights.config.json drop what OpenStreetMap says wrongly about a place.
  const hours = config.hours === false ? undefined : tag('opening_hours')
  const checked = hours && (hours.element.tags['check_date:opening_hours'] || hours.element.tags['check_date'])
  const website = config.website === false ? undefined : web(config.website) || web(tag('website', 'contact:website')?.value)
  const tickets = typeof config.tickets === 'object'
    ? Object.fromEntries(Object.entries(config.tickets).filter(([, url]) => web(url)))
    : web(config.tickets)
  if (!hours && !tickets && !['museums', 'churches'].includes(sight.category)) return undefined
  return {
    ...(hours ? { hours: hours.value, osm: `${hours.element.type}/${hours.element.id}` } : {}),
    ...(checked && /^\d{4}-\d{2}-\d{2}$/.test(checked) ? { checked } : {}),
    ...(website ? { website } : {}),
    ...(tickets ? { tickets } : {})
  }
}

// A pub or shop can carry the name of the monument next to it: a name alone only counts for places like these.
const isPlace = t => !t.shop && !!(t.tourism || t.historic || t.building || t.man_made || t.leisure
  || ['place_of_worship', 'townhall', 'theatre', 'arts_centre', 'fountain'].includes(t.amenity))
  && !['hotel', 'guest_house', 'apartment', 'hostel'].includes(t.tourism)
  && !['restaurant', 'bar', 'pub', 'cafe', 'fast_food'].includes(t.amenity)

/** Cafés and restaurants next to a point, the nearest first; only those with opening hours or a website. */
export function placesNear(point, elements, count = 4) {
  const { toXY } = projection(point.lat, point.lon)
  return elements
    .filter(e => ['restaurant', 'cafe'].includes(e.tags.amenity) && e.tags.name)
    .map(e => ({ e, metres: Math.hypot(...toXY(e.lat, e.lon)) }))
    .filter(({ e }) => e.tags.opening_hours || web(e.tags.website || e.tags['contact:website']))
    .sort((a, b) => a.metres - b.metres)
    .slice(0, count)
    .map(({ e, metres }) => {
      const website = web(e.tags.website || e.tags['contact:website'])
      return {
        name: e.tags.name, kind: e.tags.amenity, metres: Math.round(metres / 10) * 10, osm: `${e.type}/${e.id}`,
        ...(website ? { website } : {}),
        ...(e.tags.opening_hours ? { hours: e.tags.opening_hours } : {})
      }
    })
}

/** OSM elements that describe this sight, the best first. */
export function matches(sight, elements) {
  const { toXY } = projection(sight.lat, sight.lon)
  const names = new Set(Object.values(sight.name).map(n => n.toLowerCase()))
  const distance = (e) => {
    const [x, y] = toXY(e.lat, e.lon)
    return Math.hypot(x, y)
  }
  const byId = elements.filter(e => sight.wikidata && e.tags.wikidata === sight.wikidata && distance(e) < 500)
  const byName = elements.filter(e => !byId.includes(e) && names.has((e.tags.name || '').toLowerCase()) && isPlace(e.tags) && distance(e) < 80)
  return [...byId, ...byName]
}

async function main() {
  const arg = name => process.argv.find(a => a.startsWith(`--${name}=`))?.slice(name.length + 3)
  const region = arg('region'), dump = arg('osm')
  if (!region && !dump) throw new Error('--region=<Geofabrik path> or --osm=<Overpass "out geom" file> is missing')
  const dir = 'content/7.sights'
  const sights = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
  const pages = sights.filter(s => s.page)
  const lats = pages.map(s => s.lat), lons = pages.map(s => s.lon)
  const box = [Math.min(...lats) - 0.005, Math.min(...lons) - 0.005, Math.max(...lats) + 0.005, Math.max(...lons) + 0.005]
  const ids = new Set(pages.map(s => s.wikidata).filter(Boolean))
  const names = new Set(pages.flatMap(s => Object.values(s.name).map(n => n.toLowerCase())))
  const days = fs.existsSync('tours.config.json') ? (JSON.parse(fs.readFileSync('tours.config.json', 'utf8'))._days || []).filter(d => d.lunch) : []
  const want = (_, t) => ids.has(t.wikidata) || names.has((t.name || '').toLowerCase())
    || (days.length > 0 && ['restaurant', 'cafe'].includes(t.amenity))
  const centre = (points) => ({
    lat: points.reduce((sum, p) => sum + p.lat, 0) / points.length,
    lon: points.reduce((sum, p) => sum + p.lon, 0) / points.length
  })
  const found = dump
    ? JSON.parse(fs.readFileSync(dump, 'utf8')).elements.filter(e => e.tags && want(e.type, e.tags))
    : readExtract(await extractFile(region), box, want, { nodes: true })
  const elements = found.map((e) => {
    const points = e.type === 'node' ? [e] : e.members ? e.members.flatMap(m => m.geometry || []) : e.geometry
    return { type: e.type, id: e.id, tags: e.tags, ...centre(points) }
  })
  const config = fs.existsSync('sights.config.json') ? JSON.parse(fs.readFileSync('sights.config.json', 'utf8')) : {}
  const out = {}
  for (const sight of pages.sort((a, b) => a.slug.localeCompare(b.slug))) {
    const visit = visitOf(sight, matches(sight, elements), config[sight.slug])
    if (visit) out[sight.slug] = visit
  }
  fs.writeFileSync('visit.json', JSON.stringify(out, null, 2) + '\n')
  if (days.length) {
    const food = Object.fromEntries(days.map((day) => {
      const sight = pages.find(s => s.slug === day.lunch.after)
      return [day.slug, sight ? placesNear(sight, elements) : []]
    }))
    fs.writeFileSync('food.json', JSON.stringify(food, null, 2) + '\n')
  }
  const today = new Date().toISOString().slice(0, 10)
  for (const sight of sights) {
    const { visit: before, updated, ...rest } = sight
    const visit = out[sight.slug]
    if (JSON.stringify(before) === JSON.stringify(visit)) continue
    fs.writeFileSync(path.join(dir, `${sight.slug}.json`), JSON.stringify({ ...rest, ...(visit ? { visit } : {}), updated: today }, null, 2) + '\n')
  }
  console.log(`${Object.keys(out).length} places with visit information, ${Object.values(out).filter(v => v.hours).length} with opening hours`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
