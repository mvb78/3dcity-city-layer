/** Local metres around a point; exact enough for the few kilometres of a city centre. */
export function projection(lat0, lon0) {
  const kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 111132
  return { toXY: (lat, lon) => [(lon - lon0) * kx, (lat0 - lat) * ky], lat: y => lat0 - y / ky, lon: x => lon0 + x / kx }
}

export const OVERVIEW = { width: 1200, height: 900 }

/** Section of the overview map: all sights with a page, with a margin, in the shape of OVERVIEW. */
export function overviewFrame(sights) {
  const lats = sights.map(s => s.lat), lons = sights.map(s => s.lon)
  const lat = (Math.min(...lats) + Math.max(...lats)) / 2, lon = (Math.min(...lons) + Math.max(...lons)) / 2
  const { toXY } = projection(lat, lon)
  const half = sights.map(s => toXY(s.lat, s.lon).map(Math.abs))
  const metresPerPixel = 1.08 * Math.max(Math.max(...half.map(h => h[0])) / (OVERVIEW.width / 2 - 20), Math.max(...half.map(h => h[1])) / (OVERVIEW.height / 2 - 20))
  return { lat, lon, metresPerPixel }
}

/** Position on the overview map in percent. */
export function overviewPin(frame, lat, lon) {
  const [x, y] = projection(frame.lat, frame.lon).toXY(lat, lon)
  const pin = [50 + 100 * x / frame.metresPerPixel / OVERVIEW.width, 50 + 100 * y / frame.metresPerPixel / OVERVIEW.height]
  return pin.map(v => Math.round(v * 100) / 100)
}
