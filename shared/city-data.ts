export type Localized = Record<string, string>

export interface SightText {
  text: string
  title: string
  url: string
  rev?: number
  translated?: boolean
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
  map?: string
  pin?: { x: number, y: number }
  note?: string
  texts: Record<string, SightText>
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
}

export const SIGHT_CATEGORIES = [
  'landmarks', 'churches', 'museums', 'squares', 'fountains', 'gates', 'culture', 'art', 'memorials'
] as const
