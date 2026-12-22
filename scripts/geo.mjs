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

/** UTM (ETRS89/WGS84) to [lat, lon], rounded to about 10 cm. */
export function utmToLatLon(e, n, zone) {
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
