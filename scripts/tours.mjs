/**
 * Pages of the stamp tours, from the tour data of the 3D world (/tours.json, in 3dcity-engine:
 * cities/<slug>/tours.json). Texts are taken over as they are; the tours do not state length and
 * duration, so both are worked out here from the footpath network of the world (/walkways.json).
 */
import fs from 'node:fs'
import { overviewFrame, overviewPin, utmToLatLon } from './geo.mjs'

/** m/s the figure walks by itself in the world (player.ts: WALK * 1.15). */
const PACE = 3.9
/** Seconds per stop: look around, read the text, answer the question. */
const PER_STOP = 60
/** m/s of a person strolling through the real city (day routes). */
const STROLL = 1.25
/** Frame of a tour map, never closer than this (metres per pixel). */
const MIN_SCALE = 0.45

/** Footpath network with the bends of every path as own points: [[e, n], …] and neighbours. */
function footpaths(walk) {
  const pts = walk.nodes.map(p => [p[0], p[1]])
  const next = pts.map(() => [])
  for (const [a, b, mid] of walk.edges) {
    let from = a
    const join = (to) => {
      const d = Math.hypot(pts[from][0] - pts[to][0], pts[from][1] - pts[to][1])
      next[from].push([to, d]); next[to].push([from, d])
      from = to
    }
    for (let i = 0; i < mid.length; i += 2) { pts.push([mid[i], mid[i + 1]]); next.push([]); join(pts.length - 1) }
    join(b)
  }
  return { pts, next }
}

/** Shortest way between two UTM points over the network, or null when there is none. */
export function walkRoute({ pts, next }, from, to, reach = 60) {
  const off = (i, p) => Math.hypot(pts[i][0] - p[0], pts[i][1] - p[1])
  const dist = new Float64Array(pts.length).fill(Infinity), prev = new Int32Array(pts.length).fill(-1), done = new Uint8Array(pts.length)
  const open = new Set()
  for (let i = 0; i < pts.length; i++) if (off(i, from) < reach) { dist[i] = off(i, from); open.add(i) }
  let end = -1, best = Math.hypot(from[0] - to[0], from[1] - to[1]) < reach / 2 ? off2(from, to) : Infinity
  while (open.size) {
    let u = -1
    for (const i of open) if (u < 0 || dist[i] < dist[u]) u = i
    open.delete(u); done[u] = 1
    if (dist[u] >= best) break
    if (off(u, to) < reach && dist[u] + off(u, to) < best) { best = dist[u] + off(u, to); end = u }
    for (const [v, d] of next[u]) if (!done[v] && dist[u] + d < dist[v]) { dist[v] = dist[u] + d; prev[v] = u; open.add(v) }
  }
  if (best === Infinity) return null
  const path = [to]
  for (let u = end; u >= 0; u = prev[u]) path.push(pts[u])
  path.push(from)
  return { metres: best, path: path.reverse() }
}
const off2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const nearest = (net, p) => net.pts.reduce((best, q) => Math.min(best, off2(p, q)), Infinity)

/** Map section of one tour or of all tours: stops and the way between them. */
export function tourFrame(points) {
  const frame = overviewFrame(points)
  return { ...frame, metresPerPixel: Math.max(MIN_SCALE, frame.metresPerPixel) }
}

const imageOf = (tour, i) => `/images/tours/${tour}-${i + 1}`

/**
 * @param doc /tours.json, @param walk /walkways.json, @param sights Map slug -> content/7.sights item,
 * @param config tours.config.json: by tour id `slug`, `query` (added to the world link) and `views` (camera per stop number)
 */
export function tourPages({ doc, walk, sights, config, food = {}, zone, slugify, langs }) {
  const days = config._days || []
  if (!doc?.tours?.length && !days.length) return []
  const net = walk?.nodes?.length ? footpaths(walk) : null
  const stamp = (doc?.tours || []).filter(t => t.stops?.length).map((t, order) => {
    const c = config[t.id] || {}
    const slug = c.slug || slugify(t.title.de)
    const { metres, line } = wayThrough(net, t.stops, slug)
    const first = t.stops[0]
    const yaw = Math.round(Math.atan2(first.at.e - first.look.e, first.look.n - first.at.n) * 1000) / 1000
    const all = l => Object.fromEntries(langs.map(k => [k, l[k] || l.de]))
    return {
      slug, id: t.id, order: (order + 1) * 10, badge: t.badge, title: all(t.title), sub: all(t.sub),
      metres: Math.round(metres / 50) * 50,
      minutes: Math.max(5, Math.round((metres / PACE + t.stops.length * PER_STOP) / 300) * 5),
      // Opens the world at the first stop and starts the tour there.
      worldQuery: `tour=${encodeURIComponent(t.id)}&e=${first.at.e}&n=${first.at.n}&yaw=${yaw}${c.query ? `&${c.query}` : ''}`,
      line: line.map(([e, n]) => utmToLatLon(e, n, zone)),
      stops: t.stops.map((s, i) => {
        const sight = sights.get(slugify(s.sight))
        const [lat, lon] = utmToLatLon(s.at.e, s.at.n, zone)
        const image = imageOf(slug, i)
        if (!sight?.page) console.warn(`${slug}: stop ${i + 1} (${s.sight}) has no sight page`)
        return {
          name: all(s.name), text: all(s.text), stamp: s.stamp, lat, lon, at: s.at, look: s.look,
          ...(sight?.page ? { sight: sight.slug } : {}),
          ...(fs.existsSync(`public${image}.webp`) ? { image: `${image}.webp`, thumb: `${image}-s.webp` } : {})
        }
      })
    }
  })

  const tours = [...days.map(d => dayPage(d, { net, sights, zone, langs, food })).filter(Boolean), ...stamp]

  // Positions in percent on the map of the tour and on the map of all tours (render-maps.mjs).
  const place = (frame, lat, lon) => overviewPin(frame, lat, lon)
  const whole = tourFrame(tours.flatMap(tourPoints))
  return tours.map((t) => {
    const own = tourFrame(tourPoints(t))
    const { line, legs, ...rest } = t
    const onMap = points => points.map(([lat, lon]) => place(own, lat, lon))
    return {
      ...rest,
      ...(legs ? { legs: Object.fromEntries(Object.entries(legs).map(([key, l]) => [key, { metres: l.metres, route: onMap(l.line.map(([e, n]) => utmToLatLon(e, n, zone))) }])) } : {}),
      ...(fs.existsSync(`public/images/tours/${t.slug}-map.webp`) ? { map: `/images/tours/${t.slug}-map.webp` } : {}),
      frame: own, frameAll: whole,
      route: line.map(([lat, lon]) => place(own, lat, lon)),
      routeAll: line.map(([lat, lon]) => place(whole, lat, lon)),
      stops: t.stops.map((s) => {
        const [x, y] = place(own, s.lat, s.lon), [ax, ay] = place(whole, s.lat, s.lon)
        return { ...s, pin: { x, y }, pinAll: { x: ax, y: ay } }
      })
    }
  })
}
/** Way through the stops: length in metres and the points of the line; straight where no footpath is known. */
function wayThrough(net, stops, slug, snap = false) {
  let metres = 0
  const line = []
  for (let i = 1; i < stops.length; i++) {
    const a = [stops[i - 1].at.e, stops[i - 1].at.n], b = [stops[i].at.e, stops[i].at.n]
    // A day route joins the network right next to the place: a wide reach would cut through buildings.
    // Only a place in a courtyard with its own cut-off bit of path (Hackesche Höfe) needs the wide one.
    let leg = net && ((snap && walkRoute(net, a, b, Math.max(nearest(net, a), nearest(net, b)) + 15)) || walkRoute(net, a, b) || (snap && walkRoute(net, a, b, 150)))
    if (!leg) {
      console.warn(`${slug}: no footpath from stop ${i} to ${i + 1}, straight line used`)
      leg = { metres: off2(a, b), path: [a, b] }
    }
    metres += leg.metres
    line.push(...(line.length ? leg.path.slice(1) : leg.path))
  }
  return { metres, line }
}

/**
 * A day in the real city, made by hand: `_days` in tours.config.json,
 * [{ slug, badge, title, sub, stops: [{ sight, time, stay?, text: {de, en, …}, image? }], lunch?: { after, minutes } }].
 * Name, position and picture of a stop come from its sight; "minutes" is the pure walking time. With `stay`
 * (minutes per stop) visitors can leave stops out on the page, so the way between any two stops is worked out.
 * Places for the lunch break come from food.json (visit-info.mjs).
 */
function dayPage(day, { net, sights, zone, langs, food }) {
  const all = l => Object.fromEntries(langs.map(k => [k, l[k] || l.de]))
  const stops = day.stops.map((s) => {
    const sight = sights.get(s.sight)
    if (!sight) {
      console.warn(`${day.slug}: stop ${s.sight} is not a sight of the world, left out`)
      return null
    }
    const at = { e: sight.e, n: sight.n }
    const [lat, lon] = utmToLatLon(at.e, at.n, zone)
    return {
      name: sight.name, text: all(s.text), stamp: '', time: s.time, lat, lon, at, look: at,
      ...(s.stay ? { minutes: s.stay } : {}),
      ...(sight.page ? { sight: sight.slug } : {}),
      // `image` of a stop replaces the picture of the sight.
      ...(s.image ? { image: s.image, thumb: s.image.replace(/\.webp$/, '-s.webp') } : sight.image ? { image: sight.image, thumb: sight.thumb } : {})
    }
  }).filter(Boolean)
  if (stops.length < 2) return null
  const { metres, line } = wayThrough(net, stops, day.slug, true)
  let legs
  if (stops.every(s => s.minutes)) {
    legs = {}
    for (let i = 0; i < stops.length; i++) for (let j = i + 1; j < stops.length; j++) {
      const leg = wayThrough(net, [stops[i], stops[j]], day.slug, true)
      legs[`${i}-${j}`] = { metres: Math.round(leg.metres), line: leg.line }
    }
  }
  const after = day.lunch ? stops.findIndex(s => s.sight === day.lunch.after) : -1
  return {
    ...(legs ? { legs } : {}),
    ...(after >= 0 ? { lunch: { after, minutes: day.lunch.minutes, places: food[day.slug] || [] } } : {}),
    slug: day.slug, id: day.slug, day: true, order: 5, badge: day.badge || '', title: all(day.title), sub: all(day.sub),
    metres: Math.round(metres / 50) * 50,
    minutes: Math.max(5, Math.round(metres / STROLL / 300) * 5),
    worldQuery: `poi=${encodeURIComponent(stops[0].sight || day.stops[0].sight)}`,
    line: line.map(([e, n]) => utmToLatLon(e, n, zone)),
    stops
  }
}

const tourPoints = t => [...t.stops, ...t.line.map(([lat, lon]) => ({ lat, lon }))]
