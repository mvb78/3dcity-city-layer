export type Localized = Record<string, string>

export interface SightText {
  text: string
  title: string
  url: string
  rev?: number
  translated?: boolean
  /** Language of the article a translation was made from; German when missing. */
  from?: string
}

export interface SightItem {
  slug: string
  name: Localized
  order: number
  featured: boolean
  page: boolean
  category: string
  kind: Localized
  lat: number
  lon: number
  e: number
  n: number
  wikidata?: string
  image?: string
  thumb?: string
  imageNote?: Localized
  map?: string
  /** Planning a real visit: only what open sources say (see scripts/visit-info.mjs). */
  visit?: {
    /** OpenStreetMap `opening_hours` value. */
    hours?: string
    /** Day the hours were last confirmed or changed in OpenStreetMap. */
    checked?: string
    /** OpenStreetMap object the hours come from, e.g. `way/123`. */
    osm?: string
    website?: string
    /** Official page for guided tours or tickets, one address or one per language. */
    tickets?: string | Localized
  }
  pin?: { x: number, y: number }
  note?: string
  texts: Record<string, SightText>
  updated?: string
}

export interface LiveSource {
  name: string
  provider: string
  url: string
  license: string | null
  licenseUrl: string | null
  fallback?: boolean
}

export interface LiveFeature {
  slug: string
  icon: string
  group: 'environment' | 'mobility' | 'city'
  order: number
  title: Localized
  description: Localized
  interval: Localized
  sources: LiveSource[]
  updated?: string
}

export const SIGHT_CATEGORIES = [
  'landmarks', 'churches', 'museums', 'squares', 'fountains', 'gates', 'culture', 'art', 'memorials'
] as const

export interface TourStop {
  name: Localized
  text: Localized
  stamp: string
  /** Suggested time of day, day routes only. */
  time?: string
  /** Suggested length of the visit in minutes, day routes only. */
  minutes?: number
  lat: number
  lon: number
  at: { e: number, n: number }
  look: { e: number, n: number }
  /** Slug of the sight page of this stop, if the sight has one. */
  sight?: string
  image?: string
  thumb?: string
  /** Position in percent on the map of the tour and on the map of all tours. */
  pin: { x: number, y: number }
  pinAll: { x: number, y: number }
}

export interface MapFrame {
  lat: number
  lon: number
  metresPerPixel: number
}

export interface TourItem {
  slug: string
  /** Id of the tour in the 3D world (`?tour=<id>`). */
  id: string
  order: number
  /** A day route through the real city, not a stamp tour of the 3D world. */
  day?: boolean
  badge: string
  title: Localized
  sub: Localized
  metres: number
  minutes: number
  /** Query of the link that opens the world at the first stop and starts the tour. */
  worldQuery: string
  map?: string
  frame: MapFrame
  frameAll: MapFrame
  route: number[][]
  routeAll: number[][]
  stops: TourStop[]
  /** Day routes: way between any two stops, key "from-to" (indices), route in percent on the map. */
  legs?: Record<string, { metres: number, route: number[][] }>
  /** Day routes: break after the stop with this index. */
  lunch?: { after: number, minutes: number, places: Array<{ name: string, kind: string, metres: number, osm: string, website?: string, hours?: string }> }
  updated?: string
}
